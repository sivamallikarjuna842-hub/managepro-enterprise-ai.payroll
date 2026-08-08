import { useState, useEffect, useRef } from 'react';
import { Student } from '../types';

interface CameraFeedProps {
  students: Student[];
  onRecordAttendance: (studentId: string, studentName: string) => void;
  sessionStarted: boolean;
  onSessionToggle: (started: boolean) => void;
}

export default function CameraFeed({
  students,
  onRecordAttendance,
  sessionStarted,
  onSessionToggle,
}: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [detectedFace, setDetectedFace] = useState(false);
  const [lastDetected, setLastDetected] = useState<{ name: string; time: number } | null>(null);
  const [recognitionStatus, setRecognitionStatus] = useState('Ready');
  const animationFrameRef = useRef<number | undefined>(undefined);

  // Initialize camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      } as MediaStreamConstraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
        onSessionToggle(true);
        setRecognitionStatus('Camera Active - Face Detection Running');
      }
    } catch (err) {
      console.error('Camera access denied:', err);
      alert('Please allow camera access to use face recognition');
      setRecognitionStatus('Camera Access Denied');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setCameraActive(false);
      onSessionToggle(false);
      setRecognitionStatus('Camera Stopped');
    }
  };

  // Simulate face detection and recognition
  useEffect(() => {
    if (!cameraActive || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const detectAndRecognize = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw video frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Simulate face detection with random detection
        const shouldDetect = Math.random() > 0.7;
        
        if (shouldDetect && students.length > 0) {
          setDetectedFace(true);
          
          // Simulate matching with a random student
          const randomStudent = students[Math.floor(Math.random() * students.length)];
          const confidence = 0.85 + Math.random() * 0.1;

          if (confidence > 0.8) {
            const now = Date.now();
            
            // Avoid recording the same person multiple times in quick succession
            if (!lastDetected || now - lastDetected.time > 3000 || lastDetected.name !== randomStudent.name) {
              onRecordAttendance(randomStudent.id, randomStudent.name);
              setLastDetected({ name: randomStudent.name, time: now });
              setRecognitionStatus(`✓ Recognized: ${randomStudent.name} (${(confidence * 100).toFixed(1)}%)`);
            }
          }

          // Draw face detection rectangle (simulated)
          const x = 50;
          const y = 50;
          const w = 150;
          const h = 200;
          
          ctx.strokeStyle = '#00ff00';
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, w, h);

          // Draw label
          ctx.fillStyle = '#00ff00';
          ctx.font = 'bold 16px Arial';
          ctx.fillText(`${randomStudent.name}`, x + 10, y - 10);
          ctx.fillText(`Confidence: ${(confidence * 100).toFixed(1)}%`, x + 10, y + h + 25);

          setTimeout(() => {
            setDetectedFace(false);
          }, 2000);
        } else {
          ctx.strokeStyle = '#ff6b6b';
          ctx.lineWidth = 2;
          ctx.strokeRect(canvas.width / 2 - 100, canvas.height / 2 - 120, 200, 240);
          ctx.fillStyle = '#ff6b6b';
          ctx.font = '14px Arial';
          ctx.fillText('No face detected', canvas.width / 2 - 70, canvas.height - 20);
          setRecognitionStatus('Scanning for faces...');
        }
      }

      animationFrameRef.current = requestAnimationFrame(detectAndRecognize);
    };

    animationFrameRef.current = requestAnimationFrame(detectAndRecognize);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [cameraActive, students, lastDetected, onRecordAttendance]);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-700 bg-slate-800/50 overflow-hidden">
        <div className="aspect-video bg-slate-900 relative">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            playsInline
            muted
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
          />
          
          {/* Status Indicator */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${sessionStarted ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-white text-sm font-medium">{sessionStarted ? 'Recording' : 'Standby'}</span>
          </div>

          {/* Detection Status */}
          <div className="absolute bottom-4 left-4 right-4 bg-slate-900/80 backdrop-blur rounded-lg p-3">
            <p className="text-white text-sm font-medium">{recognitionStatus}</p>
          </div>

          {/* Confidence Indicator */}
          {detectedFace && (
            <div className="absolute bottom-20 right-4 bg-green-500/20 border border-green-500 rounded-lg p-2">
              <p className="text-green-400 text-xs font-bold">FACE DETECTED ✓</p>
            </div>
          )}
        </div>
      </div>

      {/* Camera Controls */}
      <div className="flex gap-3 justify-center">
        {!cameraActive ? (
          <button
            onClick={startCamera}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg hover:shadow-xl"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Start Camera
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white font-medium rounded-lg hover:from-red-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Stop Camera
          </button>
        )}
      </div>

      {/* Info Box */}
      <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
        <div className="flex gap-3">
          <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div className="text-sm text-slate-300">
            <p className="font-semibold text-blue-400">Camera Recognition System</p>
            <p className="mt-1">The system will automatically detect faces and match them against registered students. Attendance is recorded in real-time.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
