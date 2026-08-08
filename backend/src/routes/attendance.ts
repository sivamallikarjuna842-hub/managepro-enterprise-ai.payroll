import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../database.js';
import { authMiddleware } from '../middleware/auth.js';
import { ApiResponse, AttendanceRecord } from '../types.js';

const router = Router();

// All attendance routes require authentication
router.use(authMiddleware);

// GET /api/attendance - List attendance records
router.get('/', (req: Request, res: Response<ApiResponse>) => {
  try {
    const db = getDatabase();
    const { date, studentId, limit } = req.query;

    let query = 'SELECT * FROM attendance';
    const params: any[] = [];
    const conditions: string[] = [];

    if (date) {
      conditions.push('date = ?');
      params.push(date);
    }
    if (studentId) {
      conditions.push('studentId = ?');
      params.push(studentId);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY createdAt DESC';

    if (limit) {
      query += ' LIMIT ?';
      params.push(Number(limit));
    }

    const records = db.prepare(query).all(...params) as AttendanceRecord[];
    res.json({ success: true, data: records });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/attendance/today - Get today's attendance
router.get('/today', (req: Request, res: Response<ApiResponse>) => {
  try {
    const db = getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const records = db.prepare(
      'SELECT * FROM attendance WHERE date = ? ORDER BY createdAt DESC'
    ).all(today) as AttendanceRecord[];
    res.json({ success: true, data: records });
  } catch (error) {
    console.error('Get today attendance error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /api/attendance - Record attendance
router.post('/', (req: Request, res: Response<ApiResponse>) => {
  try {
    const { studentId, studentName, confidence } = req.body;

    if (!studentId || !studentName) {
      res.status(400).json({ success: false, error: 'Student ID and name are required' });
      return;
    }

    const db = getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toLocaleTimeString();

    // Check for duplicate (same student, same day, within 3 seconds)
    const recent = db.prepare(
      `SELECT id FROM attendance 
       WHERE studentId = ? AND date = ? 
       AND datetime(createdAt) > datetime('now', '-3 seconds')`
    ).get(studentId, today);

    if (recent) {
      res.status(409).json({ success: false, error: 'Duplicate entry - 3 second cooldown active' });
      return;
    }

    const id = uuidv4();
    const confValue = confidence || 0.95;

    db.prepare(
      'INSERT INTO attendance (id, studentId, studentName, date, time, confidence) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, studentId, studentName, today, now, confValue);

    const record = db.prepare('SELECT * FROM attendance WHERE id = ?').get(id) as AttendanceRecord;
    res.status(201).json({ success: true, data: record, message: 'Attendance recorded' });
  } catch (error) {
    console.error('Record attendance error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// DELETE /api/attendance - Clear attendance records
router.delete('/', (req: Request, res: Response<ApiResponse>) => {
  try {
    const db = getDatabase();
    const { date, studentId, all } = req.query;

    if (all === 'true') {
      db.prepare('DELETE FROM attendance').run();
      res.json({ success: true, message: 'All attendance records cleared' });
      return;
    }

    if (date === 'today') {
      const today = new Date().toISOString().split('T')[0];
      db.prepare('DELETE FROM attendance WHERE date = ?').run(today);
      res.json({ success: true, message: "Today's attendance cleared" });
      return;
    }

    if (date && studentId) {
      db.prepare('DELETE FROM attendance WHERE date = ? AND studentId = ?').run(date, studentId);
      res.json({ success: true, message: 'Attendance record removed' });
      return;
    }

    if (date) {
      db.prepare('DELETE FROM attendance WHERE date = ?').run(date);
      res.json({ success: true, message: `Attendance records for ${date} cleared` });
      return;
    }

    res.status(400).json({ success: false, error: 'Specify date, studentId, or all=true' });
  } catch (error) {
    console.error('Clear attendance error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/attendance/stats - Get attendance statistics
router.get('/stats', (req: Request, res: Response<ApiResponse>) => {
  try {
    const db = getDatabase();
    const { days } = req.query;
    const numDays = days ? Number(days) : 7;

    // Today's stats
    const today = new Date().toISOString().split('T')[0];
    const totalStudents = (db.prepare('SELECT COUNT(*) as count FROM students').get() as any).count;
    const todayPresent = (db.prepare(
      'SELECT COUNT(*) as count FROM attendance WHERE date = ?'
    ).get(today) as any).count;

    // Daily stats for last N days
    const dailyStats = db.prepare(`
      SELECT date, COUNT(*) as present
      FROM attendance
      WHERE date >= date('now', '-' || ? || ' days')
      GROUP BY date
      ORDER BY date ASC
    `).all(numDays) as { date: string; present: number }[];

    // Per-student stats
    const studentStats = db.prepare(`
      SELECT 
        s.id, s.name, s.enrollmentNumber,
        COUNT(a.id) as totalPresent,
        ROUND(CAST(COUNT(a.id) AS REAL) / ? * 100, 1) as rate
      FROM students s
      LEFT JOIN attendance a ON s.id = a.studentId
      GROUP BY s.id
      ORDER BY totalPresent DESC
    `).all(numDays) as any[];

    // Total records
    const totalRecords = (db.prepare('SELECT COUNT(*) as count FROM attendance').get() as any).count;

    // Calculate attendance rate for today
    const attendanceRate = totalStudents > 0 ? (todayPresent / totalStudents) * 100 : 0;

    res.json({
      success: true,
      data: {
        todayPresent,
        totalStudents,
        todayAbsent: Math.max(0, totalStudents - todayPresent),
        attendanceRate: Math.round(attendanceRate * 10) / 10,
        totalRecords,
        dailyStats,
        studentStats,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;