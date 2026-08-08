import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDatabase, closeDatabase } from './database.js';
import authRoutes from './routes/auth.js';
import studentRoutes from './routes/students.js';
import attendanceRoutes from './routes/attendance.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
    },
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);

// Serve uploaded files (if any)
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// 404 handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: 'API endpoint not found' });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// Initialize database and start server
function startServer(): void {
  try {
    // Initialize database
    const db = getDatabase();
    console.log('✅ Database initialized successfully');

    // Start listening
    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════════════════════╗
║         Smart Attendance System - Backend API        ║
╠══════════════════════════════════════════════════════╣
║  Server:     http://localhost:${PORT.toString().padEnd(5)}                    ║
║  API Base:   http://localhost:${PORT.toString().padEnd(5)}/api               ║
║  Health:     http://localhost:${PORT.toString().padEnd(5)}/api/health        ║
║                                                      ║
║  Endpoints:                                          ║
║  POST /api/auth/login      - Login                   ║
║  POST /api/auth/register   - Register                ║
║  GET  /api/students        - List students           ║
║  POST /api/students        - Add student             ║
║  PUT  /api/students/:id    - Update student          ║
║  DELETE /api/students/:id  - Delete student          ║
║  POST /api/students/bulk   - Bulk import             ║
║  GET  /api/attendance      - List attendance         ║
║  POST /api/attendance      - Record attendance       ║
║  DELETE /api/attendance    - Clear attendance        ║
║  GET  /api/attendance/stats - Get statistics         ║
║                                                      ║
║  Environment: ${process.env.NODE_ENV || 'development'}                    ║
╚══════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down gracefully...');
  closeDatabase();
  process.exit(0);
});

startServer();