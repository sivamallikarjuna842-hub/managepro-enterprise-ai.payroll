import {
  Employee,
  Student,
  Faculty,
  AttendanceRecord,
  UserRole,
  CollegeRole,
  HRRole,
  SystemType,
  AuthUser,
  DashboardStats,
  Activity,
  Department,
  Designation,
  LeaveRequest,
  PayrollRecord,
  Candidate,
  JobPosting,
  PerformanceReview,
  Shift,
  Announcement,
  Notice,
  Event,
  Exam,
  Course,
  Subject,
  FeeRecord,
  Book,
  HostelRoom,
  TransportRoute,
  Placement,
  ChartData,
} from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

// ============ Token & Session Management ============

let authToken: string | null = localStorage.getItem('auth_token');
let currentUser: AuthUser | null = null;

try {
  const savedUser = localStorage.getItem('auth_user');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
  }
} catch {
  // Ignore parse errors
}

export function getToken(): string | null {
  return authToken;
}

export function getCurrentUser(): AuthUser | null {
  return currentUser;
}

export function isAuthenticated(): boolean {
  return !!authToken;
}

export function isCollegeUser(): boolean {
  return currentUser?.system === 'college';
}

export function isHRUser(): boolean {
  return currentUser?.system === 'hr';
}

export function isSuperAdmin(): boolean {
  return currentUser?.role === 'super_admin';
}

export function isHRManager(): boolean {
  return currentUser?.role === 'hr_manager';
}

export function isEmployee(): boolean {
  return currentUser?.role === 'employee';
}

export function isFaculty(): boolean {
  return currentUser?.role === 'faculty';
}

export function isStudent(): boolean {
  return currentUser?.role === 'student';
}

export function hasRole(...roles: UserRole[]): boolean {
  return currentUser ? roles.includes(currentUser.role) : false;
}

// ============ Demo Credentials (per system) ============

export interface DemoCredential {
  role: UserRole;
  system: SystemType;
  username: string;
  password: string;
  name: string;
  email: string;
}

export const COLLEGE_CREDENTIALS: DemoCredential[] = [
  { role: 'admin', system: 'college', username: 'admin', password: 'admin123', name: 'Dr. Ramesh Kumar', email: 'admin@college.edu' },
  { role: 'faculty', system: 'college', username: 'faculty', password: 'fac123', name: 'Prof. Anita Desai', email: 'anita.desai@college.edu' },
  { role: 'student', system: 'college', username: 'student', password: 'stu123', name: 'Arjun Reddy', email: 'arjun.reddy@college.edu' },
];

export const HR_CREDENTIALS: DemoCredential[] = [
  { role: 'super_admin', system: 'hr', username: 'superadmin', password: 'admin123', name: 'System Administrator', email: 'admin@company.com' },
  { role: 'hr_manager', system: 'hr', username: 'hrmanager', password: 'hr123', name: 'Priya Sharma', email: 'priya.sharma@company.com' },
  { role: 'employee', system: 'hr', username: 'employee', password: 'emp123', name: 'Rahul Verma', email: 'rahul.verma@company.com' },
];

export const DEMO_CREDENTIALS: DemoCredential[] = [...COLLEGE_CREDENTIALS, ...HR_CREDENTIALS];

export function getCredentialsForSystem(system: SystemType): DemoCredential[] {
  return system === 'college' ? COLLEGE_CREDENTIALS : HR_CREDENTIALS;
}

// ============ Role Labels & Colors ============

export const ROLE_LABELS: Record<UserRole, string> = {
  // College roles
  super_admin: 'Super Admin',
  admin: 'College Admin',
  faculty: 'Faculty',
  student: 'Student',
  parent: 'Parent',
  librarian: 'Librarian',
  accountant: 'Accountant',
  hostel_warden: 'Hostel Warden',
  transport_manager: 'Transport Manager',
  // HR roles
  hr_manager: 'HR Manager',
  employee: 'Employee',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  // College roles
  super_admin: 'from-purple-500 to-indigo-600',
  admin: 'from-indigo-500 to-blue-600',
  faculty: 'from-emerald-500 to-teal-600',
  student: 'from-cyan-500 to-blue-500',
  parent: 'from-slate-500 to-slate-600',
  librarian: 'from-amber-500 to-orange-500',
  accountant: 'from-green-500 to-emerald-500',
  hostel_warden: 'from-rose-500 to-pink-500',
  transport_manager: 'from-orange-500 to-red-500',
  // HR roles
  hr_manager: 'from-blue-500 to-cyan-600',
  employee: 'from-teal-500 to-green-600',
};

export const ROLE_ICONS: Record<UserRole, string> = {
  // College
  super_admin: '👑',
  admin: '🎓',
  faculty: '👨‍🏫',
  student: '🧑‍🎓',
  parent: '👪',
  librarian: '📚',
  accountant: '💰',
  hostel_warden: '🏠',
  transport_manager: '🚌',
  // HR
  hr_manager: '🛡️',
  employee: '👤',
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  // College
  super_admin: 'Full system access & configuration',
  admin: 'Manage college operations & academics',
  faculty: 'Manage classes, attendance & grades',
  student: 'View academics, attendance & fees',
  parent: 'View ward attendance & academic progress',
  librarian: 'Manage library books & transactions',
  accountant: 'Manage fees, payments & finances',
  hostel_warden: 'Manage hostel rooms & allocations',
  transport_manager: 'Manage routes & transport schedules',
  // HR
  hr_manager: 'Manage employees, HR & payroll',
  employee: 'View profile, attendance & leaves',
};

// ============ Auth API ============

export async function login(username: string, password: string, system?: SystemType) {
  // Try server first
  try {
    const result = await request<{ id: string; username: string; email: string; role: string; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (result.success && result.data) {
      const role = result.data.role as UserRole;
      const userSystem = system || (isCollegeRole(role) ? 'college' : 'hr');
      authToken = result.data.token;
      currentUser = {
        id: result.data.id,
        username: result.data.username,
        email: result.data.email,
        role,
        name: result.data.username,
        system: userSystem,
        token: result.data.token,
      };
      localStorage.setItem('auth_token', result.data.token);
      localStorage.setItem('auth_user', JSON.stringify(currentUser));
      return result;
    }
  } catch {
    // Fall through to demo login
  }

  // Demo login fallback — search within system credentials if system specified
  const searchPool = system ? getCredentialsForSystem(system) : DEMO_CREDENTIALS;
  const demoUser = searchPool.find(
    (u) => (u.username === username || u.email === username) && u.password === password
  );

  if (demoUser) {
    const token = `demo_token_${Date.now()}`;
    authToken = token;
    currentUser = {
      id: `demo_${demoUser.role}`,
      username: demoUser.username,
      email: demoUser.email,
      role: demoUser.role,
      name: demoUser.name,
      system: demoUser.system,
      token,
    };
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(currentUser));
    return { success: true, data: currentUser };
  }

  return { success: false, error: 'Invalid credentials. Try demo accounts listed below.' };
}

function isCollegeRole(role: UserRole): boolean {
  const collegeRoles: UserRole[] = ['admin', 'faculty', 'student', 'parent', 'librarian', 'accountant', 'hostel_warden', 'transport_manager'];
  return collegeRoles.includes(role);
}

export async function loginAsRole(role: UserRole, system?: SystemType) {
  const demoUser = DEMO_CREDENTIALS.find((u) => u.role === role && (!system || u.system === system));
  if (demoUser) {
    return login(demoUser.username, demoUser.password, demoUser.system);
  }
  return { success: false, error: 'Invalid role' };
}

export async function register(username: string, email: string, password: string, role?: string) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password, role }),
  });
}

export function logout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
}

// ============ Generic Request ============

async function request<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string; message?: string }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const result = await response.json();

    if (!response.ok && !result.success) {
      return { success: false, error: result.error || `HTTP ${response.status}` };
    }

    return result;
  } catch (error: any) {
    return { success: false, error: error.message || 'Network error' };
  }
}

// ============ Employees API ============

export async function getEmployees() {
  return request<Employee[]>('/employees');
}

export async function addEmployee(employee: { name: string; email: string; employeeId: string; faceData?: string; photo?: string }) {
  return request<Employee>('/employees', {
    method: 'POST',
    body: JSON.stringify(employee),
  });
}

export async function updateEmployee(id: string, employee: Partial<Employee>) {
  return request<Employee>(`/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(employee),
  });
}

export async function deleteEmployee(id: string) {
  return request(`/employees/${id}`, {
    method: 'DELETE',
  });
}

// ============ Attendance API ============

export async function getAttendance(params?: { date?: string; employeeId?: string; limit?: number }) {
  const query = new URLSearchParams();
  if (params?.date) query.set('date', params.date);
  if (params?.employeeId) query.set('employeeId', params.employeeId);
  if (params?.limit) query.set('limit', String(params.limit));

  const queryStr = query.toString();
  return request<AttendanceRecord[]>(`/attendance${queryStr ? `?${queryStr}` : ''}`);
}

export async function getTodayAttendance() {
  return request<AttendanceRecord[]>('/attendance/today');
}

export async function recordAttendance(employeeId: string, employeeName: string, confidence?: number) {
  return request<AttendanceRecord>('/attendance', {
    method: 'POST',
    body: JSON.stringify({ employeeId, employeeName, confidence }),
  });
}

// ============ Health Check ============

export async function healthCheck() {
  return request<{ status: string; timestamp: string; uptime: number; version: string }>('/health');
}

// ============ Demo Data for HR Management System ============

export function getDemoEmployees(): Employee[] {
  return [
    { id: 'e1', name: 'Rahul Verma', email: 'rahul.verma@company.com', employeeId: 'EMP-001', department: 'Engineering', designation: 'Senior Software Engineer', employmentType: 'full-time', phone: '+91 98765 43210', status: 'active', joinDate: '2021-03-15', salary: 1200000, faceRegistered: true, manager: 'Arjun Mehta', bloodGroup: 'B+', shift: 'Morning', location: 'Bangalore', gender: 'male' },
    { id: 'e2', name: 'Priya Sharma', email: 'priya.sharma@company.com', employeeId: 'EMP-002', department: 'Human Resources', designation: 'HR Manager', employmentType: 'full-time', phone: '+91 98765 43211', status: 'active', joinDate: '2020-06-01', salary: 1500000, faceRegistered: true, manager: 'CEO', bloodGroup: 'O+', shift: 'Morning', location: 'Bangalore', gender: 'female' },
    { id: 'e3', name: 'Arjun Mehta', email: 'arjun.mehta@company.com', employeeId: 'EMP-003', department: 'Engineering', designation: 'Engineering Manager', employmentType: 'full-time', phone: '+91 98765 43212', status: 'active', joinDate: '2019-01-10', salary: 2500000, faceRegistered: true, manager: 'CTO', bloodGroup: 'A+', shift: 'Morning', location: 'Bangalore', gender: 'male' },
    { id: 'e4', name: 'Sneha Reddy', email: 'sneha.reddy@company.com', employeeId: 'EMP-004', department: 'Design', designation: 'UI/UX Designer', employmentType: 'full-time', phone: '+91 98765 43213', status: 'active', joinDate: '2022-07-20', salary: 800000, faceRegistered: true, manager: 'Design Head', bloodGroup: 'AB+', shift: 'Morning', location: 'Bangalore', gender: 'female' },
    { id: 'e5', name: 'Karthik Nair', email: 'karthik.nair@company.com', employeeId: 'EMP-005', department: 'Sales', designation: 'Sales Executive', employmentType: 'full-time', phone: '+91 98765 43214', status: 'on-leave', joinDate: '2021-11-05', salary: 700000, faceRegistered: false, manager: 'Sales Head', bloodGroup: 'B-', shift: 'Morning', location: 'Mumbai', gender: 'male' },
    { id: 'e6', name: 'Ananya Iyer', email: 'ananya.iyer@company.com', employeeId: 'EMP-006', department: 'Engineering', designation: 'Tech Lead', employmentType: 'full-time', phone: '+91 98765 43215', status: 'active', joinDate: '2020-09-18', salary: 1800000, faceRegistered: true, manager: 'Arjun Mehta', bloodGroup: 'O-', shift: 'Morning', location: 'Bangalore', gender: 'female' },
    { id: 'e7', name: 'Rohan Mehta', email: 'rohan.mehta@company.com', employeeId: 'EMP-007', department: 'Marketing', designation: 'Marketing Specialist', employmentType: 'full-time', phone: '+91 98765 43216', status: 'active', joinDate: '2023-04-25', salary: 600000, faceRegistered: false, manager: 'Marketing Head', bloodGroup: 'A-', shift: 'Morning', location: 'Delhi', gender: 'male' },
    { id: 'e8', name: 'Divya Krishnan', email: 'divya.krishnan@company.com', employeeId: 'EMP-008', department: 'Finance', designation: 'Financial Analyst', employmentType: 'full-time', phone: '+91 98765 43217', status: 'active', joinDate: '2022-06-12', salary: 900000, faceRegistered: true, manager: 'Finance Head', bloodGroup: 'B+', shift: 'Morning', location: 'Bangalore', gender: 'female' },
    { id: 'e9', name: 'Vikram Singh', email: 'vikram.singh@company.com', employeeId: 'EMP-009', department: 'Operations', designation: 'Operations Manager', employmentType: 'full-time', phone: '+91 98765 43218', status: 'active', joinDate: '2018-08-01', salary: 1600000, faceRegistered: true, manager: 'COO', bloodGroup: 'A+', shift: 'Morning', location: 'Mumbai', gender: 'male' },
    { id: 'e10', name: 'Kavya Patel', email: 'kavya.patel@company.com', employeeId: 'EMP-010', department: 'Engineering', designation: 'Junior Developer', employmentType: 'intern', phone: '+91 98765 43219', status: 'active', joinDate: '2024-01-15', salary: 400000, faceRegistered: false, manager: 'Ananya Iyer', bloodGroup: 'O+', shift: 'Morning', location: 'Bangalore', gender: 'female' },
  ];
}

export function getDemoDepartments(): Department[] {
  return [
    { id: 'd1', name: 'Engineering', code: 'ENG', head: 'Arjun Mehta', totalEmployees: 4, established: '2018', description: 'Product engineering and development', budget: 50000000, location: 'Bangalore' },
    { id: 'd2', name: 'Human Resources', code: 'HR', head: 'Priya Sharma', totalEmployees: 2, established: '2018', description: 'People management and HR operations', budget: 10000000, location: 'Bangalore' },
    { id: 'd3', name: 'Sales', code: 'SAL', head: 'Sales Head', totalEmployees: 1, established: '2019', description: 'Revenue generation and client relations', budget: 20000000, location: 'Mumbai' },
    { id: 'd4', name: 'Marketing', code: 'MKT', head: 'Marketing Head', totalEmployees: 1, established: '2020', description: 'Brand and marketing strategy', budget: 15000000, location: 'Delhi' },
    { id: 'd5', name: 'Finance', code: 'FIN', head: 'Finance Head', totalEmployees: 1, established: '2018', description: 'Financial planning and accounting', budget: 8000000, location: 'Bangalore' },
    { id: 'd6', name: 'Operations', code: 'OPS', head: 'Vikram Singh', totalEmployees: 1, established: '2018', description: 'Day-to-day business operations', budget: 12000000, location: 'Mumbai' },
    { id: 'd7', name: 'Design', code: 'DSN', head: 'Design Head', totalEmployees: 1, established: '2020', description: 'Product design and user experience', budget: 6000000, location: 'Bangalore' },
  ];
}

export function getDemoDesignations(): Designation[] {
  return [
    { id: 'des1', title: 'Engineering Manager', code: 'EM', department: 'Engineering', level: 'L5', minSalary: 2000000, maxSalary: 3500000, totalEmployees: 1, description: 'Manages engineering teams' },
    { id: 'des2', title: 'Tech Lead', code: 'TL', department: 'Engineering', level: 'L4', minSalary: 1500000, maxSalary: 2500000, totalEmployees: 1, description: 'Technical leadership' },
    { id: 'des3', title: 'Senior Software Engineer', code: 'SSE', department: 'Engineering', level: 'L3', minSalary: 1000000, maxSalary: 1800000, totalEmployees: 1, description: 'Senior development role' },
    { id: 'des4', title: 'Junior Developer', code: 'JD', department: 'Engineering', level: 'L1', minSalary: 400000, maxSalary: 700000, totalEmployees: 1, description: 'Entry-level development' },
    { id: 'des5', title: 'HR Manager', code: 'HRM', department: 'Human Resources', level: 'L4', minSalary: 1200000, maxSalary: 2000000, totalEmployees: 1, description: 'HR department head' },
    { id: 'des6', title: 'UI/UX Designer', code: 'UID', department: 'Design', level: 'L2', minSalary: 600000, maxSalary: 1200000, totalEmployees: 1, description: 'Product design' },
    { id: 'des7', title: 'Sales Executive', code: 'SE', department: 'Sales', level: 'L2', minSalary: 500000, maxSalary: 1000000, totalEmployees: 1, description: 'Sales and client acquisition' },
    { id: 'des8', title: 'Financial Analyst', code: 'FA', department: 'Finance', level: 'L3', minSalary: 800000, maxSalary: 1500000, totalEmployees: 1, description: 'Financial analysis' },
  ];
}

export function getDemoLeaveRequests(): LeaveRequest[] {
  return [
    { id: 'l1', applicantName: 'Karthik Nair', applicantRole: 'employee', employeeId: 'e5', employeeName: 'Karthik Nair', leaveType: 'sick', startDate: '2026-07-28', endDate: '2026-08-02', days: 5, reason: 'Medical treatment - fever and recovery', status: 'approved', appliedDate: '2026-07-27', approvedBy: 'Priya Sharma', approverComment: 'Get well soon' },
    { id: 'l2', applicantName: 'Rohan Mehta', applicantRole: 'employee', employeeId: 'e7', employeeName: 'Rohan Mehta', leaveType: 'casual', startDate: '2026-08-10', endDate: '2026-08-12', days: 3, reason: 'Family function', status: 'pending', appliedDate: '2026-07-30' },
    { id: 'l3', applicantName: 'Sneha Reddy', applicantRole: 'employee', employeeId: 'e4', employeeName: 'Sneha Reddy', leaveType: 'earned', startDate: '2026-08-15', endDate: '2026-08-20', days: 6, reason: 'Vacation trip', status: 'pending', appliedDate: '2026-07-31' },
    { id: 'l4', applicantName: 'Kavya Patel', applicantRole: 'employee', employeeId: 'e10', employeeName: 'Kavya Patel', leaveType: 'casual', startDate: '2026-08-05', endDate: '2026-08-06', days: 2, reason: 'Personal work', status: 'approved', appliedDate: '2026-07-28', approvedBy: 'Ananya Iyer' },
  ];
}

export function getDemoPayroll(): PayrollRecord[] {
  return [
    { id: 'p1', employeeId: 'e1', employeeName: 'Rahul Verma', department: 'Engineering', designation: 'Senior Software Engineer', month: 'July 2026', basicSalary: 600000, hra: 240000, allowances: 120000, bonus: 50000, deductions: 30000, tax: 120000, netSalary: 860000, status: 'paid', payDate: '2026-07-31' },
    { id: 'p2', employeeId: 'e2', employeeName: 'Priya Sharma', department: 'Human Resources', designation: 'HR Manager', month: 'July 2026', basicSalary: 750000, hra: 300000, allowances: 150000, bonus: 75000, deductions: 35000, tax: 150000, netSalary: 1090000, status: 'paid', payDate: '2026-07-31' },
    { id: 'p3', employeeId: 'e3', employeeName: 'Arjun Mehta', department: 'Engineering', designation: 'Engineering Manager', month: 'July 2026', basicSalary: 1250000, hra: 500000, allowances: 250000, bonus: 100000, deductions: 50000, tax: 250000, netSalary: 1800000, status: 'paid', payDate: '2026-07-31' },
    { id: 'p4', employeeId: 'e4', employeeName: 'Sneha Reddy', department: 'Design', designation: 'UI/UX Designer', month: 'July 2026', basicSalary: 400000, hra: 160000, allowances: 80000, bonus: 20000, deductions: 15000, tax: 60000, netSalary: 585000, status: 'pending' },
    { id: 'p5', employeeId: 'e5', employeeName: 'Karthik Nair', department: 'Sales', designation: 'Sales Executive', month: 'July 2026', basicSalary: 350000, hra: 140000, allowances: 70000, bonus: 0, deductions: 10000, tax: 45000, netSalary: 505000, status: 'pending' },
  ];
}

export function getDemoCandidates(): Candidate[] {
  return [
    { id: 'c1', name: 'Amit Kumar', email: 'amit.kumar@email.com', phone: '+91 90000 11111', position: 'Backend Developer', department: 'Engineering', experience: 3, status: 'interview', appliedDate: '2026-07-25', skills: ['Node.js', 'Python', 'AWS'], expectedSalary: 1200000, source: 'LinkedIn' },
    { id: 'c2', name: 'Pooja Gupta', email: 'pooja.gupta@email.com', phone: '+91 90000 22222', position: 'Product Designer', department: 'Design', experience: 4, status: 'screening', appliedDate: '2026-07-28', skills: ['Figma', 'Sketch', 'Prototyping'], expectedSalary: 900000, source: 'Naukri' },
    { id: 'c3', name: 'Suresh Raina', email: 'suresh.raina@email.com', phone: '+91 90000 33333', position: 'DevOps Engineer', department: 'Engineering', experience: 5, status: 'offered', appliedDate: '2026-07-20', skills: ['Docker', 'Kubernetes', 'CI/CD'], expectedSalary: 1500000, source: 'Referral' },
    { id: 'c4', name: 'Nisha Agarwal', email: 'nisha.agarwal@email.com', phone: '+91 90000 44444', position: 'HR Executive', department: 'Human Resources', experience: 2, status: 'applied', appliedDate: '2026-07-30', skills: ['Recruitment', 'Onboarding', 'Employee Relations'], expectedSalary: 600000, source: 'Indeed' },
    { id: 'c5', name: 'Manish Tiwari', email: 'manish.tiwari@email.com', phone: '+91 90000 55555', position: 'Sales Manager', department: 'Sales', experience: 6, status: 'hired', appliedDate: '2026-07-15', skills: ['B2B Sales', 'CRM', 'Team Management'], expectedSalary: 1800000, source: 'LinkedIn' },
  ];
}

export function getDemoJobPostings(): JobPosting[] {
  return [
    { id: 'j1', title: 'Senior Backend Developer', department: 'Engineering', position: 'Backend Developer', type: 'full-time', openings: 2, postedDate: '2026-07-20', closingDate: '2026-08-20', status: 'open', description: 'Looking for experienced backend developers with Node.js and cloud experience', requirements: ['5+ years experience', 'Node.js', 'AWS', 'MongoDB'], salaryRange: '15-25 LPA' },
    { id: 'j2', title: 'UI/UX Designer', department: 'Design', position: 'Product Designer', type: 'full-time', openings: 1, postedDate: '2026-07-25', closingDate: '2026-08-25', status: 'open', description: 'Design intuitive user interfaces for our products', requirements: ['3+ years experience', 'Figma', 'Prototyping', 'User Research'], salaryRange: '8-15 LPA' },
    { id: 'j3', title: 'DevOps Engineer', department: 'Engineering', position: 'DevOps Engineer', type: 'full-time', openings: 1, postedDate: '2026-07-15', closingDate: '2026-08-15', status: 'open', description: 'Manage CI/CD pipelines and cloud infrastructure', requirements: ['4+ years experience', 'Docker', 'Kubernetes', 'AWS'], salaryRange: '12-20 LPA' },
  ];
}

export function getDemoPerformanceReviews(): PerformanceReview[] {
  return [
    { id: 'pr1', employeeId: 'e1', employeeName: 'Rahul Verma', reviewPeriod: 'Q2 2026', reviewer: 'Arjun Mehta', goals: 4, competencies: 4, communication: 5, teamwork: 4, leadership: 3, overallRating: 4, status: 'completed', comments: 'Excellent technical skills, great team player', reviewDate: '2026-07-15' },
    { id: 'pr2', employeeId: 'e2', employeeName: 'Priya Sharma', reviewPeriod: 'Q2 2026', reviewer: 'CEO', goals: 5, competencies: 5, communication: 5, teamwork: 5, leadership: 5, overallRating: 5, status: 'completed', comments: 'Outstanding HR leadership', reviewDate: '2026-07-10' },
    { id: 'pr3', employeeId: 'e4', employeeName: 'Sneha Reddy', reviewPeriod: 'Q2 2026', reviewer: 'Design Head', goals: 3, competencies: 4, communication: 4, teamwork: 4, leadership: 2, overallRating: 3, status: 'in-progress', reviewDate: '2026-07-20' },
    { id: 'pr4', employeeId: 'e7', employeeName: 'Rohan Mehta', reviewPeriod: 'Q2 2026', reviewer: 'Marketing Head', goals: 3, competencies: 3, communication: 4, teamwork: 3, leadership: 2, overallRating: 3, status: 'pending', reviewDate: '2026-08-01' },
  ];
}

export function getDemoShifts(): Shift[] {
  return [
    { id: 's1', name: 'Morning Shift', startTime: '09:00 AM', endTime: '06:00 PM', breakTime: '1 hour lunch', totalHours: 8, type: 'morning', assignedEmployees: 8, color: 'from-blue-500 to-cyan-500' },
    { id: 's2', name: 'Evening Shift', startTime: '02:00 PM', endTime: '11:00 PM', breakTime: '1 hour lunch', totalHours: 8, type: 'afternoon', assignedEmployees: 1, color: 'from-amber-500 to-orange-500' },
    { id: 's3', name: 'Night Shift', startTime: '10:00 PM', endTime: '07:00 AM', breakTime: '1 hour lunch', totalHours: 8, type: 'night', assignedEmployees: 1, color: 'from-violet-500 to-purple-500' },
    { id: 's4', name: 'Flexible Shift', startTime: 'Flexible', endTime: 'Flexible', breakTime: '1 hour lunch', totalHours: 8, type: 'flexible', assignedEmployees: 0, color: 'from-emerald-500 to-teal-500' },
  ];
}

export function getDemoAnnouncements(): Announcement[] {
  return [
    { id: 'a1', title: 'New Leave Policy Effective August 2026', content: 'Updated leave policy with enhanced work-from-home options and flexible hours. Please review the new policy document.', category: 'policy', postedBy: 'HR Department', postedDate: '2026-07-30', targetAudience: ['all'], priority: 'high' },
    { id: 'a2', title: 'Company Annual Day - August 15', content: 'Join us for our annual company celebration on August 15th. Food, games, and entertainment for all employees and families.', category: 'event', postedBy: 'HR Department', postedDate: '2026-07-28', targetAudience: ['all'], priority: 'medium' },
    { id: 'a3', title: 'Independence Day Holiday', content: 'August 15th is a national holiday. Office will remain closed. Enjoy the long weekend!', category: 'holiday', postedBy: 'Administration', postedDate: '2026-07-25', targetAudience: ['all'], priority: 'medium' },
    { id: 'a4', title: 'Quarterly Performance Reviews', content: 'Q2 performance reviews are scheduled for the first week of August. Please complete your self-assessment by August 3rd.', category: 'meeting', postedBy: 'HR Department', postedDate: '2026-07-27', targetAudience: ['all'], priority: 'urgent' },
  ];
}

export function getDemoDashboardStats(system?: SystemType): DashboardStats {
  if (system === 'college') {
    return {
      totalStudents: 1250,
      totalFaculty: 85,
      totalDepartments: 8,
      totalCourses: 42,
      todayAttendance: 1087,
      attendanceRate: 86.9,
      faceRecognitionAccuracy: 98.7,
      newAdmissions: 45,
      upcomingExams: 12,
      feeCollection: 24500000,
      pendingFees: 2400000,
      totalBooks: 15000,
      activeScholarships: 28,
    };
  }
  return {
    totalEmployees: 10,
    activeEmployees: 8,
    newHires: 2,
    presentToday: 7,
    absentToday: 2,
    onLeaveToday: 1,
    attendancePercentage: 87.5,
    totalPayroll: 8500000,
    pendingLeaves: 2,
    openPositions: 4,
    departments: 7,
    avgPerformance: 4.1,
  };
}

export function getDemoActivities(system?: SystemType): Activity[] {
  if (system === 'college') {
    return [
      { id: 'act1', type: 'attendance', message: 'Face recognition attendance marked for CSE Sem 3 — 92% present', timestamp: '5 min ago', user: 'AI System' },
      { id: 'act2', type: 'admission', message: 'New admission: Sneha Patel enrolled in B.Tech CSE, Sem 1', timestamp: '1 hour ago', user: 'Admin Office' },
      { id: 'act3', type: 'fee', message: 'Fee payment received: ₹45,000 from Arjun Reddy (CSE Sem 5)', timestamp: '2 hours ago', user: 'Accounts' },
      { id: 'act4', type: 'exam', message: 'Mid-semester exam schedule published for Sem 3 & 5', timestamp: '3 hours ago', user: 'Exam Cell' },
      { id: 'act5', type: 'event', message: 'Tech Fest 2026 dates finalized — August 20-22', timestamp: '5 hours ago', user: 'Student Council' },
      { id: 'act6', type: 'alert', message: 'Low attendance alert: 4 students below 65% in ECE Sem 5', timestamp: '1 day ago', user: 'AI System' },
    ];
  }
  return [
    { id: 'act1', type: 'attendance', message: 'Face Recognition Attendance marked for 7 employees', timestamp: '5 minutes ago', user: 'AI System' },
    { id: 'act2', type: 'hire', message: 'New employee onboarded: Kavya Patel joined Engineering', timestamp: '1 hour ago', user: 'Priya Sharma' },
    { id: 'act3', type: 'leave', message: 'Leave request from Rohan Mehta pending approval', timestamp: '2 hours ago', user: 'Rohan Mehta' },
    { id: 'act4', type: 'payroll', message: 'July 2026 payroll processed for 3 employees', timestamp: '3 hours ago', user: 'Finance Team' },
    { id: 'act5', type: 'review', message: 'Performance review completed for Rahul Verma', timestamp: '5 hours ago', user: 'Arjun Mehta' },
    { id: 'act6', type: 'announcement', message: 'New leave policy announced for August 2026', timestamp: '1 day ago', user: 'HR Department' },
  ];
}

export function getAttendanceChartData(): ChartData[] {
  return [
    { label: 'Mon', value: 90, color: '#3b82f6' },
    { label: 'Tue', value: 95, color: '#6366f1' },
    { label: 'Wed', value: 88, color: '#8b5cf6' },
    { label: 'Thu', value: 92, color: '#a855f7' },
    { label: 'Fri', value: 85, color: '#d946ef' },
    { label: 'Sat', value: 70, color: '#ec4899' },
  ];
}

export function getDepartmentChartData(): ChartData[] {
  return [
    { label: 'Engineering', value: 4, color: '#3b82f6' },
    { label: 'HR', value: 2, color: '#6366f1' },
    { label: 'Sales', value: 1, color: '#8b5cf6' },
    { label: 'Marketing', value: 1, color: '#a855f7' },
    { label: 'Finance', value: 1, color: '#d946ef' },
    { label: 'Others', value: 1, color: '#ec4899' },
  ];
}

export function getPayrollChartData(): ChartData[] {
  return [
    { label: 'Processed', value: 60, color: '#10b981' },
    { label: 'Pending', value: 40, color: '#ef4444' },
  ];
}

export function getFeeCollectionChartData(): ChartData[] {
  return [
    { label: 'Tuition', value: 45, color: '#3b82f6' },
    { label: 'Hostel', value: 20, color: '#10b981' },
    { label: 'Transport', value: 10, color: '#f59e0b' },
    { label: 'Exam', value: 8, color: '#8b5cf6' },
    { label: 'Pending', value: 17, color: '#ef4444' },
  ];
}

// ============ Notices, Events, Exams (College) ============

export function getDemoNotices(): Notice[] {
  return [
    { id: 'n1', title: 'Mid-Semester Exam Schedule Released', content: 'The mid-semester examination schedule for all departments has been published. Students are advised to check the exam portal.', category: 'exam', postedBy: 'Exam Cell', postedDate: '2026-07-30', targetAudience: ['students', 'faculty'], priority: 'high' },
    { id: 'n2', title: 'Independence Day Celebration', content: 'College will host Independence Day celebrations on August 15. All students and faculty are requested to attend.', category: 'event', postedBy: 'Principal Office', postedDate: '2026-07-28', targetAudience: ['all'], priority: 'medium' },
    { id: 'n3', title: 'Library Timings Extended', content: 'Central library will remain open until 10 PM during exam preparation period (Aug 1-20).', category: 'general', postedBy: 'Librarian', postedDate: '2026-07-27', targetAudience: ['students'], priority: 'low' },
    { id: 'n4', title: 'Fee Payment Deadline Alert', content: 'Last date for semester fee payment is August 10, 2026. Late fee will be charged after the deadline.', category: 'urgent', postedBy: 'Accounts Section', postedDate: '2026-07-31', targetAudience: ['students', 'parents'], priority: 'urgent' },
  ];
}

export function getDemoEvents(): Event[] {
  return [
    { id: 'ev1', title: 'Tech Fest 2026', description: 'Annual technical festival with coding competitions, hackathons, and project exhibitions', date: '2026-08-20', time: '09:00 AM', venue: 'Main Auditorium', type: 'academic', organizer: 'CS Department' },
    { id: 'ev2', title: 'Cultural Night', description: 'Annual cultural event with music, dance, and drama performances', date: '2026-08-25', time: '06:00 PM', venue: 'Open Air Theatre', type: 'cultural', organizer: 'Student Council' },
    { id: 'ev3', title: 'Sports Meet', description: 'Inter-department sports competition — cricket, football, basketball, athletics', date: '2026-09-05', time: '08:00 AM', venue: 'Sports Ground', type: 'sports', organizer: 'Physical Education Dept' },
    { id: 'ev4', title: 'Faculty Board Meeting', description: 'Quarterly review of academic progress and curriculum updates', date: '2026-08-08', time: '02:00 PM', venue: 'Conference Hall', type: 'meeting', organizer: 'Academic Dean' },
  ];
}

export function getDemoExams(): Exam[] {
  return [
    { id: 'ex1', name: 'Data Structures Mid-Sem', course: 'B.Tech CSE', semester: 3, subject: 'Data Structures & Algorithms', date: '2026-08-05', time: '10:00 AM', duration: 3, totalMarks: 50, room: 'Hall A', status: 'scheduled' },
    { id: 'ex2', name: 'DBMS End-Sem', course: 'B.Tech CSE', semester: 5, subject: 'Database Management Systems', date: '2026-08-08', time: '02:00 PM', duration: 3, totalMarks: 100, room: 'Hall B', status: 'scheduled' },
    { id: 'ex3', name: 'Engineering Mathematics', course: 'B.Tech ECE', semester: 1, subject: 'Calculus & Linear Algebra', date: '2026-08-03', time: '10:00 AM', duration: 3, totalMarks: 50, room: 'Hall C', status: 'scheduled' },
    { id: 'ex4', name: 'Computer Networks', course: 'B.Tech CSE', semester: 5, subject: 'Computer Networks', date: '2026-08-10', time: '10:00 AM', duration: 3, totalMarks: 100, room: 'Hall A', status: 'scheduled' },
  ];
}

// ============ Demo Students & Faculty (College) ============

export function getDemoStudents(): Student[] {
  return [
    { id: 's1', name: 'Arjun Reddy', email: 'arjun.reddy@college.edu', enrollmentNumber: 'ENR2024001', rollNumber: 'CSE001', department: 'Computer Science', course: 'B.Tech CSE', semester: 5, section: 'A', phone: '+91 98765 11111', parentName: 'Ramesh Reddy', parentPhone: '+91 98765 00001', bloodGroup: 'B+', dateOfBirth: '2004-03-15', gender: 'male', status: 'active', faceRegistered: true, admissionDate: '2022-07-01', cgpa: 8.5, feeStatus: 'paid', hostelAllocated: true, transportRoute: 'Route 5' },
    { id: 's2', name: 'Sneha Patel', email: 'sneha.patel@college.edu', enrollmentNumber: 'ENR2024002', rollNumber: 'CSE002', department: 'Computer Science', course: 'B.Tech CSE', semester: 3, section: 'B', phone: '+91 98765 11112', parentName: 'Mahesh Patel', parentPhone: '+91 98765 00002', bloodGroup: 'A+', dateOfBirth: '2005-06-20', gender: 'female', status: 'active', faceRegistered: true, admissionDate: '2023-07-01', cgpa: 9.1, feeStatus: 'paid', hostelAllocated: false, transportRoute: 'Route 2' },
    { id: 's3', name: 'Rohan Kumar', email: 'rohan.kumar@college.edu', enrollmentNumber: 'ENR2024003', rollNumber: 'ECE001', department: 'Electronics', course: 'B.Tech ECE', semester: 5, section: 'A', phone: '+91 98765 11113', parentName: 'Suresh Kumar', parentPhone: '+91 98765 00003', bloodGroup: 'O+', dateOfBirth: '2004-01-10', gender: 'male', status: 'active', faceRegistered: true, admissionDate: '2022-07-01', cgpa: 7.8, feeStatus: 'partial', hostelAllocated: true, transportRoute: 'Route 1' },
    { id: 's4', name: 'Priya Sharma', email: 'priya.sharma@college.edu', enrollmentNumber: 'ENR2024004', rollNumber: 'ME001', department: 'Mechanical', course: 'B.Tech ME', semester: 7, section: 'A', phone: '+91 98765 11114', parentName: 'Rajesh Sharma', parentPhone: '+91 98765 00004', bloodGroup: 'AB+', dateOfBirth: '2003-09-05', gender: 'female', status: 'active', faceRegistered: false, admissionDate: '2021-07-01', cgpa: 8.9, feeStatus: 'paid', hostelAllocated: true },
    { id: 's5', name: 'Vikram Singh', email: 'vikram.singh@college.edu', enrollmentNumber: 'ENR2024005', rollNumber: 'CSE003', department: 'Computer Science', course: 'B.Tech CSE', semester: 1, section: 'A', phone: '+91 98765 11115', parentName: 'Harpreet Singh', parentPhone: '+91 98765 00005', bloodGroup: 'B-', dateOfBirth: '2006-11-22', gender: 'male', status: 'active', faceRegistered: false, admissionDate: '2024-07-01', cgpa: 0, feeStatus: 'pending', hostelAllocated: false, transportRoute: 'Route 3' },
    { id: 's6', name: 'Ananya Iyer', email: 'ananya.iyer@college.edu', enrollmentNumber: 'ENR2023006', rollNumber: 'CSE004', department: 'Computer Science', course: 'B.Tech CSE', semester: 5, section: 'A', phone: '+91 98765 11116', parentName: 'Krishnan Iyer', parentPhone: '+91 98765 00006', bloodGroup: 'A-', dateOfBirth: '2004-04-18', gender: 'female', status: 'active', faceRegistered: true, admissionDate: '2022-07-01', cgpa: 9.4, feeStatus: 'paid', hostelAllocated: true, transportRoute: 'Route 4' },
    { id: 's7', name: 'Karthik Nair', email: 'karthik.nair@college.edu', enrollmentNumber: 'ENR2023007', rollNumber: 'ECE002', department: 'Electronics', course: 'B.Tech ECE', semester: 3, section: 'A', phone: '+91 98765 11117', parentName: 'Sunil Nair', parentPhone: '+91 98765 00007', bloodGroup: 'O-', dateOfBirth: '2005-02-14', gender: 'male', status: 'inactive', faceRegistered: false, admissionDate: '2023-07-01', cgpa: 6.2, feeStatus: 'pending' },
    { id: 's8', name: 'Divya Krishnan', email: 'divya.krishnan@college.edu', enrollmentNumber: 'ENR2022008', rollNumber: 'ME002', department: 'Mechanical', course: 'B.Tech ME', semester: 7, section: 'B', phone: '+91 98765 11118', parentName: 'Ravi Krishnan', parentPhone: '+91 98765 00008', bloodGroup: 'B+', dateOfBirth: '2003-07-30', gender: 'female', status: 'graduated', faceRegistered: true, admissionDate: '2020-07-01', cgpa: 8.7, feeStatus: 'paid' },
  ];
}

export function getDemoFaculty(): Faculty[] {
  return [
    { id: 'f1', name: 'Dr. Ramesh Kumar', email: 'ramesh.kumar@college.edu', employeeId: 'FAC-001', department: 'Computer Science', designation: 'Professor & HOD', specialization: 'Artificial Intelligence', qualification: 'PhD in CSE', experience: 20, phone: '+91 98765 21001', joinDate: '2005-06-01', status: 'active', subjects: ['Machine Learning', 'Deep Learning', 'AI Ethics'], faceRegistered: true, salary: 1500000 },
    { id: 'f2', name: 'Prof. Anita Desai', email: 'anita.desai@college.edu', employeeId: 'FAC-002', department: 'Computer Science', designation: 'Associate Professor', specialization: 'Data Structures', qualification: 'M.Tech CSE', experience: 15, phone: '+91 98765 21002', joinDate: '2010-07-15', status: 'active', subjects: ['Data Structures', 'Algorithms', 'Operating Systems'], faceRegistered: true, salary: 1200000 },
    { id: 'f3', name: 'Dr. Suresh Patil', email: 'suresh.patil@college.edu', employeeId: 'FAC-003', department: 'Electronics', designation: 'Professor & HOD', specialization: 'VLSI Design', qualification: 'PhD in ECE', experience: 22, phone: '+91 98765 21003', joinDate: '2003-08-01', status: 'active', subjects: ['VLSI Design', 'Digital Electronics', 'Microprocessors'], faceRegistered: true, salary: 1600000 },
    { id: 'f4', name: 'Prof. Meena Rao', email: 'meena.rao@college.edu', employeeId: 'FAC-004', department: 'Mechanical', designation: 'Assistant Professor', specialization: 'Thermodynamics', qualification: 'M.Tech ME', experience: 8, phone: '+91 98765 21004', joinDate: '2017-06-15', status: 'active', subjects: ['Thermodynamics', 'Fluid Mechanics', 'Heat Transfer'], faceRegistered: false, salary: 900000 },
    { id: 'f5', name: 'Dr. Kavita Joshi', email: 'kavita.joshi@college.edu', employeeId: 'FAC-005', department: 'Mathematics', designation: 'Professor', specialization: 'Applied Mathematics', qualification: 'PhD in Mathematics', experience: 18, phone: '+91 98765 21005', joinDate: '2007-01-10', status: 'active', subjects: ['Calculus', 'Linear Algebra', 'Probability'], faceRegistered: true, salary: 1400000 },
    { id: 'f6', name: 'Prof. Arun Verma', email: 'arun.verma@college.edu', employeeId: 'FAC-006', department: 'Computer Science', designation: 'Assistant Professor', specialization: 'Web Technologies', qualification: 'M.Tech CSE', experience: 6, phone: '+91 98765 21006', joinDate: '2019-07-20', status: 'on-leave', subjects: ['Web Development', 'Database Systems', 'Cloud Computing'], faceRegistered: false, salary: 800000 },
  ];
}

// ============ Demo College Data (Courses, Subjects, Fees, Library, Hostel, Transport, Placements) ============

export function getDemoCourses(): Course[] {
  return [
    { id: 'c1', name: 'B.Tech Computer Science', code: 'CSE', department: 'Computer Science', duration: 4, credits: 180, semester: 8, fee: 150000 },
    { id: 'c2', name: 'B.Tech Electronics', code: 'ECE', department: 'Electronics', duration: 4, credits: 180, semester: 8, fee: 140000 },
    { id: 'c3', name: 'B.Tech Mechanical', code: 'ME', department: 'Mechanical', duration: 4, credits: 180, semester: 8, fee: 135000 },
    { id: 'c4', name: 'B.Tech Civil', code: 'CE', department: 'Civil', duration: 4, credits: 180, semester: 8, fee: 130000 },
    { id: 'c5', name: 'MBA', code: 'MBA', department: 'Management', duration: 2, credits: 120, semester: 4, fee: 200000 },
    { id: 'c6', name: 'M.Tech CSE', code: 'MCA', department: 'Computer Science', duration: 2, credits: 120, semester: 4, fee: 180000 },
  ];
}

export function getDemoSubjects(): Subject[] {
  return [
    { id: 'sub1', name: 'Data Structures & Algorithms', code: 'CS301', course: 'B.Tech CSE', semester: 3, credits: 4, facultyId: 'f2', facultyName: 'Prof. Anita Desai' },
    { id: 'sub2', name: 'Database Management Systems', code: 'CS501', course: 'B.Tech CSE', semester: 5, credits: 4, facultyId: 'f6', facultyName: 'Prof. Arun Verma' },
    { id: 'sub3', name: 'Operating Systems', code: 'CS302', course: 'B.Tech CSE', semester: 3, credits: 4, facultyId: 'f2', facultyName: 'Prof. Anita Desai' },
    { id: 'sub4', name: 'Machine Learning', code: 'CS701', course: 'B.Tech CSE', semester: 7, credits: 4, facultyId: 'f1', facultyName: 'Dr. Ramesh Kumar' },
    { id: 'sub5', name: 'VLSI Design', code: 'EC501', course: 'B.Tech ECE', semester: 5, credits: 4, facultyId: 'f3', facultyName: 'Dr. Suresh Patil' },
    { id: 'sub6', name: 'Thermodynamics', code: 'ME301', course: 'B.Tech ME', semester: 3, credits: 4, facultyId: 'f4', facultyName: 'Prof. Meena Rao' },
    { id: 'sub7', name: 'Calculus', code: 'MA101', course: 'B.Tech CSE', semester: 1, credits: 4, facultyId: 'f5', facultyName: 'Dr. Kavita Joshi' },
  ];
}

export function getDemoFeeRecords(): FeeRecord[] {
  return [
    { id: 'fr1', studentId: 's1', studentName: 'Arjun Reddy', feeType: 'Tuition Fee', amount: 75000, paidAmount: 75000, dueDate: '2026-07-15', paidDate: '2026-07-10', status: 'paid', method: 'online', transactionId: 'TXN001' },
    { id: 'fr2', studentId: 's2', studentName: 'Sneha Patel', feeType: 'Tuition Fee', amount: 75000, paidAmount: 75000, dueDate: '2026-07-15', paidDate: '2026-07-12', status: 'paid', method: 'online', transactionId: 'TXN002' },
    { id: 'fr3', studentId: 's3', studentName: 'Rohan Kumar', feeType: 'Tuition Fee', amount: 70000, paidAmount: 35000, dueDate: '2026-07-15', status: 'partial', method: 'online' },
    { id: 'fr4', studentId: 's5', studentName: 'Vikram Singh', feeType: 'Tuition Fee', amount: 75000, paidAmount: 0, dueDate: '2026-08-10', status: 'pending' },
    { id: 'fr5', studentId: 's4', studentName: 'Priya Sharma', feeType: 'Hostel Fee', amount: 60000, paidAmount: 60000, dueDate: '2026-07-20', paidDate: '2026-07-18', status: 'paid', method: 'card' },
  ];
}

export function getDemoBooks(): Book[] {
  return [
    { id: 'b1', title: 'Introduction to Algorithms', author: 'Cormen et al.', isbn: '978-0262033848', category: 'Computer Science', publisher: 'MIT Press', edition: '3rd', totalCopies: 10, availableCopies: 7, shelfLocation: 'A-101' },
    { id: 'b2', title: 'Database System Concepts', author: 'Silberschatz et al.', isbn: '978-0073523323', category: 'Computer Science', publisher: 'McGraw Hill', edition: '6th', totalCopies: 8, availableCopies: 5, shelfLocation: 'A-102' },
    { id: 'b3', title: 'Microelectronic Circuits', author: 'Sedra & Smith', isbn: '978-0190259769', category: 'Electronics', publisher: 'Oxford', edition: '7th', totalCopies: 6, availableCopies: 4, shelfLocation: 'B-201' },
    { id: 'b4', title: 'Engineering Thermodynamics', author: 'P.K. Nag', isbn: '978-0070668737', category: 'Mechanical', publisher: 'McGraw Hill', edition: '6th', totalCopies: 5, availableCopies: 3, shelfLocation: 'C-101' },
    { id: 'b5', title: 'Higher Engineering Mathematics', author: 'B.S. Grewal', isbn: '978-8174091055', category: 'Mathematics', publisher: 'CBS Publishers', edition: '44th', totalCopies: 12, availableCopies: 8, shelfLocation: 'D-101' },
  ];
}

export function getDemoHostelRooms(): HostelRoom[] {
  return [
    { id: 'hr1', hostelName: 'Boys Hostel A', roomNumber: '101', floor: 1, block: 'A', capacity: 3, occupied: 2, type: 'triple', fee: 30000, status: 'available' },
    { id: 'hr2', hostelName: 'Boys Hostel A', roomNumber: '102', floor: 1, block: 'A', capacity: 2, occupied: 2, type: 'double', fee: 35000, status: 'full' },
    { id: 'hr3', hostelName: 'Girls Hostel B', roomNumber: '201', floor: 2, block: 'B', capacity: 2, occupied: 1, type: 'double', fee: 35000, status: 'available' },
    { id: 'hr4', hostelName: 'Girls Hostel B', roomNumber: '202', floor: 2, block: 'B', capacity: 1, occupied: 1, type: 'single', fee: 50000, status: 'full' },
    { id: 'hr5', hostelName: 'Boys Hostel A', roomNumber: '305', floor: 3, block: 'A', capacity: 4, occupied: 0, type: 'dormitory', fee: 25000, status: 'maintenance' },
  ];
}

export function getDemoTransportRoutes(): TransportRoute[] {
  return [
    { id: 'tr1', routeName: 'City Center Route', routeNumber: 'R01', driver: 'Ramesh', driverPhone: '+91 98765 30001', vehicleNumber: 'KA-01-AB-1234', capacity: 40, occupied: 28, stops: ['City Center', 'Majestic', 'Indiranagar', 'College'], departureTime: '07:30 AM', arrivalTime: '08:30 AM', fee: 15000 },
    { id: 'tr2', routeName: 'South Route', routeNumber: 'R02', driver: 'Suresh', driverPhone: '+91 98765 30002', vehicleNumber: 'KA-01-CD-5678', capacity: 35, occupied: 22, stops: ['Jayanagar', 'Banashankari', 'Kengeri', 'College'], departureTime: '07:15 AM', arrivalTime: '08:25 AM', fee: 18000 },
    { id: 'tr3', routeName: 'North Route', routeNumber: 'R03', driver: 'Mahesh', driverPhone: '+91 98765 30003', vehicleNumber: 'KA-01-EF-9012', capacity: 40, occupied: 35, stops: ['Yelahanka', 'Hebbal', 'RT Nagar', 'College'], departureTime: '07:00 AM', arrivalTime: '08:15 AM', fee: 20000 },
    { id: 'tr4', routeName: 'East Route', routeNumber: 'R04', driver: 'Ganesh', driverPhone: '+91 98765 30004', vehicleNumber: 'KA-01-GH-3456', capacity: 30, occupied: 18, stops: ['Whitefield', 'Marathahalli', 'KR Puram', 'College'], departureTime: '07:00 AM', arrivalTime: '08:30 AM', fee: 22000 },
  ];
}

export function getDemoPlacements(): Placement[] {
  return [
    { id: 'pl1', companyName: 'Google', position: 'Software Engineer', package: 2400000, studentId: 's6', studentName: 'Ananya Iyer', department: 'Computer Science', date: '2026-08-15', type: 'placement', status: 'offered' },
    { id: 'pl2', companyName: 'Microsoft', position: 'SDE Intern', package: 800000, studentId: 's1', studentName: 'Arjun Reddy', department: 'Computer Science', date: '2026-08-10', type: 'internship', status: 'accepted' },
    { id: 'pl3', companyName: 'Amazon', position: 'SDE-1', package: 2000000, studentId: 's4', studentName: 'Priya Sharma', department: 'Mechanical', date: '2026-07-20', type: 'placement', status: 'accepted' },
    { id: 'pl4', companyName: 'TCS', position: 'System Engineer', package: 700000, studentId: 's8', studentName: 'Divya Krishnan', department: 'Mechanical', date: '2026-06-15', type: 'placement', status: 'accepted' },
    { id: 'pl5', companyName: 'Infosys', position: 'Power Programmer', package: 1200000, studentId: 's2', studentName: 'Sneha Patel', department: 'Computer Science', date: '2026-09-01', type: 'placement', status: 'interview' },
  ];
}

// ============ Sync Service ============

export interface SyncState {
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  lastSync: string | null;
  error: string | null;
}

let syncState: SyncState = {
  status: 'disconnected',
  lastSync: null,
  error: null,
};

export function getSyncState(): SyncState {
  return { ...syncState };
}

export async function checkConnection(): Promise<boolean> {
  syncState.status = 'connecting';
  const result = await healthCheck();
  if (result.success) {
    syncState.status = 'connected';
    syncState.lastSync = new Date().toISOString();
    syncState.error = null;
    return true;
  } else {
    syncState.status = 'error';
    syncState.error = result.error || 'Connection failed';
    return false;
  }
}

export function setSyncDisconnected() {
  syncState.status = 'disconnected';
  syncState.error = null;
}