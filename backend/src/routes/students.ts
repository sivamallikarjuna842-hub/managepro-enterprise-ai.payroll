import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../database.js';
import { authMiddleware } from '../middleware/auth.js';
import { ApiResponse, Student } from '../types.js';

const router = Router();

// All student routes require authentication
router.use(authMiddleware);

// GET /api/students - List all students
router.get('/', (req: Request, res: Response<ApiResponse>) => {
  try {
    const db = getDatabase();
    const students = db.prepare('SELECT * FROM students ORDER BY name ASC').all() as Student[];
    res.json({ success: true, data: students });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/students/:id - Get a single student
router.get('/:id', (req: Request, res: Response<ApiResponse>) => {
  try {
    const db = getDatabase();
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id) as Student | undefined;
    if (!student) {
      res.status(404).json({ success: false, error: 'Student not found' });
      return;
    }
    res.json({ success: true, data: student });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /api/students - Add a new student
router.post('/', (req: Request, res: Response<ApiResponse>) => {
  try {
    const { name, email, enrollmentNumber, faceData, photo } = req.body;

    if (!name || !email || !enrollmentNumber) {
      res.status(400).json({ success: false, error: 'Name, email, and enrollment number are required' });
      return;
    }

    const db = getDatabase();

    // Check for duplicate enrollment number
    const existing = db.prepare('SELECT id FROM students WHERE enrollmentNumber = ?').get(enrollmentNumber);
    if (existing) {
      res.status(409).json({ success: false, error: 'A student with this enrollment number already exists' });
      return;
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    db.prepare(
      'INSERT INTO students (id, name, email, enrollmentNumber, faceData, photo, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, name, email, enrollmentNumber, faceData || null, photo || null, now, now);

    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(id) as Student;
    res.status(201).json({ success: true, data: student, message: 'Student added successfully' });
  } catch (error) {
    console.error('Add student error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// PUT /api/students/:id - Update a student
router.put('/:id', (req: Request, res: Response<ApiResponse>) => {
  try {
    const { name, email, enrollmentNumber, faceData, photo } = req.body;
    const db = getDatabase();

    const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id) as Student | undefined;
    if (!existing) {
      res.status(404).json({ success: false, error: 'Student not found' });
      return;
    }

    // Check for duplicate enrollment number (excluding current student)
    const duplicate = db.prepare(
      'SELECT id FROM students WHERE enrollmentNumber = ? AND id != ?'
    ).get(enrollmentNumber || existing.enrollmentNumber, req.params.id);
    if (duplicate) {
      res.status(409).json({ success: false, error: 'Another student with this enrollment number already exists' });
      return;
    }

    const now = new Date().toISOString();
    db.prepare(
      'UPDATE students SET name = ?, email = ?, enrollmentNumber = ?, faceData = ?, photo = ?, updatedAt = ? WHERE id = ?'
    ).run(
      name || existing.name,
      email || existing.email,
      enrollmentNumber || existing.enrollmentNumber,
      faceData !== undefined ? faceData : existing.faceData,
      photo !== undefined ? photo : existing.photo,
      now,
      req.params.id
    );

    const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id) as Student;
    res.json({ success: true, data: updated, message: 'Student updated successfully' });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// DELETE /api/students/:id - Delete a student
router.delete('/:id', (req: Request, res: Response<ApiResponse>) => {
  try {
    const db = getDatabase();
    const existing = db.prepare('SELECT id FROM students WHERE id = ?').get(req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, error: 'Student not found' });
      return;
    }

    db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /api/students/bulk - Bulk import students
router.post('/bulk', (req: Request, res: Response<ApiResponse>) => {
  try {
    const { students } = req.body;
    if (!Array.isArray(students) || students.length === 0) {
      res.status(400).json({ success: false, error: 'Students array is required and must not be empty' });
      return;
    }

    const db = getDatabase();
    const now = new Date().toISOString();
    const insert = db.prepare(
      'INSERT OR IGNORE INTO students (id, name, email, enrollmentNumber, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)'
    );

    const transaction = db.transaction(() => {
      let added = 0;
      for (const student of students) {
        if (student.name && student.email && student.enrollmentNumber) {
          const result = insert.run(uuidv4(), student.name, student.email, student.enrollmentNumber, now, now);
          if (result.changes > 0) added++;
        }
      }
      return added;
    });

    const added = transaction();
    res.json({ success: true, data: { added, total: students.length }, message: `Added ${added} of ${students.length} students` });
  } catch (error) {
    console.error('Bulk import error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;