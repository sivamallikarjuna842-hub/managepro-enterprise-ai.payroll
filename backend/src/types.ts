export interface Student {
  id: string;
  name: string;
  email: string;
  enrollmentNumber: string;
  faceData?: string;
  photo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  time: string;
  confidence: number;
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  name?: string;
  role: 'super_admin' | 'admin' | 'faculty' | 'student' | 'parent' | 'librarian' | 'accountant' | 'hostel_warden' | 'transport_manager' | 'hr_manager' | 'employee';
  system?: 'college' | 'hr';
  createdAt: string;
}

export interface DailyStats {
  date: string;
  totalPresent: number;
  totalAbsent: number;
  attendanceRate: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthPayload {
  userId: string;
  username: string;
  role: string;
}