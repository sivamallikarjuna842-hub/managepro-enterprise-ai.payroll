import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createClient } from 'redis';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import nodemailer from 'nodemailer';

const app = express();
const PORT = parseInt(process.env.AUTH_SERVICE_PORT || '3001');

// ============================================
// Configuration
// ============================================
const CONFIG = {
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/face-recognition',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  JWT_SECRET: process.env.JWT_SECRET || 'super-secret-key',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'refresh-secret-key',
  JWT_EXPIRY: process.env.JWT_EXPIRY || '15m',
  JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || '7d',
  SMTP: {
    HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
    PORT: parseInt(process.env.SMTP_PORT || '587'),
    USER: process.env.SMTP_USER || '',
    PASS: process.env.SMTP_PASS || '',
  },
};

// ============================================
// MongoDB User Schema
// ============================================
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['super_admin', 'security_admin', 'principal', 'hr', 'faculty', 'employee', 'student', 'visitor'], default: 'employee' },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phone: String,
  department: String,
  designation: String,
  employeeId: { type: String, unique: true, sparse: true },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  mfaEnabled: { type: Boolean, default: false },
  mfaSecret: String,
  mfaBackupCodes: [String],
  profileImage: String,
  refreshTokens: [String],
  lastLogin: Date,
  deviceInfo: [{
    deviceId: String,
    ip: String,
    userAgent: String,
    lastUsed: Date,
  }],
  passwordHistory: [{
    hash: String,
    changedAt: Date,
  }],
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: Date,
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
}, { timestamps: true });

// Password hashing middleware
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  this.passwordHistory.push({ hash: this.password, changedAt: new Date() });
  if (this.passwordHistory.length > 5) {
    this.passwordHistory.shift();
  }
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Check if password was used before
userSchema.methods.isPasswordReused = async function(newPassword: string): Promise<boolean> {
  for (const entry of this.passwordHistory) {
    if (await bcrypt.compare(newPassword, entry.hash)) {
      return true;
    }
  }
  return false;
};

const User = mongoose.model('User', userSchema);

// ============================================
// Session Schema
// ============================================
const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, required: true, index: true },
  refreshToken: String,
  deviceInfo: {
    ip: String,
    userAgent: String,
    deviceId: String,
  },
  isActive: { type: Boolean, default: true },
  expiresAt: { type: Date, required: true },
  lastActivity: Date,
}, { timestamps: true });

const Session = mongoose.model('Session', sessionSchema);

// ============================================
// Redis Client
// ============================================
const redis = createClient({ url: CONFIG.REDIS_URL });
redis.connect().catch(console.error);

// ============================================
// Email Transporter
// ============================================
const transporter = nodemailer.createTransport({
  host: CONFIG.SMTP.HOST,
  port: CONFIG.SMTP.PORT,
  secure: CONFIG.SMTP.PORT === 465,
  auth: { user: CONFIG.SMTP.USER, pass: CONFIG.SMTP.PASS },
});

// ============================================
// Middleware
// ============================================
app.use(express.json());

// ============================================
// Helper Functions
// ============================================
const generateTokens = (userId: string, role: string, email: string) => {
  const accessToken = jwt.sign({ userId, role, email, sessionId: uuidv4() }, CONFIG.JWT_SECRET, { expiresIn: CONFIG.JWT_EXPIRY });
  const refreshToken = jwt.sign({ userId, type: 'refresh' }, CONFIG.JWT_REFRESH_SECRET, { expiresIn: CONFIG.JWT_REFRESH_EXPIRY });
  return { accessToken, refreshToken };
};

const verifyToken = (token: string) => {
  try { return jwt.verify(token, CONFIG.JWT_SECRET); } catch { return null; }
};

const verifyRefreshToken = (token: string) => {
  try { return jwt.verify(token, CONFIG.JWT_REFRESH_SECRET); } catch { return null; }
};

// ============================================
// API Routes
// ============================================

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, role, employeeId, department } = req.body;

    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(409).json({ success: false, error: 'Username or email already exists' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const user = new User({ username, email, password, firstName, lastName, role: role || 'employee', employeeId, department, verificationToken });
    await user.save();

    // Send verification email
    if (CONFIG.SMTP.USER) {
      await transporter.sendMail({
        from: CONFIG.SMTP.USER,
        to: email,
        subject: 'Verify your email - Enterprise AI Face Recognition',
        html: `<h1>Email Verification</h1><p>Click <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}">here</a> to verify your email.</p>`,
      });
    }

    res.status(201).json({ success: true, message: 'User registered. Please verify your email.', data: { id: user._id, username, email, role: user.role } });
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, mfaCode, deviceId, userAgent } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password are required' });
    }

    const user = await User.findOne({ $or: [{ username }, { email: username }] });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, error: 'Account has been deactivated' });
    }

    // Check account lockout
    if (user.lockUntil && user.lockUntil > new Date()) {
      const remainingMinutes = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
      return res.status(429).json({ success: false, error: `Account locked. Try again in ${remainingMinutes} minutes` });
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min lockout
        user.failedLoginAttempts = 0;
      }
      await user.save();
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Reset failed attempts
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();

    // MFA Check
    if (user.mfaEnabled) {
      if (!mfaCode) {
        return res.status(200).json({ success: true, mfaRequired: true, message: 'MFA code required' });
      }
      const verified = speakeasy.totp.verify({ secret: user.mfaSecret!, encoding: 'base32', token: mfaCode });
      if (!verified && !user.mfaBackupCodes.includes(mfaCode)) {
        return res.status(401).json({ success: false, error: 'Invalid MFA code' });
      }
      if (user.mfaBackupCodes.includes(mfaCode)) {
        user.mfaBackupCodes = user.mfaBackupCodes.filter(c => c !== mfaCode);
      }
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.role, user.email);

    // Store session
    user.refreshTokens.push(refreshToken);
    await user.save();

    await Session.create({
      userId: user._id,
      token: accessToken,
      refreshToken,
      deviceInfo: { ip: req.ip, userAgent: userAgent || req.headers['user-agent'], deviceId },
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // Cache user in Redis
    await redis.setEx(`user:${user._id}`, 3600, JSON.stringify({ id: user._id, username: user.username, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName }));

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: { id: user._id, username: user.username, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName },
      },
      message: 'Login successful',
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/refresh
app.post('/api/auth/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ success: false, error: 'Refresh token required' });

    const decoded = verifyRefreshToken(refreshToken) as any;
    if (!decoded) return res.status(401).json({ success: false, error: 'Invalid refresh token' });

    const user = await User.findById(decoded.userId);
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      return res.status(401).json({ success: false, error: 'Invalid refresh token' });
    }

    // Remove old refresh token
    user.refreshTokens = user.refreshTokens.filter(t => t !== refreshToken);
    const tokens = generateTokens(user._id.toString(), user.role, user.email);
    user.refreshTokens.push(tokens.refreshToken);
    await user.save();

    res.json({ success: true, data: tokens });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/logout
app.post('/api/auth/logout', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.json({ success: true });

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token) as any;
    if (decoded) {
      await Session.updateOne({ token }, { isActive: false });
      const user = await User.findById(decoded.userId);
      if (user) {
        const refreshToken = req.body.refreshToken;
        if (refreshToken) {
          user.refreshTokens = user.refreshTokens.filter(t => t !== refreshToken);
          await user.save();
        }
      }
      await redis.del(`user:${decoded.userId}`);
    }

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/mfa/setup
app.post('/api/auth/mfa/setup', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ success: false, error: 'Not authenticated' });

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token) as any;
    if (!decoded) return res.status(401).json({ success: false, error: 'Invalid token' });

    const secret = speakeasy.generateSecret({ name: `EnterpriseAI:${decoded.email}` });
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    user.mfaSecret = secret.base32;

    // Generate backup codes
    const backupCodes = Array.from({ length: 8 }, () => crypto.randomBytes(4).toString('hex'));
    user.mfaBackupCodes = backupCodes;

    await user.save();

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

    res.json({ success: true, data: { secret: secret.base32, qrCodeUrl, backupCodes } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/mfa/verify
app.post('/api/auth/mfa/verify', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ success: false, error: 'Not authenticated' });

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token) as any;
    if (!decoded) return res.status(401).json({ success: false, error: 'Invalid token' });

    const { mfaCode } = req.body;
    if (!mfaCode) return res.status(400).json({ success: false, error: 'MFA code required' });

    const user = await User.findById(decoded.userId);
    if (!user || !user.mfaSecret) return res.status(400).json({ success: false, error: 'MFA not set up' });

    const verified = speakeasy.totp.verify({ secret: user.mfaSecret, encoding: 'base32', token: mfaCode });
    if (!verified) return res.status(401).json({ success: false, error: 'Invalid MFA code' });

    user.mfaEnabled = true;
    await user.save();

    res.json({ success: true, message: 'MFA enabled successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/auth/me
app.get('/api/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ success: false, error: 'Not authenticated' });

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token) as any;
    if (!decoded) return res.status(401).json({ success: false, error: 'Invalid token' });

    // Check Redis cache
    const cached = await redis.get(`user:${decoded.userId}`);
    if (cached) return res.json({ success: true, data: JSON.parse(cached) });

    const user = await User.findById(decoded.userId).select('-password -refreshTokens -passwordHistory -mfaSecret -mfaBackupCodes');
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    res.json({ success: true, data: user });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/forgot-password
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: true, message: 'If the email exists, a reset link has been sent' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    if (CONFIG.SMTP.USER) {
      await transporter.sendMail({
        from: CONFIG.SMTP.USER,
        to: email,
        subject: 'Password Reset - Enterprise AI Face Recognition',
        html: `<h1>Password Reset</h1><p>Click <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}">here</a> to reset your password. This link expires in 1 hour.</p>`,
      });
    }

    res.json({ success: true, message: 'If the email exists, a reset link has been sent' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/reset-password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) return res.status(400).json({ success: false, error: 'Invalid or expired reset token' });

    const isReused = await user.isPasswordReused(password);
    if (isReused) return res.status(400).json({ success: false, error: 'Cannot reuse a previous password' });

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Password has been reset successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// Connect to MongoDB and Start Server
// ============================================
mongoose.connect(CONFIG.MONGODB_URI)
  .then(() => {
    console.log('[Auth Service] Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`[Auth Service] Running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[Auth Service] MongoDB connection error:', err);
    process.exit(1);
  });