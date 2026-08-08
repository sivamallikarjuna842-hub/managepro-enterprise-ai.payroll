import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase, closeDatabase } from './database.js';

const db = getDatabase();

console.log('Seeding database...');

// Create demo users for all roles (passwords match frontend demo credentials)
const demoUsers = [
  // College system users
  { username: 'superadmin', email: 'admin@college.edu', password: 'admin123', name: 'System Administrator', role: 'super_admin', system: 'college' },
  { username: 'admin', email: 'admin@college.edu', password: 'admin123', name: 'Dr. Ramesh Kumar', role: 'admin', system: 'college' },
  { username: 'faculty', email: 'anita.desai@college.edu', password: 'fac123', name: 'Prof. Anita Desai', role: 'faculty', system: 'college' },
  { username: 'student', email: 'arjun.reddy@college.edu', password: 'stu123', name: 'Arjun Reddy', role: 'student', system: 'college' },
  { username: 'parent', email: 'suresh.sharma@gmail.com', password: 'parent123', name: 'Suresh Sharma', role: 'parent', system: 'college' },
  { username: 'librarian', email: 'priya.patel@college.edu', password: 'lib123', name: 'Priya Patel', role: 'librarian', system: 'college' },
  { username: 'accountant', email: 'amit.verma@college.edu', password: 'acc123', name: 'Amit Verma', role: 'accountant', system: 'college' },
  { username: 'warden', email: 'vikram.singh@college.edu', password: 'warden123', name: 'Vikram Singh', role: 'hostel_warden', system: 'college' },
  { username: 'transport', email: 'deepak.gupta@college.edu', password: 'transport123', name: 'Deepak Gupta', role: 'transport_manager', system: 'college' },
  // HR system users
  { username: 'hrsuperadmin', email: 'admin@company.com', password: 'admin123', name: 'System Administrator', role: 'super_admin', system: 'hr' },
  { username: 'hrmanager', email: 'priya.sharma@company.com', password: 'hr123', name: 'Priya Sharma', role: 'hr_manager', system: 'hr' },
  { username: 'employee', email: 'rahul.verma@company.com', password: 'emp123', name: 'Rahul Verma', role: 'employee', system: 'hr' },
];

for (const user of demoUsers) {
  const hashedPassword = bcrypt.hashSync(user.password, 10);
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(user.username);
  if (!existing) {
    db.prepare(
      'INSERT INTO users (id, username, email, password, name, role, system) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(uuidv4(), user.username, user.email, hashedPassword, user.name, user.role, user.system);
    console.log(`  Created user: ${user.username} (${user.role} - ${user.system})`);
  }
}

// Create sample students
const sampleStudents = [
  { name: 'Alice Johnson', email: 'alice@school.edu', enrollment: 'ENR-2024-001' },
  { name: 'Bob Smith', email: 'bob@school.edu', enrollment: 'ENR-2024-002' },
  { name: 'Charlie Brown', email: 'charlie@school.edu', enrollment: 'ENR-2024-003' },
  { name: 'Diana Prince', email: 'diana@school.edu', enrollment: 'ENR-2024-004' },
  { name: 'Eve Wilson', email: 'eve@school.edu', enrollment: 'ENR-2024-005' },
  { name: 'Frank Miller', email: 'frank@school.edu', enrollment: 'ENR-2024-006' },
  { name: 'Grace Lee', email: 'grace@school.edu', enrollment: 'ENR-2024-007' },
  { name: 'Henry Davis', email: 'henry@school.edu', enrollment: 'ENR-2024-008' },
  { name: 'Ivy Chen', email: 'ivy@school.edu', enrollment: 'ENR-2024-009' },
  { name: 'Jack Thompson', email: 'jack@school.edu', enrollment: 'ENR-2024-010' },
];

const now = new Date().toISOString();
const insertStudent = db.prepare(
  'INSERT OR IGNORE INTO students (id, name, email, enrollmentNumber, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)'
);

const studentIds: string[] = [];
for (const student of sampleStudents) {
  const id = uuidv4();
  const result = insertStudent.run(id, student.name, student.email, student.enrollment, now, now);
  if (result.changes > 0) {
    studentIds.push(id);
    console.log(`  Added student: ${student.name}`);
  }
}

// Create sample attendance records for the last 7 days
if (studentIds.length > 0) {
  const insertAttendance = db.prepare(
    'INSERT OR IGNORE INTO attendance (id, studentId, studentName, date, time, confidence) VALUES (?, ?, ?, ?, ?, ?)'
  );

  for (let daysAgo = 0; daysAgo < 7; daysAgo++) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const dateStr = date.toISOString().split('T')[0];

    // Skip weekends
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    // Randomly mark 60-90% of students present each day
    const presentCount = Math.floor(studentIds.length * (0.6 + Math.random() * 0.3));
    const shuffled = [...studentIds].sort(() => Math.random() - 0.5);
    const presentStudents = shuffled.slice(0, presentCount);

    for (const studentId of presentStudents) {
      const student = sampleStudents[studentIds.indexOf(studentId)];
      const time = `${8 + Math.floor(Math.random() * 3)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`;
      const confidence = 0.85 + Math.random() * 0.15;

      insertAttendance.run(uuidv4(), studentId, student?.name || 'Unknown', dateStr, time, confidence);
    }
    console.log(`  Added ${presentCount} attendance records for ${dateStr}`);
  }
}

console.log('\n✅ Database seeded successfully!');
console.log('\n📋 College System Credentials:');
console.log('  Super Admin:  superadmin / admin123');
console.log('  Admin:        admin / admin123');
console.log('  Faculty:      faculty / fac123');
console.log('  Student:      student / stu123');
console.log('  Parent:       parent / parent123');
console.log('  Librarian:    librarian / lib123');
console.log('  Accountant:   accountant / acc123');
console.log('  Warden:       warden / warden123');
console.log('  Transport:    transport / transport123');
console.log('\n📋 HR System Credentials:');
console.log('  Super Admin:  hrsuperadmin / admin123');
console.log('  HR Manager:   hrmanager / hr123');
console.log('  Employee:     employee / emp123');
console.log(`\n📚 Sample Students: ${sampleStudents.length} created`);
console.log(`📊 Sample Attendance: 7 days of history generated`);

closeDatabase();