import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../database.js';
import { generateToken, verifyToken } from '../middleware/auth.js';
import { ApiResponse, User } from '../types.js';

const router = Router();

// POST /api/auth/register - Register a new user
router.post('/register', (req: Request, res: Response<ApiResponse>) => {
  try {
    const { username, email, password, role, name } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ success: false, error: 'Username, email, and password are required' });
      return;
    }

    const db = getDatabase();

    // Check if user already exists
    const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
    if (existing) {
      res.status(409).json({ success: false, error: 'Username or email already exists' });
      return;
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const id = uuidv4();
    const userRole = role || 'teacher';

    db.prepare(
      'INSERT INTO users (id, username, email, password, name, role) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, username, email, hashedPassword, name || username, userRole);

    const token = generateToken({ userId: id, username, role: userRole });

    res.status(201).json({
      success: true,
      data: { id, username, email, name: name || username, role: userRole, token },
      message: 'User registered successfully',
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /api/auth/login - Login
router.post('/login', (req: Request, res: Response<ApiResponse>) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ success: false, error: 'Username and password are required' });
      return;
    }

    const db = getDatabase();
    const user = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(username, username) as User | undefined;

    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid credentials' });
      return;
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      res.status(401).json({ success: false, error: 'Invalid credentials' });
      return;
    }

    const token = generateToken({ userId: user.id, username: user.username, role: user.role });

    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name || user.username,
        role: user.role,
        token,
      },
      message: 'Login successful',
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/auth/me - Get current user info
router.get('/me', (req: Request, res: Response<ApiResponse>) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, error: 'No token provided' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);

    if (!payload) {
      res.status(401).json({ success: false, error: 'Invalid or expired token' });
      return;
    }

    const db = getDatabase();
    const user = db.prepare('SELECT id, username, email, role, createdAt FROM users WHERE id = ?').get(payload.userId);

    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;