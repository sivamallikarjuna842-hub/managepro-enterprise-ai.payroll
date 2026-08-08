"""
Enterprise AI Face Recognition Platform
Python AI Microservice - FastAPI + InsightFace + OpenCV

Provides:
- Face detection (RetinaFace/SCRFD)
- Face recognition (ArcFace)
- Face embedding generation & matching
- Anti-spoofing detection
- Quality assessment
"""

import os
import io
import json
import time
import base64
import hashlib
import asyncio
from typing import List, Optional, Dict, Any
from datetime import datetime
from contextlib import asynccontextmanager

import cv2
import numpy as np
from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field
from cryptography.fernet import Fernet
import uvicorn

# Optional dependencies - graceful fallback if not available
try:
    import redis
    REDIS_AVAILABLE = True
except ImportError:
    REDIS_AVAILABLE = False

try:
    import pymongo
    MONGO_AVAILABLE = True
except ImportError:
    MONGO_AVAILABLE = False

try:
    from loguru import logger
except ImportError:
    import logging
    logger = logging.getLogger(__name__)

try:
    import insightface
    from insightface.app import FaceAnalysis
    from insightface.model_zoo import get_model
    INSIGHTFACE_AVAILABLE = True
except ImportError:
    INSIGHTFACE_AVAILABLE = False

# ============================================
# Configuration
# ============================================
MODEL_PATH = os.environ.get('MODEL_PATH', '/app/models')
REDIS_URL = os.environ.get('REDIS_URL', 'redis://localhost:6379')
MONGODB_URI = os.environ.get('MONGODB_URI', 'mongodb://localhost:27017/face-recognition')
ENCRYPTION_KEY = os.environ.get('ENCRYPTION_KEY', '')
LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO')
MIN_FACE_SIZE = int(os.environ.get('MIN_FACE_SIZE', '80'))
MATCH_THRESHOLD = float(os.environ.get('MATCH_THRESHOLD', '0.68'))
MAX_EMBEDDING_CACHE = int(os.environ.get('MAX_EMBEDDING_CACHE', '100000'))

# ============================================
# Encryption Setup
# ============================================
cipher = None
if ENCRYPTION_KEY:
    try:
        key = base64.b64encode(hashlib.sha256(ENCRYPTION_KEY.encode()).digest())
        cipher = Fernet(key)
    except Exception as e:
        logger.warning(f"Encryption setup failed: {e}")

def encrypt_data(data: bytes) -> bytes:
    if cipher:
        return cipher.encrypt(data)
    return data

def decrypt_data(data: bytes) -> bytes:
    if cipher:
        try:
            return cipher.decrypt(data)
        except:
            return data
    return data

# ============================================
# Face Analysis Engine
# ============================================
class FaceEngine:
    """InsightFace-based face detection and recognition engine."""
    
    def __init__(self):
        self.app = None
        self.detector = None
        self.recognizer = None
        self.embedding_cache = {}
        self.initialized = False
    
    def initialize(self):
        """Initialize face analysis models."""
        if not INSIGHTFACE_AVAILABLE:
            logger.warning("InsightFace not available - running in demo mode")
            self.initialized = False
            return
            
        try:
            logger.info("Initializing Face Analysis Engine...")
            
            # Initialize FaceAnalysis with RetinaFace detector
            self.app = FaceAnalysis(
                name='buffalo_l',
                root=MODEL_PATH,
                providers=['CUDAExecutionProvider', 'CPUExecutionProvider']
            )
            self.app.prepare(ctx_id=0, det_size=(640, 640))
            
            # Load SCRFD for high-accuracy detection (optional)
            det_path = f'{MODEL_PATH}/det_10g.onnx'
            if os.path.exists(det_path):
                self.detector = get_model(det_path)
                self.detector.prepare(ctx_id=0)
            
            # Load ArcFace for recognition (optional)
            rec_path = f'{MODEL_PATH}/w600k_r50.onnx'
            if os.path.exists(rec_path):
                self.recognizer = get_model(rec_path)
                self.recognizer.prepare(ctx_id=0)
            
            self.initialized = True
            logger.info("Face Analysis Engine initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize Face Analysis Engine: {e}")
            logger.warning("Running in demo mode without face recognition models")
            self.initialized = False
    
    def detect_faces(self, image: np.ndarray) -> List[Dict[str, Any]]:
        """Detect faces in an image using RetinaFace/SCRFD."""
        if not self.initialized:
            return []
        
        try:
            faces = self.app.get(image)
            results = []
            
            for face in faces:
                bbox = face.bbox.astype(int).tolist()
                landmarks = face.landmark.astype(int).tolist() if face.landmark is not None else []
                
                results.append({
                    'bbox': bbox,
                    'landmarks': landmarks,
                    'det_score': float(face.det_score),
                    'embedding': face.embedding.tolist() if face.embedding is not None else None,
                    'gender': int(face.gender) if face.gender is not None else None,
                    'age': int(face.age) if face.age is not None else None,
                })
            
            return results
            
        except Exception as e:
            logger.error(f"Face detection error: {e}")
            return []
    
    def compute_embedding(self, image: np.ndarray) -> Optional[np.ndarray]:
        """Compute face embedding for recognition."""
        if not self.initialized:
            return None
        
        try:
            faces = self.app.get(image)
            if len(faces) == 0:
                return None
            
            # Use the largest face
            largest_face = max(faces, key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]))
            return largest_face.embedding
            
        except Exception as e:
            logger.error(f"Embedding computation error: {e}")
            return None
    
    def compare_embeddings(self, emb1: np.ndarray, emb2: np.ndarray) -> float:
        """Compare two face embeddings using cosine similarity."""
        try:
            emb1_norm = emb1 / np.linalg.norm(emb1)
            emb2_norm = emb2 / np.linalg.norm(emb2)
            similarity = np.dot(emb1_norm, emb2_norm)
            return float(similarity)
        except Exception as e:
            logger.error(f"Embedding comparison error: {e}")
            return 0.0
    
    def find_best_match(self, query_embedding: np.ndarray, gallery: Dict[str, np.ndarray]) -> tuple:
        """Find the best match in a gallery of embeddings."""
        best_id = None
        best_score = 0.0
        
        for face_id, embedding in gallery.items():
            score = self.compare_embeddings(query_embedding, embedding)
            if score > best_score:
                best_score = score
                best_id = face_id
        
        return best_id, best_score
    
    def assess_quality(self, image: np.ndarray, face_data: Dict) -> Dict[str, Any]:
        """Assess the quality of a detected face."""
        quality = {
            'overall_score': 0.0,
            'blur_score': 0.0,
            'brightness': 0.0,
            'face_size': 0.0,
            'is_blurry': True,
            'is_well_lit': False,
            'is_good_size': False,
            'is_frontal': False,
        }
        
        try:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Blur detection using Laplacian variance
            laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
            quality['blur_score'] = min(laplacian_var / 500, 1.0)
            quality['is_blurry'] = laplacian_var < 100
            
            # Brightness assessment
            brightness = np.mean(gray)
            quality['brightness'] = min(brightness / 128, 1.0)
            quality['is_well_lit'] = 80 < brightness < 200
            
            # Face size assessment
            bbox = face_data.get('bbox', [0, 0, 0, 0])
            face_width = bbox[2] - bbox[0]
            face_height = bbox[3] - bbox[1]
            face_area = face_width * face_height
            image_area = image.shape[0] * image.shape[1]
            quality['face_size'] = min(face_area / (image_area * 0.5), 1.0)
            quality['is_good_size'] = face_area > MIN_FACE_SIZE * MIN_FACE_SIZE
            
            # Frontal face assessment using landmarks symmetry
            landmarks = face_data.get('landmarks', [])
            if len(landmarks) >= 5:
                left_eye = np.array(landmarks[0])
                right_eye = np.array(landmarks[1])
                nose = np.array(landmarks[2])
                eye_center = (left_eye + right_eye) / 2
                symmetry = 1.0 - min(abs(nose[0] - eye_center[0]) / (right_eye[0] - left_eye[0] + 1e-6), 1.0)
                quality['is_frontal'] = symmetry > 0.6
            
            # Overall quality score
            quality['overall_score'] = (
                quality['blur_score'] * 0.3 +
                quality['brightness'] * 0.2 +
                quality['face_size'] * 0.3 +
                (1.0 if quality['is_frontal'] else 0.3) * 0.2
            )
            
        except Exception as e:
            logger.error(f"Quality assessment error: {e}")
        
        return quality
    
    def detect_spoof(self, image: np.ndarray, face_data: Dict) -> Dict[str, Any]:
        """Detect spoofing attempts (anti-spoofing)."""
        result = {
            'is_spoof': False,
            'spoof_score': 0.0,
            'confidence': 0.0,
            'indicators': [],
        }
        
        try:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            bbox = face_data.get('bbox', [0, 0, 0, 0])
            x1, y1, x2, y2 = max(0, bbox[0]), max(0, bbox[1]), min(image.shape[1], bbox[2]), min(image.shape[0], bbox[3])
            face_roi = gray[y1:y2, x1:x2]
            
            if face_roi.size == 0:
                return result
            
            # 1. Texture analysis (LBP variance)
            lbp = self._compute_lbp(face_roi)
            lbp_var = np.var(lbp)
            if lbp_var < 10:
                result['indicators'].append('low_texture_variance')
                result['spoof_score'] += 0.3
            
            # 2. Frequency analysis (FFT)
            f = np.fft.fft2(face_roi)
            fshift = np.fft.fftshift(f)
            magnitude = np.log(np.abs(fshift) + 1)
            high_freq = np.mean(magnitude[magnitude > np.percentile(magnitude, 90)])
            if high_freq < 5:
                result['indicators'].append('low_high_frequency')
                result['spoof_score'] += 0.3
            
            # 3. Color analysis (for printed photos)
            if len(image.shape) == 3:
                hsv = cv2.cvtColor(image[y1:y2, x1:x2], cv2.COLOR_BGR2HSV)
                saturation_mean = np.mean(hsv[:, :, 1])
                if saturation_mean < 30:
                    result['indicators'].append('low_saturation')
                    result['spoof_score'] += 0.2
            
            # 4. Depth estimation placeholder
            # (would need specialized depth model)
            
            # Determine if spoof
            result['spoof_score'] = min(result['spoof_score'], 1.0)
            result['is_spoof'] = result['spoof_score'] > 0.5
            result['confidence'] = result['spoof_score']
            
        except Exception as e:
            logger.error(f"Spoof detection error: {e}")
        
        return result
    
    def _compute_lbp(self, image: np.ndarray) -> np.ndarray:
        """Compute Local Binary Pattern."""
        lbp = np.zeros_like(image, dtype=np.uint8)
        for i in range(1, image.shape[0] - 1):
            for j in range(1, image.shape[1] - 1):
                center = image[i, j]
                code = 0
                code |= (image[i-1, j-1] > center) << 7
                code |= (image[i-1, j] > center) << 6
                code |= (image[i-1, j+1] > center) << 5
                code |= (image[i, j+1] > center) << 4
                code |= (image[i+1, j+1] > center) << 3
                code |= (image[i+1, j] > center) << 2
                code |= (image[i+1, j-1] > center) << 1
                code |= (image[i, j-1] > center) << 0
                lbp[i, j] = code
        return lbp

# ============================================
# Global Face Engine Instance
# ============================================
face_engine = FaceEngine()

# ============================================
# Pydantic Models
# ============================================
class FaceEnrollRequest(BaseModel):
    user_id: str
    images: List[str]  # Base64 encoded images
    angles: List[str] = ['front', 'left', 'right', 'smile', 'blink']
    metadata: Dict[str, Any] = {}

class FaceMatchRequest(BaseModel):
    image: str  # Base64 encoded image
    gallery: Optional[Dict[str, List[float]]] = None
    threshold: float = Field(default=0.68, ge=0.0, le=1.0)

class FaceVerifyRequest(BaseModel):
    image: str
    user_id: str
    stored_embedding: List[float]

class BatchRecognizeRequest(BaseModel):
    images: List[str]
    gallery: Optional[Dict[str, List[float]]] = None
    threshold: float = 0.68

class EmbeddingResponse(BaseModel):
    user_id: Optional[str] = None
    embedding: List[float]
    dimension: int
    quality_score: float
    spoof_score: float

class MatchResult(BaseModel):
    user_id: Optional[str] = None
    similarity: float
    is_match: bool
    confidence: float
    spoof_score: float
    processing_time: float

class FaceInfo(BaseModel):
    bbox: List[int]
    landmarks: List[List[int]]
    det_score: float
    quality: Dict[str, Any]
    spoof: Dict[str, Any]

# ============================================
# FastAPI Application
# ============================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting AI Microservice...")
    face_engine.initialize()
    yield
    # Shutdown
    logger.info("Shutting down AI Microservice...")

app = FastAPI(
    title="Enterprise AI Face Recognition - AI Microservice",
    version="1.0.0",
    description="Face detection, recognition, and anti-spoofing microservice",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================
# Health Check
# ============================================
@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "engine_initialized": face_engine.initialized,
        "timestamp": datetime.utcnow().isoformat(),
        "model_path": MODEL_PATH,
        "match_threshold": MATCH_THRESHOLD,
    }

# ============================================
# Face Detection
# ============================================
@app.post("/api/detect", response_model=List[FaceInfo])
async def detect_faces(file: UploadFile = File(...)):
    """Detect faces in an uploaded image."""
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image")
        
        faces = face_engine.detect_faces(image)
        results = []
        
        for face in faces:
            quality = face_engine.assess_quality(image, face)
            spoof = face_engine.detect_spoof(image, face)
            
            results.append(FaceInfo(
                bbox=face['bbox'],
                landmarks=face['landmarks'],
                det_score=face['det_score'],
                quality=quality,
                spoof=spoof,
            ))
        
        return results
        
    except Exception as e:
        logger.error(f"Detection error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============================================
# Embedding Generation
# ============================================
@app.post("/api/embedding", response_model=EmbeddingResponse)
async def generate_embedding(
    file: UploadFile = File(...),
    user_id: Optional[str] = Query(None),
):
    """Generate face embedding from an image."""
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image")
        
        # Detect faces
        faces = face_engine.detect_faces(image)
        if not faces:
            raise HTTPException(status_code=400, detail="No face detected")
        
        # Get the best face (highest detection score)
        best_face = max(faces, key=lambda f: f['det_score'])
        
        # Check quality
        quality = face_engine.assess_quality(image, best_face)
        if quality['overall_score'] < 0.3:
            raise HTTPException(status_code=400, detail="Face quality too low")
        
        # Check for spoof
        spoof = face_engine.detect_spoof(image, best_face)
        
        return EmbeddingResponse(
            user_id=user_id,
            embedding=best_face['embedding'],
            dimension=len(best_face['embedding']),
            quality_score=quality['overall_score'],
            spoof_score=spoof['spoof_score'],
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Embedding error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============================================
# Face Matching
# ============================================
@app.post("/api/match", response_model=MatchResult)
async def match_face(request: FaceMatchRequest):
    """Match a face against a gallery of embeddings."""
    start_time = time.time()
    
    try:
        # Decode image
        image_data = base64.b64decode(request.image)
        nparr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image")
        
        # Detect and get embedding
        embedding = face_engine.compute_embedding(image)
        if embedding is None:
            raise HTTPException(status_code=400, detail="No face detected")
        
        # Check for spoof
        faces = face_engine.detect_faces(image)
        spoof = {'is_spoof': False, 'spoof_score': 0.0}
        if faces:
            spoof = face_engine.detect_spoof(image, faces[0])
        
        # Match against gallery
        if request.gallery:
            gallery = {k: np.array(v) for k, v in request.gallery.items()}
            best_id, best_score = face_engine.find_best_match(embedding, gallery)
            is_match = best_score >= request.threshold
        else:
            best_id = None
            best_score = 0.0
            is_match = False
        
        processing_time = time.time() - start_time
        
        return MatchResult(
            user_id=best_id,
            similarity=best_score,
            is_match=is_match,
            confidence=best_score,
            spoof_score=spoof['spoof_score'],
            processing_time=processing_time,
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Matching error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============================================
# Face Verification
# ============================================
@app.post("/api/verify", response_model=MatchResult)
async def verify_face(request: FaceVerifyRequest):
    """Verify a face against a stored embedding."""
    start_time = time.time()
    
    try:
        image_data = base64.b64decode(request.image)
        nparr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image")
        
        # Compute embedding for query image
        embedding = face_engine.compute_embedding(image)
        if embedding is None:
            raise HTTPException(status_code=400, detail="No face detected")
        
        # Compare with stored embedding
        stored_emb = np.array(request.stored_embedding)
        similarity = face_engine.compare_embeddings(embedding, stored_emb)
        is_match = similarity >= MATCH_THRESHOLD
        
        # Spoof detection
        faces = face_engine.detect_faces(image)
        spoof_score = 0.0
        if faces:
            spoof = face_engine.detect_spoof(image, faces[0])
            spoof_score = spoof['spoof_score']
        
        processing_time = time.time() - start_time
        
        return MatchResult(
            user_id=request.user_id,
            similarity=similarity,
            is_match=is_match,
            confidence=similarity,
            spoof_score=spoof_score,
            processing_time=processing_time,
        )
        
    except Exception as e:
        logger.error(f"Verification error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============================================
# Batch Recognition
# ============================================
@app.post("/api/recognize/batch")
async def batch_recognize(request: BatchRecognizeRequest):
    """Recognize faces in multiple images."""
    results = []
    
    for image_base64 in request.images:
        try:
            image_data = base64.b64decode(image_base64)
            nparr = np.frombuffer(image_data, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if image is None:
                results.append({'error': 'Invalid image', 'success': False})
                continue
            
            embedding = face_engine.compute_embedding(image)
            if embedding is None:
                results.append({'error': 'No face detected', 'success': False})
                continue
            
            if request.gallery:
                gallery = {k: np.array(v) for k, v in request.gallery.items()}
                best_id, best_score = face_engine.find_best_match(embedding, gallery)
                results.append({
                    'success': True,
                    'user_id': best_id,
                    'similarity': best_score,
                    'is_match': best_score >= request.threshold,
                })
            else:
                results.append({
                    'success': True,
                    'embedding': embedding.tolist(),
                })
                
        except Exception as e:
            results.append({'error': str(e), 'success': False})
    
    return {'results': results, 'count': len(results)}

# ============================================
# Quality Assessment
# ============================================
@app.post("/api/quality")
async def assess_quality(file: UploadFile = File(...)):
    """Assess the quality of a face image."""
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image")
        
        faces = face_engine.detect_faces(image)
        if not faces:
            raise HTTPException(status_code=400, detail="No face detected")
        
        assessments = []
        for face in faces:
            quality = face_engine.assess_quality(image, face)
            spoof = face_engine.detect_spoof(image, face)
            assessments.append({
                'bbox': face['bbox'],
                'quality': quality,
                'spoof': spoof,
                'det_score': face['det_score'],
            })
        
        return {'faces': assessments, 'count': len(assessments)}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Quality assessment error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============================================
# Anti-Spoofing
# ============================================
@app.post("/api/spoof/check")
async def check_spoof(file: UploadFile = File(...)):
    """Check an image for spoofing attempts."""
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image")
        
        faces = face_engine.detect_faces(image)
        if not faces:
            raise HTTPException(status_code=400, detail="No face detected")
        
        results = []
        for face in faces:
            spoof = face_engine.detect_spoof(image, face)
            results.append({
                'bbox': face['bbox'],
                'spoof': spoof,
                'det_score': face['det_score'],
            })
        
        return {
            'faces': results,
            'is_spoof': any(r['spoof']['is_spoof'] for r in results),
            'max_spoof_score': max(r['spoof']['spoof_score'] for r in results) if results else 0,
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Spoof check error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============================================
# Metrics Endpoint
# ============================================
@app.get("/metrics")
async def metrics():
    """Prometheus metrics endpoint."""
    return {
        'engine_initialized': face_engine.initialized,
        'embedding_cache_size': len(face_engine.embedding_cache),
        'model_path': MODEL_PATH,
        'match_threshold': MATCH_THRESHOLD,
    }

# ============================================
# Main Entry Point
# ============================================
if __name__ == "__main__":
    port = int(os.environ.get('AI_MICROSERVICE_PORT', '8000'))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=False,
        log_level=LOG_LEVEL.lower(),
        workers=1,
    )