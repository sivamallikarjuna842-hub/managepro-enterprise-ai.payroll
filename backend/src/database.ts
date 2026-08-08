import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', 'data', 'attendance.db');

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    const dataDir = path.join(__dirname, '..', 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeDatabase();
  }
  return db;
}

function initializeDatabase(): void {
  const database = db!;
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT,
      role TEXT NOT NULL DEFAULT 'teacher',
      system TEXT DEFAULT 'college',
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      enrollmentNumber TEXT UNIQUE NOT NULL,
      faceData TEXT,
      photo TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS employees (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      employeeId TEXT UNIQUE NOT NULL,
      department TEXT,
      designation TEXT,
      employmentType TEXT DEFAULT 'full-time',
      phone TEXT,
      gender TEXT,
      status TEXT DEFAULT 'active',
      joinDate TEXT,
      salary REAL,
      faceData TEXT,
      photo TEXT,
      manager TEXT,
      bloodGroup TEXT,
      shift TEXT,
      location TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      studentId TEXT,
      studentName TEXT,
      employeeId TEXT,
      employeeName TEXT,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      confidence REAL NOT NULL DEFAULT 0.0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
    CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(studentId);
    CREATE INDEX IF NOT EXISTS idx_attendance_employee ON attendance(employeeId);
    CREATE INDEX IF NOT EXISTS idx_students_enrollment ON students(enrollmentNumber);
    CREATE INDEX IF NOT EXISTS idx_employees_id ON employees(employeeId);
  `);
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}