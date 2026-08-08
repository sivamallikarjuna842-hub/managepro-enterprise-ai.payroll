# Enterprise AI Face Recognition Platform

## 🏗️ Architecture Overview

An enterprise-grade, production-ready AI face recognition platform built with a microservices architecture. The system is designed for high availability, scalability, and real-time face recognition across multiple camera streams.

```
┌─────────────────────────────────────────────────────────────────┐
│                      Nginx Reverse Proxy                         │
│                         (Load Balancer)                          │
└───────────────────────────┬─────────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                       API Gateway (Port 3000)                    │
│              Express.js + Socket.IO + Redis + Rate Limiting      │
└──┬────────┬────────┬────────┬────────┬────────┬────────┬────────┘
   │        │        │        │        │        │        │
┌──▼──┐ ┌──▼──┐ ┌──▼──┐ ┌──▼──┐ ┌──▼──┐ ┌──▼──┐ ┌──▼──┐
│Auth │ │User │ │Face │ │Atten│ │Cam  │ │Notif│ │Anal │
│Svc  │ │Svc  │ │Recog│ │dance│ │era  │ │icat │ │ytics│
│3001 │ │3002 │ │3003 │ │3004  │ │3005 │ │3006 │ │3007 │
└──┬──┘ └──┬──┘ └──┬──┘ └──┬──┘ └──┬──┘ └──┬──┘ └──┬──┘
   │        │        │        │        │        │        │
┌──▼────────▼────────▼────────▼────────▼────────▼────────▼──┐
│                    MongoDB (Primary Database)               │
└─────────────────────────────────────────────────────────────┘
   │        │        │        │        │
┌──▼────────▼────────▼────────▼────────▼──┐
│           Redis (Cache + Session)        │
└──────────────────────────────────────────┘
   │
┌──▼──────────────────────────────────────┐
│     Python AI Microservice (Port 8000)    │
│  FastAPI + InsightFace + OpenCV + ONNX   │
│  Face Detection | Recognition | Spoof    │
└──────────────────────────────────────────┘
```

## 🚀 Tech Stack

### Backend Services (Node.js)
| Service | Port | Description |
|---------|------|-------------|
| Gateway | 3000 | API Gateway, Socket.IO, Rate Limiting |
| Auth | 3001 | JWT, MFA, Email Verification, Password Reset |
| User | 3002 | User CRUD, Departments, Roles |
| Face Recognition | 3003 | Face Enrollment, Matching, Recognition |
| Attendance | 3004 | Check-in/out, Shifts, Corrections |
| Camera | 3005 | Camera Management, RTSP, Health |
| Notification | 3006 | Email, SMS, Push, WhatsApp, Telegram |
| Analytics | 3007 | Reports, Heatmaps, Trends |
| Audit | 3008 | Audit Logging, Compliance |

### AI Microservice (Python)
- **FastAPI** - Async API framework
- **InsightFace (ArcFace)** - State-of-the-art face recognition
- **RetinaFace/SCRFD** - High-accuracy face detection
- **ONNX Runtime** - Optimized inference (GPU support)
- **OpenCV** - Image processing pipeline
- **Anti-Spoofing** - LBP, FFT, color analysis

### Infrastructure
- **MongoDB** - Primary database with Mongoose ODM
- **Redis** - Caching, session management, rate limiting
- **RabbitMQ** - Message queue for async processing
- **MinIO** - S3-compatible object storage for face images
- **Docker** - Containerization
- **Kubernetes** - Orchestration
- **Nginx** - Reverse proxy and load balancing

## ✨ Features

### 🔐 Authentication & Security
- JWT-based authentication with refresh tokens
- Multi-Factor Authentication (TOTP)
- Email verification & password reset
- Account lockout after failed attempts
- Password history (prevents reuse)
- Role-based access control (8 roles)
- Session management & device tracking
- AES-256 encryption for face embeddings
- Rate limiting & CORS protection

### 👤 Face Enrollment
- Multi-angle capture (front, left, right, smile, blink)
- Quality assessment (blur, brightness, size, frontal)
- Duplicate face detection
- Face embedding generation (512-dim ArcFace)
- Embedding encryption at rest
- Bulk enrollment support
- Approval workflow

### 🎯 Face Recognition
- Real-time recognition from cameras/RTSP streams
- Multi-person detection in single frame
- Continuous tracking with temporal consistency
- Unknown person detection
- Confidence scoring with adaptive threshold
- Similarity matching (cosine similarity)
- Recognition history & timeline

### 🛡️ Anti-Spoofing
- Printed photo detection
- Screen/mobile replay detection
- Deepfake face detection
- LBP texture analysis
- Frequency domain analysis (FFT)
- Color saturation analysis
- Blink detection
- Spoof scoring (Low/Medium/High)

### 📸 Camera Management
- USB/IP/RTSP/CCTV camera support
- Live preview with FPS monitoring
- Camera health & bandwidth monitoring
- Recording & snapshot capabilities
- Online/offline detection
- Auto-restart on failure

### 📊 Attendance System
- Automatic check-in/out via face recognition
- Late arrival & early exit detection
- Multiple shift support
- Working hours calculation
- GPS validation
- QR code backup
- Manual corrections with approval workflow
- Real-time attendance updates via WebSocket

### 🚨 Security Alerts
- Unknown person detection
- Blacklisted person alerts
- Spoof attempt notifications
- Unauthorized entry detection
- Multiple failed attempts alerts
- Camera offline notifications
- Tailgating detection

### 📈 Analytics & Reports
- Recognition accuracy metrics
- Attendance percentage trends
- Department-wise statistics
- Daily/weekly/monthly reports
- Crowd density & occupancy analytics
- Peak hours analysis
- Heatmap generation
- Export to CSV/PDF

### 🔔 Multi-Channel Notifications
- Email (SMTP)
- SMS (Twilio)
- Push notifications (Firebase)
- WhatsApp (Twilio)
- Telegram bot
- Configurable alert recipients

## 🏗️ Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- Docker & Docker Compose
- MongoDB 7+
- Redis 7+
- NVIDIA GPU (optional, for GPU inference)

### Quick Start with Docker

```bash
# Clone the repository
git clone <repo-url>
cd enterprise-ai-face-recognition

# Copy environment configuration
cp .env.example .env

# Modify .env with your configuration
# Start all services
docker-compose up -d

# Check service health
curl http://localhost:3000/api/health
```

### Development Setup

```bash
# Install all dependencies
npm run install:all

# Start all services in development mode
npm run dev

# Start AI microservice separately
npm run dev:ai

# Start frontend separately
npm run dev:frontend
```

### Kubernetes Deployment

```bash
# Create namespace
kubectl apply -f kubernetes/namespace.yaml

# Deploy infrastructure
kubectl apply -f kubernetes/mongodb.yaml
kubectl apply -f kubernetes/redis.yaml

# Deploy services
kubectl apply -f kubernetes/gateway.yaml
kubectl apply -f kubernetes/auth.yaml
kubectl apply -f kubernetes/face-recognition.yaml
kubectl apply -f kubernetes/ai-microservice.yaml

# Deploy frontend
kubectl apply -f kubernetes/frontend.yaml
```

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register        - Register new user
POST   /api/auth/login           - Login with credentials
POST   /api/auth/refresh         - Refresh access token
POST   /api/auth/logout          - Logout
POST   /api/auth/mfa/setup       - Setup MFA
POST   /api/auth/mfa/verify      - Verify MFA code
POST   /api/auth/forgot-password - Request password reset
POST   /api/auth/reset-password  - Reset password
GET    /api/auth/me              - Get current user
```

### Face Recognition
```
POST   /api/faces/enroll         - Enroll face
POST   /api/faces/update         - Update face data
DELETE /api/faces/delete         - Delete face
GET    /api/faces/search         - Search faces
POST   /api/recognize            - Recognize face from image
POST   /api/recognize/batch      - Batch recognition
POST   /api/verify               - Verify face identity
```

### Attendance
```
POST   /api/attendance/checkin   - Check in
POST   /api/attendance/checkout  - Check out
GET    /api/attendance/history   - Get attendance history
PUT    /api/attendance/correction - Request correction
```

### Camera Management
```
POST   /api/cameras              - Register camera
PUT    /api/cameras/:id          - Update camera
DELETE /api/cameras/:id          - Delete camera
GET    /api/cameras              - List cameras
GET    /api/cameras/live         - Get live camera feed
```

## 📊 WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `face:detected` | Server → Client | New face detected in camera feed |
| `face:recognized` | Server → Client | Face matched to known user |
| `attendance:marked` | Server → Client | Attendance record created |
| `face:unknown` | Server → Client | Unknown person detected |
| `spoof:detected` | Server → Client | Spoofing attempt detected |
| `camera:online` | Server → Client | Camera came online |
| `camera:offline` | Server → Client | Camera went offline |
| `alert:triggered` | Server → Client | Security alert triggered |

## 🛡️ Security

- **AES-256 Encryption** for face embeddings at rest
- **JWT** with short expiry (15min) + refresh tokens
- **MFA** via TOTP (Google Authenticator compatible)
- **Rate Limiting** per IP and per user
- **Helmet** security headers
- **CORS** whitelist configuration
- **Input Validation** on all endpoints
- **Audit Logging** for all sensitive operations
- **Password Policies** (history, complexity, lockout)

## 📈 Performance

- **Face Detection**: 30+ FPS on GPU, 15+ FPS on CPU
- **Face Recognition**: <100ms per match (1:1), <500ms (1:N with 10K gallery)
- **Embedding Cache**: Redis-based, supports 100K+ embeddings
- **Horizontal Scaling**: All services stateless, scale with Kubernetes
- **Concurrent Streams**: 1000+ camera streams supported
- **Database**: MongoDB with proper indexing, sharding ready

## 🏆 Roles & Permissions

| Role | Level | Description |
|------|-------|-------------|
| Super Admin | 10 | Full system access |
| Security Admin | 9 | Security operations & alerts |
| Principal | 8 | Institution-wide view |
| HR | 7 | Employee management |
| Faculty | 5 | Class attendance |
| Employee | 3 | Personal attendance |
| Student | 2 | Personal attendance |
| Visitor | 1 | Limited access |

## 📁 Project Structure

```
enterprise-ai-face-recognition/
├── services/
│   ├── gateway/          # API Gateway (Express.js)
│   ├── auth/             # Authentication Service
│   ├── user/             # User Management Service
│   ├── face-recognition/ # Face Recognition Service
│   ├── attendance/       # Attendance Service
│   ├── camera/           # Camera Management Service
│   ├── notification/     # Notification Service
│   ├── analytics/        # Analytics Service
│   └── audit/            # Audit Service
├── ai-microservice/      # Python AI Microservice
│   ├── main.py           # FastAPI application
│   ├── requirements.txt  # Python dependencies
│   └── Dockerfile        # Container configuration
├── frontend/             # React Dashboard
├── docker/               # Docker configurations
│   ├── mongo/            # MongoDB init scripts
│   └── nginx/            # Nginx configuration
├── kubernetes/           # Kubernetes manifests
├── docker-compose.yml    # Multi-service orchestration
└── .env.example          # Environment template
```

## 🧪 Testing

```bash
# Run service tests
cd services/auth && npm test
cd services/face-recognition && npm test

# Run AI microservice tests
cd ai-microservice && python -m pytest

# End-to-end tests
npm run test:e2e
```

## 📚 Documentation

- API documentation available at `/api/docs` (Swagger/OpenAPI)
- AI Microservice docs at `http://localhost:8000/docs`
- WebSocket events documented in code comments

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

Enterprise License - All Rights Reserved