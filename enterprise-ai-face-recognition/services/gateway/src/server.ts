import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { createClient } from 'redis';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const server = createServer(app);

// ============================================
// Configuration
// ============================================
const CONFIG = {
  PORT: parseInt(process.env.GATEWAY_PORT || '3000'),
  JWT_SECRET: process.env.JWT_SECRET || 'super-secret-key-change-in-production',
  SERVICES: {
    AUTH: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    USER: process.env.USER_SERVICE_URL || 'http://localhost:3002',
    FACE: process.env.FACE_SERVICE_URL || 'http://localhost:3003',
    ATTENDANCE: process.env.ATTENDANCE_SERVICE_URL || 'http://localhost:3004',
    CAMERA: process.env.CAMERA_SERVICE_URL || 'http://localhost:3005',
    NOTIFICATION: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3006',
    ANALYTICS: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3007',
    AUDIT: process.env.AUDIT_SERVICE_URL || 'http://localhost:3008',
  },
  RATE_LIMIT: {
    WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    MAX: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  },
};

// ============================================
// Redis Client
// ============================================
const redisClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
redisClient.connect().catch(console.error);

// ============================================
// Socket.IO
// ============================================
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
    credentials: true,
  },
  path: '/ws',
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token || socket.handshake.query.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }
  try {
    const decoded = jwt.verify(token as string, CONFIG.JWT_SECRET);
    (socket as any).user = decoded;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);
  const user = (socket as any).user;

  // Join user-specific room
  socket.join(`user:${user.userId}`);
  socket.join(`role:${user.role}`);

  socket.on('subscribe:camera', (cameraId: string) => {
    socket.join(`camera:${cameraId}`);
  });

  socket.on('unsubscribe:camera', (cameraId: string) => {
    socket.leave(`camera:${cameraId}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
  });
});

export { io };

// ============================================
// Middleware
// ============================================
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(morgan('combined'));

// Global rate limiting
app.use(rateLimit({
  windowMs: CONFIG.RATE_LIMIT.WINDOW_MS,
  max: CONFIG.RATE_LIMIT.MAX,
  message: { success: false, error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
}));

// Request ID middleware
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  (req as any).requestId = uuidv4();
  res.setHeader('X-Request-ID', (req as any).requestId);
  next();
});

// ============================================
// JWT Token Verification Middleware
// ============================================
const verifyToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No token provided' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, CONFIG.JWT_SECRET);
    (req as any).user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
};

const verifyRole = (...roles: string[]) => {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = (req as any).user;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient permissions' });
    }
    next();
  };
};

// ============================================
// Proxy Routes
// ============================================
const createServiceProxy = (target: string, pathRewrite?: Record<string, string>) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: pathRewrite || {},
    on: {
      proxyReq: (proxyReq, req) => {
        proxyReq.setHeader('X-Request-ID', (req as any).requestId);
        proxyReq.setHeader('X-User-ID', (req as any).user?.userId || '');
        proxyReq.setHeader('X-User-Role', (req as any).user?.role || '');
      },
      proxyRes: (proxyRes) => {
        proxyRes.headers['x-powered-by'] = 'Enterprise-AI-Face-Recognition';
      },
      error: (err, req, res) => {
        console.error(`[Proxy Error] ${target}:`, err.message);
        (res as express.Response).status(503).json({
          success: false,
          error: 'Service unavailable',
          service: target,
        });
      },
    },
  });
};

// Public routes (no auth required)
app.use('/api/auth/login', createServiceProxy(CONFIG.SERVICES.AUTH, { '^/api/auth': '/api/auth' }));
app.use('/api/auth/register', createServiceProxy(CONFIG.SERVICES.AUTH, { '^/api/auth': '/api/auth' }));
app.use('/api/auth/refresh', createServiceProxy(CONFIG.SERVICES.AUTH, { '^/api/auth': '/api/auth' }));
app.use('/api/auth/forgot-password', createServiceProxy(CONFIG.SERVICES.AUTH, { '^/api/auth': '/api/auth' }));
app.use('/api/auth/reset-password', createServiceProxy(CONFIG.SERVICES.AUTH, { '^/api/auth': '/api/auth' }));
app.use('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      service: 'Enterprise AI Face Recognition Gateway',
      version: '1.0.0',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

// Protected routes
app.use('/api/auth/me', verifyToken, createServiceProxy(CONFIG.SERVICES.AUTH, { '^/api/auth': '/api/auth' }));
app.use('/api/auth/logout', verifyToken, createServiceProxy(CONFIG.SERVICES.AUTH, { '^/api/auth': '/api/auth' }));
app.use('/api/auth/mfa', verifyToken, createServiceProxy(CONFIG.SERVICES.AUTH, { '^/api/auth': '/api/auth' }));

// User Service routes
app.use('/api/users', verifyToken, createServiceProxy(CONFIG.SERVICES.USER, { '^/api/users': '/api/users' }));
app.use('/api/departments', verifyToken, createServiceProxy(CONFIG.SERVICES.USER, { '^/api/departments': '/api/departments' }));
app.use('/api/roles', verifyToken, verifyRole('super_admin', 'security_admin'), createServiceProxy(CONFIG.SERVICES.USER, { '^/api/roles': '/api/roles' }));

// Face Recognition Service routes
app.use('/api/faces', verifyToken, createServiceProxy(CONFIG.SERVICES.FACE, { '^/api/faces': '/api/faces' }));
app.use('/api/recognize', verifyToken, createServiceProxy(CONFIG.SERVICES.FACE, { '^/api/recognize': '/api/recognize' }));
app.use('/api/recognitions', verifyToken, createServiceProxy(CONFIG.SERVICES.FACE, { '^/api/recognitions': '/api/recognitions' }));

// Attendance Service routes
app.use('/api/attendance', verifyToken, createServiceProxy(CONFIG.SERVICES.ATTENDANCE, { '^/api/attendance': '/api/attendance' }));

// Camera Service routes
app.use('/api/cameras', verifyToken, createServiceProxy(CONFIG.SERVICES.CAMERA, { '^/api/cameras': '/api/cameras' }));

// Notification Service routes
app.use('/api/notifications', verifyToken, createServiceProxy(CONFIG.SERVICES.NOTIFICATION, { '^/api/notifications': '/api/notifications' }));
app.use('/api/alerts', verifyToken, createServiceProxy(CONFIG.SERVICES.NOTIFICATION, { '^/api/alerts': '/api/alerts' }));

// Analytics Service routes
app.use('/api/analytics', verifyToken, createServiceProxy(CONFIG.SERVICES.ANALYTICS, { '^/api/analytics': '/api/analytics' }));

// Audit Service routes
app.use('/api/audit', verifyToken, verifyRole('super_admin', 'security_admin'), createServiceProxy(CONFIG.SERVICES.AUDIT, { '^/api/audit': '/api/audit' }));

// ============================================
// 404 Handler
// ============================================
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// ============================================
// Global Error Handler
// ============================================
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Gateway Error]', err);
  res.status(500).json({ success: false, error: 'Internal server error', requestId: (req as any).requestId });
});

// ============================================
// Start Server
// ============================================
server.listen(CONFIG.PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║        Enterprise AI Face Recognition Platform              ║
║                   API Gateway                               ║
╠══════════════════════════════════════════════════════════════╣
║  Gateway:    http://localhost:${CONFIG.PORT}                               ║
║  WebSocket:  ws://localhost:${CONFIG.PORT}/ws                              ║
║  Health:     http://localhost:${CONFIG.PORT}/api/health                    ║
╠══════════════════════════════════════════════════════════════╣
║  Services:                                                  ║
║  Auth:       ${CONFIG.SERVICES.AUTH.padEnd(47)} ║
║  User:       ${CONFIG.SERVICES.USER.padEnd(47)} ║
║  Face:       ${CONFIG.SERVICES.FACE.padEnd(47)} ║
║  Attendance: ${CONFIG.SERVICES.ATTENDANCE.padEnd(47)} ║
║  Camera:     ${CONFIG.SERVICES.CAMERA.padEnd(47)} ║
║  Notify:     ${CONFIG.SERVICES.NOTIFICATION.padEnd(47)} ║
║  Analytics:  ${CONFIG.SERVICES.ANALYTICS.padEnd(47)} ║
║  Audit:      ${CONFIG.SERVICES.AUDIT.padEnd(47)} ║
╚══════════════════════════════════════════════════════════════╝
  `);
});