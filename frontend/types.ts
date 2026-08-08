// ============ System Type ============

export type SystemType = 'college' | 'hr';

// ============ User & Auth Types ============

export type CollegeRole = 'super_admin' | 'admin' | 'faculty' | 'student' | 'parent' | 'librarian' | 'accountant' | 'hostel_warden' | 'transport_manager';
export type HRRole = 'super_admin' | 'hr_manager' | 'employee';
export type UserRole = CollegeRole | HRRole;

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  name: string;
  system: SystemType;
  avatar?: string;
  department?: string;
  phone?: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  name: string;
  system: SystemType;
  token: string;
}

// ============ College: Student Types ============

export interface Student {
  id: string;
  name: string;
  email: string;
  enrollmentNumber: string;
  rollNumber?: string;
  department: string;
  course: string;
  semester: number;
  section: string;
  phone?: string;
  parentName?: string;
  parentPhone?: string;
  bloodGroup?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  status: 'active' | 'inactive' | 'graduated' | 'suspended';
  faceRegistered: boolean;
  photo?: string;
  faceData?: string;
  admissionDate: string;
  cgpa?: number;
  feeStatus?: 'paid' | 'partial' | 'pending';
  hostelAllocated?: boolean;
  transportRoute?: string;
}

// ============ College: Faculty Types ============

export interface Faculty {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  specialization?: string;
  qualification?: string;
  experience?: number;
  phone?: string;
  joinDate: string;
  status: 'active' | 'inactive' | 'on-leave';
  subjects: string[];
  faceRegistered: boolean;
  photo?: string;
  salary?: number;
}

// ============ HR: Employee Types ============

export interface Employee {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'intern';
  phone?: string;
  address?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  status: 'active' | 'inactive' | 'on-leave' | 'terminated';
  joinDate: string;
  salary?: number;
  faceRegistered: boolean;
  photo?: string;
  faceData?: string;
  manager?: string;
  bloodGroup?: string;
  emergencyContact?: string;
  shift?: string;
  location?: string;
  bankAccount?: string;
  panNumber?: string;
}

// ============ Department (shared, all fields) ============

export interface Department {
  id: string;
  name: string;
  code: string;
  head?: string;
  hod?: string;
  totalEmployees?: number;
  totalStudents?: number;
  totalFaculty?: number;
  established: string;
  description?: string;
  budget?: number;
  location?: string;
}

// ============ HR: Designation ============

export interface Designation {
  id: string;
  title: string;
  code: string;
  department: string;
  level: string;
  minSalary: number;
  maxSalary: number;
  totalEmployees: number;
  description?: string;
}

// ============ College: Academic Types ============

export interface Course {
  id: string;
  name: string;
  code: string;
  department: string;
  duration: number;
  credits: number;
  semester: number;
  fee: number;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  course: string;
  semester: number;
  credits: number;
  facultyId?: string;
  facultyName?: string;
}

export interface ClassSection {
  id: string;
  name: string;
  course: string;
  semester: number;
  section: string;
  facultyAdvisor?: string;
  totalStudents: number;
  room?: string;
}

export interface Exam {
  id: string;
  name: string;
  course: string;
  semester: number;
  subject: string;
  date: string;
  time: string;
  duration: number;
  totalMarks: number;
  room?: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
}

export interface Result {
  id: string;
  studentId: string;
  studentName: string;
  examId: string;
  examName: string;
  subject: string;
  marks: number;
  totalMarks: number;
  grade: string;
  gpa: number;
  status: 'pass' | 'fail' | 'distinction';
}

// ============ College: Fee Types ============

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  feeType: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  paidDate?: string;
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  method?: 'cash' | 'card' | 'online' | 'cheque';
  transactionId?: string;
}

export interface Scholarship {
  id: string;
  name: string;
  studentId: string;
  studentName: string;
  amount: number;
  type: 'merit' | 'need-based' | 'sports' | 'minority';
  status: 'approved' | 'pending' | 'rejected';
  appliedDate: string;
}

// ============ College: Library ============

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  publisher: string;
  edition?: string;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string;
}

export interface LibraryTransaction {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'issued' | 'returned' | 'overdue';
  fine?: number;
}

// ============ College: Hostel & Transport ============

export interface HostelRoom {
  id: string;
  hostelName: string;
  roomNumber: string;
  floor: number;
  block: string;
  capacity: number;
  occupied: number;
  type: 'single' | 'double' | 'triple' | 'dormitory';
  fee: number;
  status: 'available' | 'full' | 'maintenance';
}

export interface TransportRoute {
  id: string;
  routeName: string;
  routeNumber: string;
  driver: string;
  driverPhone: string;
  vehicleNumber: string;
  capacity: number;
  occupied: number;
  stops: string[];
  departureTime: string;
  arrivalTime: string;
  fee: number;
}

// ============ HR: Payroll ============

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  month: string;
  basicSalary: number;
  hra: number;
  allowances: number;
  bonus: number;
  deductions: number;
  tax: number;
  netSalary: number;
  status: 'processed' | 'pending' | 'paid';
  payDate?: string;
  bankAccount?: string;
}

// ============ HR: Recruitment ============

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  experience: number;
  status: 'applied' | 'screening' | 'interview' | 'offered' | 'hired' | 'rejected';
  appliedDate: string;
  resumeUrl?: string;
  skills?: string[];
  expectedSalary?: number;
  source?: string;
}

export interface JobPosting {
  id: string;
  title: string;
  department: string;
  position: string;
  type: 'full-time' | 'part-time' | 'contract' | 'intern';
  openings: number;
  postedDate: string;
  closingDate: string;
  status: 'open' | 'closed' | 'on-hold';
  description: string;
  requirements: string[];
  salaryRange: string;
}

// ============ HR: Performance ============

export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  reviewPeriod: string;
  reviewer: string;
  goals: number;
  competencies: number;
  communication: number;
  teamwork: number;
  leadership: number;
  overallRating: number;
  status: 'pending' | 'in-progress' | 'completed';
  comments?: string;
  reviewDate: string;
}

// ============ HR: Shift ============

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakTime: string;
  totalHours: number;
  type: 'morning' | 'afternoon' | 'night' | 'flexible';
  assignedEmployees: number;
  color?: string;
}

// ============ Attendance (shared, all fields) ============

export interface AttendanceRecord {
  id: string;
  studentId?: string;
  employeeId?: string;
  studentName?: string;
  employeeName?: string;
  date: string;
  time?: string;
  checkIn?: string;
  checkOut?: string;
  confidence?: number;
  status?: 'present' | 'absent' | 'late' | 'excused' | 'half-day' | 'wfh';
  method?: 'face_recognition' | 'manual' | 'biometric' | 'mobile';
  courseId?: string;
  markedBy?: string;
  workHours?: number;
  department?: string;
}

export interface DailyStats {
  date: string;
  totalPresent: number;
  totalAbsent: number;
  attendanceRate: number;
}

// ============ Leave (shared, all fields) ============

export interface LeaveRequest {
  id: string;
  applicantId?: string;
  applicantName?: string;
  applicantRole?: UserRole;
  employeeId?: string;
  employeeName?: string;
  leaveType: 'sick' | 'casual' | 'earned' | 'maternity' | 'paternity' | 'unpaid' | 'sabbatical' | 'academic';
  startDate: string;
  endDate: string;
  days?: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  approvedBy?: string;
  approverComment?: string;
}

// ============ Notices & Announcements ============

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: 'academic' | 'event' | 'exam' | 'holiday' | 'general' | 'urgent';
  postedBy: string;
  postedDate: string;
  targetAudience: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'policy' | 'event' | 'holiday' | 'meeting' | 'general' | 'urgent';
  postedBy: string;
  postedDate: string;
  targetAudience: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

// ============ Events & Placements ============

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  type: 'academic' | 'cultural' | 'sports' | 'meeting' | 'holiday';
  organizer: string;
}

export interface Placement {
  id: string;
  companyName: string;
  position: string;
  package: number;
  studentId: string;
  studentName: string;
  department: string;
  date: string;
  type: 'placement' | 'internship';
  status: 'offered' | 'accepted' | 'rejected' | 'interview';
}

// ============ Dashboard Stats (shared, all fields) ============

export interface DashboardStats {
  // College fields
  totalStudents?: number;
  totalFaculty?: number;
  totalDepartments?: number;
  totalCourses?: number;
  todayAttendance?: number;
  attendanceRate?: number;
  faceRecognitionAccuracy?: number;
  newAdmissions?: number;
  upcomingExams?: number;
  feeCollection?: number;
  pendingFees?: number;
  totalBooks?: number;
  activeScholarships?: number;
  // HR fields
  totalEmployees?: number;
  activeEmployees?: number;
  newHires?: number;
  presentToday?: number;
  absentToday?: number;
  onLeaveToday?: number;
  attendancePercentage?: number;
  totalPayroll?: number;
  pendingLeaves?: number;
  openPositions?: number;
  departments?: number;
  avgPerformance?: number;
}

export interface Activity {
  id: string;
  type: 'attendance' | 'admission' | 'fee' | 'exam' | 'event' | 'alert' | 'hire' | 'leave' | 'payroll' | 'review' | 'announcement';
  message: string;
  timestamp: string;
  user: string;
}

export interface ChartData {
  label: string;
  value: number;
  color?: string;
}

// ============ Navigation Types ============

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  category: 'main' | 'academic' | 'ai' | 'management' | 'portal' | 'system' | 'people' | 'hr';
  roles?: UserRole[];
  badge?: string | number;
}