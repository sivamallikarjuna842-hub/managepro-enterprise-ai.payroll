import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, Calendar, Camera, ScanFace, Bell, BarChart3,
  Settings, LogOut, Search, Plus, Edit, Trash2, Eye, EyeOff, Mail, Lock,
  User, AlertTriangle, CheckCircle, Clock, Activity, TrendingUp, X,
  Menu, ChevronRight, Shield, Cpu, Zap, UserPlus, Download, RefreshCw,
  Video, Image, AlertCircle, Check, Filter, MoreVertical, MapPin,
  Wifi, WifiOff, CircleDot, Fingerprint, Sparkles, ArrowRight,
  Building, GraduationCap
} from 'lucide-react';

// ============================================
// TYPES
// ============================================
type SystemType = 'college' | 'hr';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'inactive';
  avatar?: string;
  enrolled: boolean;
  attendance: number;
  system: SystemType;
}

interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: 'present' | 'late' | 'absent' | 'early-exit';
  confidence: number;
  camera: string;
}

interface Camera {
  id: string;
  name: string;
  location: string;
  building: string;
  floor: string;
  status: 'online' | 'offline';
  fps: number;
  type: string;
}

interface Notification {
  id: string;
  type: 'attendance' | 'unknown' | 'alert' | 'info';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

// ============================================
// MOCK DATA
// ============================================
const mockUsers: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@enterprise.com', role: 'Employee', department: 'Engineering', status: 'active', enrolled: true, attendance: 95, system: 'hr' },
  { id: '2', name: 'Bob Smith', email: 'bob@enterprise.com', role: 'Faculty', department: 'Computer Science', status: 'active', enrolled: true, attendance: 88, system: 'college' },
  { id: '3', name: 'Charlie Brown', email: 'charlie@enterprise.com', role: 'Student', department: 'Engineering', status: 'active', enrolled: false, attendance: 72, system: 'college' },
  { id: '4', name: 'Diana Prince', email: 'diana@enterprise.com', role: 'HR', department: 'Human Resources', status: 'active', enrolled: true, attendance: 91, system: 'hr' },
  { id: '5', name: 'Eve Wilson', email: 'eve@enterprise.com', role: 'Employee', department: 'Marketing', status: 'inactive', enrolled: false, attendance: 65, system: 'hr' },
  { id: '6', name: 'Frank Miller', email: 'frank@enterprise.com', role: 'Security Admin', department: 'Security', status: 'active', enrolled: true, attendance: 98, system: 'college' },
  { id: '7', name: 'Grace Lee', email: 'grace@enterprise.com', role: 'Employee', department: 'Finance', status: 'active', enrolled: true, attendance: 93, system: 'hr' },
  { id: '8', name: 'Henry Adams', email: 'henry@enterprise.com', role: 'Faculty', department: 'Mathematics', status: 'active', enrolled: true, attendance: 85, system: 'college' },
];

const mockAttendance: AttendanceRecord[] = [
  { id: '1', userId: '1', userName: 'Alice Johnson', date: '2026-07-31', checkIn: '08:45:12', checkOut: '17:32:00', status: 'present', confidence: 0.96, camera: 'Main Entrance' },
  { id: '2', userId: '2', userName: 'Bob Smith', date: '2026-07-31', checkIn: '09:15:30', status: 'late', confidence: 0.92, camera: 'Lobby Camera' },
  { id: '3', userId: '4', userName: 'Diana Prince', date: '2026-07-31', checkIn: '08:30:00', checkOut: '17:45:00', status: 'present', confidence: 0.98, camera: 'Main Entrance' },
  { id: '4', userId: '6', userName: 'Frank Miller', date: '2026-07-31', checkIn: '07:00:00', checkOut: '19:00:00', status: 'present', confidence: 0.94, camera: 'Security Gate' },
  { id: '5', userId: '3', userName: 'Charlie Brown', date: '2026-07-31', checkIn: '', status: 'absent', confidence: 0, camera: '-' },
];

const mockCameras: Camera[] = [
  { id: '1', name: 'Main Entrance', location: 'Building A - Ground Floor', building: 'Building A', floor: 'G', status: 'online', fps: 30, type: 'IP Camera' },
  { id: '2', name: 'Lobby Camera', location: 'Building A - Lobby', building: 'Building A', floor: '1', status: 'online', fps: 30, type: 'CCTV' },
  { id: '3', name: 'Security Gate', location: 'Building B - Gate', building: 'Building B', floor: 'G', status: 'online', fps: 25, type: 'RTSP' },
  { id: '4', name: 'Parking Exit', location: 'Building C - Parking', building: 'Building C', floor: 'B1', status: 'offline', fps: 0, type: 'IP Camera' },
];

const mockNotifications: Notification[] = [
  { id: '1', type: 'attendance', title: 'Attendance Marked', message: 'Alice Johnson checked in at 08:45 AM', time: '2 min ago', read: false },
  { id: '2', type: 'unknown', title: 'Unknown Face Detected', message: 'Unknown person detected at Lobby Camera', time: '5 min ago', read: false },
  { id: '3', type: 'alert', title: 'Low Attendance Alert', message: 'Charlie Brown attendance below 75%', time: '1 hour ago', read: true },
  { id: '4', type: 'attendance', title: 'Check Out', message: 'Diana Prince checked out at 05:45 PM', time: '2 hours ago', read: true },
];

// ============================================
// JWT AUTH SERVICE (Simulated)
// ============================================
interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'faculty' | 'employee' | 'student' | 'hr';
  department: string;
  token: string;
  system: SystemType;
}

type CollegeRole = 'admin' | 'faculty' | 'student';
type HRRole = 'admin' | 'hr' | 'employee';

const systemCredentials: Record<SystemType, Record<string, { email: string; password: string; name: string; department: string; icon: any; color: string }>> = {
  college: {
    admin: { email: 'admin@college.edu', password: 'admin123', name: 'System Administrator', department: 'Administration', icon: Shield, color: 'primary' },
    faculty: { email: 'faculty@college.edu', password: 'faculty123', name: 'Dr. Robert Smith', department: 'Computer Science', icon: Users, color: 'accent' },
    student: { email: 'student@college.edu', password: 'student123', name: 'Charlie Brown', department: 'Engineering', icon: ScanFace, color: 'warning' },
  },
  hr: {
    admin: { email: 'admin@enterprise.com', password: 'admin123', name: 'HR Administrator', department: 'Administration', icon: Shield, color: 'primary' },
    hr: { email: 'hr@enterprise.com', password: 'hr123', name: 'Diana Prince', department: 'Human Resources', icon: Users, color: 'accent' },
    employee: { email: 'employee@enterprise.com', password: 'employee123', name: 'Alice Johnson', department: 'Engineering', icon: User, color: 'success' },
  },
};

function generateJWT(payload: any): string {
  // Simulated JWT generation (header.payload.signature)
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({ ...payload, iat: Date.now(), exp: Date.now() + 3600000 }));
  const signature = btoa(`signature-${Date.now()}`).substring(0, 32);
  return `${header}.${body}.${signature}`;
}

function LoginPage({ onLogin }: { onLogin: (user: AuthUser) => void }) {
  const [selectedSystem, setSelectedSystem] = useState<SystemType | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentRoles: Record<string, { email: string; password: string; name: string; department: string; icon: any; color: string }> = selectedSystem ? systemCredentials[selectedSystem] : {};

  const handleSystemSelect = (system: SystemType) => {
    setSelectedSystem(system);
    setSelectedRole('');
    setEmail('');
    setPassword('');
    setError('');
  };

  const handleRoleSelect = (role: string) => {
    if (!selectedSystem) return;
    setSelectedRole(role);
    setEmail(systemCredentials[selectedSystem][role].email);
    setPassword('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSystem) return;
    setError('');
    setLoading(true);

    setTimeout(() => {
      const cred = systemCredentials[selectedSystem][selectedRole];
      if (email === cred.email && password === cred.password) {
        const token = generateJWT({ userId: `usr_${selectedRole}_001`, role: selectedRole, email, system: selectedSystem });
        const user: AuthUser = {
          id: `usr_${selectedRole}_001`,
          name: cred.name,
          email: cred.email,
          role: selectedRole as AuthUser['role'],
          department: cred.department,
          token,
          system: selectedSystem,
        };
        if (rememberMe) {
          localStorage.setItem('auth_token', token);
          localStorage.setItem('auth_user', JSON.stringify(user));
        }
        setLoading(false);
        onLogin(user);
      } else {
        setLoading(false);
        setError('Invalid credentials. Please check your email and password.');
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/30 rounded-full blur-3xl animate-float" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background-secondary to-background opacity-90" />
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="glass-card w-full max-w-lg p-8 mx-4 relative z-10"
      >
        {/* AI Logo */}
        <div className="flex flex-col items-center mb-6">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow mb-4"
          >
            <ScanFace className="w-10 h-10 text-white" />
          </motion.div>
          <h1 className="text-2xl font-bold text-white">Enterprise AI</h1>
          <p className="text-sm text-white/60 mt-1">Face Recognition Platform</p>
        </div>

        {/* System Selection */}
        {!selectedSystem && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-white/70 mb-3 text-center">Select System</label>
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSystemSelect('college')}
                className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-white/10 hover:border-primary/50 hover:bg-primary/10 transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <GraduationCap className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">College</h3>
                  <p className="text-xs text-white/50 mt-1">Management System</p>
                </div>
                <p className="text-xs text-white/40">For Students & Faculty</p>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSystemSelect('hr')}
                className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-white/10 hover:border-accent/50 hover:bg-accent/10 transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center">
                  <Building className="w-8 h-8 text-accent" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">HR</h3>
                  <p className="text-xs text-white/50 mt-1">Management System</p>
                </div>
                <p className="text-xs text-white/40">For HR & Employees</p>
              </motion.button>
            </div>
          </div>
        )}

        {/* Role Selection & Login Form */}
        {selectedSystem && (
          <>
            {/* Back button */}
            <button onClick={() => { setSelectedSystem(null); setSelectedRole(''); setError(''); }}
              className="text-sm text-white/50 hover:text-white flex items-center gap-1 mb-4 transition-colors">
              <ArrowRight className="w-4 h-4 rotate-180" /> Back to System Selection
            </button>

            {/* System Badge */}
            <div className="flex items-center justify-center mb-4">
              <span className={`badge ${selectedSystem === 'college' ? 'bg-primary/20 text-primary' : 'bg-accent/20 text-accent'} text-sm px-4 py-1.5`}>
                {selectedSystem === 'college' ? <GraduationCap className="w-4 h-4 mr-1" /> : <Building className="w-4 h-4 mr-1" />}
                {selectedSystem === 'college' ? 'College Management' : 'HR Management'}
              </span>
            </div>

            {/* Role Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-white/70 mb-3">Select Your Role</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(currentRoles).map(([role, cred]) => {
                  const Icon = cred.icon;
                  return (
                    <button key={role} type="button" onClick={() => handleRoleSelect(role)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                        selectedRole === role
                          ? `border-${cred.color} bg-${cred.color}/10`
                          : 'border-white/10 hover:border-white/20'
                      }`}>
                      <Icon className={`w-5 h-5 ${selectedRole === role ? `text-${cred.color}` : 'text-white/40'}`} />
                      <span className={`text-xs font-medium capitalize ${selectedRole === role ? `text-${cred.color}` : 'text-white/40'}`}>{role}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="glass-input pl-11" placeholder="Enter your email" required />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                    className="glass-input pl-11 pr-11" placeholder="••••••••" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-white/5 text-primary" />
                  <span className="text-sm text-white/60">Remember me</span>
                </label>
                <button type="button" className="text-sm text-accent hover:text-accent-light transition-colors">
                  Forgot password?
                </button>
              </div>

              <button type="submit" disabled={!selectedRole || loading}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
                {loading ? (
                  <><RefreshCw className="w-5 h-5 animate-spin" /> Authenticating...</>
                ) : (
                  <>Sign In as {selectedRole} <ArrowRight className="w-5 h-5" /></>
                )}
              </button>
            </form>

            {/* Demo Credentials */}
            {selectedRole && (
              <div className="mt-6 p-3 rounded-xl bg-accent/10 border border-accent/20">
                <p className="text-xs text-white/60 text-center">
                  <strong className="text-accent capitalize">{selectedRole}</strong> Demo: {currentRoles[selectedRole].email} / {currentRoles[selectedRole].password}
                </p>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}

// ============================================
// SIDEBAR
// ============================================
const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'enrollment', label: 'Face Enrollment', icon: Fingerprint },
  { id: 'recognition', label: 'Live Recognition', icon: ScanFace },
  { id: 'attendance', label: 'Attendance', icon: Calendar },
  { id: 'departments', label: 'Departments', icon: Shield },
  { id: 'faculty', label: 'Faculty', icon: Users },
  { id: 'students', label: 'Students', icon: User },
  { id: 'reports', label: 'Reports', icon: Download },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'cameras', label: 'Camera Manager', icon: Camera },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'profile', label: 'Profile', icon: User },
];

function Sidebar({ activePage, setActivePage, onLogout }: { activePage: string; setActivePage: (p: string) => void; onLogout: () => void }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`fixed left-0 top-0 h-screen glass-card rounded-none border-l-0 border-t-0 border-b-0 z-50 transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
            <ScanFace className="w-5 h-5 text-white" />
          </div>
          {!collapsed && <span className="font-bold text-white text-sm">Enterprise AI</span>}
        </div>
        <button onClick={() => setCollapsed(!collapsed)} className="text-white/40 hover:text-white">
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <nav className="p-3 space-y-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 180px)' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} onClick={() => setActivePage(item.id)}
              className={`nav-link w-full ${activePage === item.id ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`}>
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="text-sm">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-white/10">
        <button onClick={onLogout} className={`nav-link w-full text-danger ${collapsed ? 'justify-center' : ''}`}>
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="text-sm">Logout</span>}
        </button>
      </div>
    </aside>
  );
}

// ============================================
// HEADER
// ============================================
function Header({ title, user, onLogout }: { title: string; user: AuthUser | null; onLogout: () => void }) {
  const roleColors: Record<string, string> = {
    admin: 'text-primary', faculty: 'text-accent', employee: 'text-success', student: 'text-warning',
  };
  return (
    <header className="sticky top-0 z-40 glass-card rounded-none border-x-0 border-t-0 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{title}</h1>
          <p className="text-xs text-white/50 mt-0.5">Enterprise AI Face Recognition Platform</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input type="text" placeholder="Search..." className="glass-input py-2 pl-9 pr-4 w-64 text-sm" />
          </div>
          <button className="relative p-2 rounded-xl bg-white/[0.05] border border-white/10 hover:bg-white/10 transition-all">
            <Bell className="w-5 h-5 text-white/70" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full" />
          </button>
          <div className="flex items-center gap-3 pl-4 border-l border-white/10">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-white">{user?.name || 'Guest'}</p>
              <p className={`text-xs capitalize ${roleColors[user?.role || 'admin'] || 'text-white/50'}`}>{user?.role || 'Unknown'}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

// ============================================
// DASHBOARD PAGE
// ============================================
function DashboardPage() {
  const stats = [
    { label: 'Total Users', value: '1,248', change: '+12%', icon: Users, color: 'primary' },
    { label: 'Present Today', value: '1,102', change: '+5%', icon: CheckCircle, color: 'success' },
    { label: 'Active Cameras', value: '24', change: '2 offline', icon: Camera, color: 'accent' },
    { label: 'Recognition Rate', value: '96.8%', change: '+2.1%', icon: TrendingUp, color: 'primary' },
  ];

  const recentActivity = [
    { name: 'Alice Johnson', action: 'Checked in', time: '08:45 AM', status: 'present' },
    { name: 'Bob Smith', action: 'Late arrival', time: '09:15 AM', status: 'late' },
    { name: 'Unknown Person', action: 'Detected at Lobby', time: '09:30 AM', status: 'unknown' },
    { name: 'Diana Prince', action: 'Checked out', time: '05:45 PM', status: 'present' },
    { name: 'Frank Miller', action: 'Checked in', time: '07:00 AM', status: 'present' },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-12 h-12 rounded-xl bg-${stat.color}/20 flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 text-${stat.color}`} />
                </div>
                <span className="text-xs text-white/50">{stat.change}</span>
              </div>
              <p className="text-3xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-white/50 mt-1">{stat.label}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Attendance Chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Weekly Attendance</h3>
            <button className="text-sm text-accent hover:text-accent-light flex items-center gap-1">
              View Details <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-end justify-between gap-2 h-48">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
              const height = 40 + Math.random() * 50;
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full bg-gradient-to-t from-primary to-accent rounded-t-lg transition-all hover:opacity-80"
                    style={{ height: `${height}%` }} />
                  <span className="text-xs text-white/50">{day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* System Status */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">System Status</h3>
          <div className="space-y-4">
            {[
              { label: 'AI Engine', status: 'Online', color: 'success', icon: Cpu },
              { label: 'Database', status: 'Connected', color: 'success', icon: Activity },
              { label: 'Redis Cache', status: 'Active', color: 'success', icon: Zap },
              { label: 'Camera Service', status: 'Running', color: 'success', icon: Video },
              { label: 'Notification', status: 'Active', color: 'accent', icon: Bell },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 text-${item.color}`} />
                    <span className="text-sm text-white/70">{item.label}</span>
                  </div>
                  <span className={`badge bg-${item.color}/20 text-${item.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full bg-${item.color} animate-pulse`} />
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {recentActivity.map((activity, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] transition-all">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  activity.status === 'present' ? 'bg-success/20' :
                  activity.status === 'late' ? 'bg-warning/20' : 'bg-danger/20'
                }`}>
                  {activity.status === 'present' ? <CheckCircle className="w-5 h-5 text-success" /> :
                   activity.status === 'late' ? <Clock className="w-5 h-5 text-warning" /> :
                   <AlertTriangle className="w-5 h-5 text-danger" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{activity.name}</p>
                  <p className="text-xs text-white/50">{activity.action}</p>
                </div>
              </div>
              <span className="text-xs text-white/40">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================
// USERS PAGE
// ============================================
function UsersPage() {
  const [users, setUsers] = useState(mockUsers);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..." className="glass-input pl-9 py-2.5 text-sm" />
        </div>
        <button onClick={() => { setEditingUser(null); setShowForm(true); }} className="btn-primary flex items-center gap-2 py-2.5">
          <UserPlus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((user, i) => (
          <motion.div key={user.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  {user.avatar ? <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full" /> :
                    <span className="text-white font-bold">{user.name.charAt(0)}</span>}
                </div>
                <div>
                  <p className="font-semibold text-white">{user.name}</p>
                  <p className="text-xs text-white/50">{user.email}</p>
                </div>
              </div>
              <button className="text-white/40 hover:text-white"><MoreVertical className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/50">Role</span><span className="text-white">{user.role}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Department</span><span className="text-white">{user.department}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Attendance</span>
                <span className={user.attendance >= 75 ? 'text-success' : 'text-warning'}>{user.attendance}%</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
              <span className={`badge ${user.status === 'active' ? 'bg-success/20 text-success' : 'bg-white/10 text-white/50'}`}>
                <CircleDot className="w-3 h-3" /> {user.status}
              </span>
              <span className={`badge ${user.enrolled ? 'bg-accent/20 text-accent' : 'bg-white/10 text-white/50'}`}>
                <Fingerprint className="w-3 h-3" /> {user.enrolled ? 'Enrolled' : 'Not Enrolled'}
              </span>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => { setEditingUser(user); setShowForm(true); }}
                className="flex-1 btn-secondary py-2 text-sm flex items-center justify-center gap-1">
                <Edit className="w-3.5 h-3.5" /> Edit
              </button>
              <button onClick={() => setUsers(users.filter(u => u.id !== user.id))}
                className="btn-danger py-2 px-3 text-sm">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* User Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">{editingUser ? 'Edit User' : 'Add New User'}</h3>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowForm(false); }}>
              <div>
                <label className="block text-sm text-white/70 mb-2">Full Name</label>
                <input className="glass-input" defaultValue={editingUser?.name || ''} placeholder="John Doe" required />
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-2">Email</label>
                <input type="email" className="glass-input" defaultValue={editingUser?.email || ''} placeholder="john@enterprise.com" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/70 mb-2">Role</label>
                  <select className="glass-input" defaultValue={editingUser?.role || 'Employee'}>
                    <option className="bg-background-secondary">Super Admin</option>
                    <option className="bg-background-secondary">Security Admin</option>
                    <option className="bg-background-secondary">Principal</option>
                    <option className="bg-background-secondary">HR</option>
                    <option className="bg-background-secondary">Faculty</option>
                    <option className="bg-background-secondary">Employee</option>
                    <option className="bg-background-secondary">Student</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-white/70 mb-2">Department</label>
                  <input className="glass-input" defaultValue={editingUser?.department || ''} placeholder="Engineering" required />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-2">Profile Image</label>
                <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center cursor-pointer hover:border-primary/30 transition-all">
                  <Image className="w-8 h-8 text-white/30 mx-auto mb-2" />
                  <p className="text-sm text-white/50">Click to upload profile image</p>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1 py-2.5">{editingUser ? 'Update' : 'Create'} User</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary py-2.5 px-6">Cancel</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// ============================================
// ATTENDANCE PAGE
// ============================================
function AttendancePage() {
  const [filter, setFilter] = useState('all');
  const filtered = mockAttendance.filter(a => filter === 'all' || a.status === filter);

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Present', value: 3, color: 'success', icon: CheckCircle },
          { label: 'Late', value: 1, color: 'warning', icon: Clock },
          { label: 'Absent', value: 1, color: 'danger', icon: X },
          { label: 'On Leave', value: 0, color: 'primary', icon: Calendar },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="glass-card p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-${s.color}/20 flex items-center justify-center`}>
                <Icon className={`w-5 h-5 text-${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-white/50">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Attendance Table */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Today's Attendance</h3>
          <div className="flex gap-2">
            {['all', 'present', 'late', 'absent'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                  filter === f ? 'bg-primary text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'
                }`}>{f}</button>
            ))}
            <button className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-4 text-xs font-medium text-white/50 uppercase">User</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-white/50 uppercase">Check In</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-white/50 uppercase">Check Out</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-white/50 uppercase">Status</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-white/50 uppercase">Confidence</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-white/50 uppercase">Camera</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-white/50 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => (
                <tr key={record.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-all">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-white">
                        {record.userName.charAt(0)}
                      </div>
                      <span className="text-sm text-white">{record.userName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-white/70">{record.checkIn || '-'}</td>
                  <td className="py-3 px-4 text-sm text-white/70">{record.checkOut || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`badge ${
                      record.status === 'present' ? 'bg-success/20 text-success' :
                      record.status === 'late' ? 'bg-warning/20 text-warning' :
                      record.status === 'absent' ? 'bg-danger/20 text-danger' : 'bg-white/10 text-white/50'
                    }`}>{record.status}</span>
                  </td>
                  <td className="py-3 px-4">
                    {record.confidence > 0 ? (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${record.confidence * 100}%` }} />
                        </div>
                        <span className="text-xs text-white/50">{(record.confidence * 100).toFixed(0)}%</span>
                      </div>
                    ) : '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-white/50">{record.camera}</td>
                  <td className="py-3 px-4 text-right">
                    <button className="text-white/40 hover:text-accent p-1"><Edit className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================
// CAMERAS PAGE
// ============================================
function CamerasPage() {
  const [cameras] = useState(mockCameras);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          {cameras.filter(c => c.status === 'online').length} Online / {cameras.filter(c => c.status === 'offline').length} Offline
        </div>
        <button className="btn-primary flex items-center gap-2 py-2.5"><Plus className="w-4 h-4" /> Add Camera</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cameras.map((cam, i) => (
          <motion.div key={cam.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-card overflow-hidden">
            {/* Camera Preview */}
            <div className="aspect-video bg-black/40 relative flex items-center justify-center">
              {cam.status === 'online' ? (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                  <Video className="w-12 h-12 text-white/30" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-danger rounded-full animate-pulse" />
                    <span className="text-xs text-white/70">LIVE</span>
                  </div>
                  <div className="absolute top-3 right-3 badge bg-black/40 text-white">
                    <Wifi className="w-3 h-3" /> {cam.fps} FPS
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-white/30">
                  <WifiOff className="w-12 h-12" />
                  <span className="text-sm">Camera Offline</span>
                </div>
              )}
            </div>
            {/* Camera Info */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-white">{cam.name}</h4>
                <span className={`badge ${cam.status === 'online' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                  <CircleDot className="w-3 h-3" /> {cam.status}
                </span>
              </div>
              <div className="space-y-1 text-sm text-white/50">
                <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> {cam.location}</div>
                <div className="flex items-center gap-2"><Camera className="w-3.5 h-3.5" /> {cam.type}</div>
              </div>
              <div className="flex gap-2 mt-4">
                <button className="btn-secondary flex-1 py-2 text-sm flex items-center justify-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> View
                </button>
                <button className="btn-secondary py-2 px-3 text-sm"><Edit className="w-3.5 h-3.5" /></button>
                <button className="btn-danger py-2 px-3 text-sm"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// FACE ENROLLMENT PAGE
// ============================================
function FaceEnrollmentPage() {
  const [step, setStep] = useState(0);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const angles = ['Front', 'Left', 'Right', 'Smile', 'Blink'];
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) { videoRef.current.srcObject = stream; setCameraActive(true); }
    } catch (err) { console.error('Camera error:', err); }
  };

  const capture = () => {
    if (capturedImages.length < angles.length) {
      setCapturedImages([...capturedImages, `capture-${Date.now()}`]);
      if (capturedImages.length + 1 >= angles.length) setStep(2);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        {/* Steps */}
        <div className="flex items-center justify-between mb-8">
          {['Select User', 'Capture Faces', 'Review & Submit'].map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                step >= i ? 'bg-gradient-to-br from-primary to-accent text-white' : 'bg-white/10 text-white/40'
              }`}>{i + 1}</div>
              <span className={`ml-3 text-sm ${step >= i ? 'text-white' : 'text-white/40'}`}>{s}</span>
              {i < 2 && <div className={`flex-1 h-0.5 mx-4 ${step > i ? 'bg-accent' : 'bg-white/10'}`} />}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Select User for Enrollment</h3>
            <select className="glass-input">
              <option className="bg-background-secondary">Alice Johnson - alice@enterprise.com</option>
              <option className="bg-background-secondary">Bob Smith - bob@enterprise.com</option>
              <option className="bg-background-secondary">Charlie Brown - charlie@enterprise.com</option>
            </select>
            <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
              <p className="text-sm text-white/70">
                <Sparkles className="w-4 h-4 text-accent inline mr-2" />
                The system will capture multiple angles to create a robust face embedding. Ensure good lighting and face the camera directly.
              </p>
            </div>
            <button onClick={() => { setStep(1); startCamera(); }} className="btn-primary w-full py-3">
              Start Face Capture <ArrowRight className="w-5 h-5 inline ml-2" />
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Capture: {angles[capturedImages.length]}</h3>
              <span className="text-sm text-white/50">{capturedImages.length}/{angles.length} captured</span>
            </div>
            <div className="relative aspect-video bg-black/40 rounded-2xl overflow-hidden">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              {/* Face Guide */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-64 border-2 border-accent/50 rounded-3xl" />
              </div>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                <button onClick={capture} className="btn-primary flex items-center gap-2">
                  <Camera className="w-5 h-5" /> Capture {angles[capturedImages.length]}
                </button>
              </div>
            </div>
            {/* Progress */}
            <div className="flex gap-2">
              {angles.map((a, i) => (
                <div key={a} className={`flex-1 h-2 rounded-full ${i < capturedImages.length ? 'bg-success' : 'bg-white/10'}`} />
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Review Captured Images</h3>
            <div className="grid grid-cols-5 gap-3">
              {angles.map((angle, i) => (
                <div key={angle} className="aspect-square glass-card flex flex-col items-center justify-center gap-2">
                  <CheckCircle className="w-8 h-8 text-success" />
                  <span className="text-xs text-white/50">{angle}</span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-success/10 border border-success/20">
              <p className="text-sm text-white/70">
                <CheckCircle className="w-4 h-4 text-success inline mr-2" />
                Quality check passed! All images meet the minimum quality threshold. Face embeddings will be encrypted with AES-256.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setStep(0); setCapturedImages([]); }} className="btn-secondary flex-1 py-3">Restart</button>
              <button onClick={() => { setStep(0); setCapturedImages([]); }} className="btn-primary flex-1 py-3">
                <Fingerprint className="w-5 h-5 inline mr-2" /> Submit Enrollment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// FACE RECOGNITION PAGE
// ============================================
function FaceRecognitionPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [detections, setDetections] = useState([
    { name: 'Alice Johnson', confidence: 0.96, role: 'Employee', time: 'Just now' },
    { name: 'Bob Smith', confidence: 0.89, role: 'Faculty', time: '2 min ago' },
    { name: 'Unknown Person', confidence: 0, role: 'Unknown', time: '5 min ago' },
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Camera Feed */}
        <div className="glass-card p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <ScanFace className="w-5 h-5 text-accent" /> Live Recognition
            </h3>
            <button onClick={() => setActive(!active)}
              className={`btn-primary py-2 px-4 text-sm flex items-center gap-2 ${active ? 'bg-danger' : ''}`}>
              {active ? <><Video className="w-4 h-4" /> Stop</> : <><Video className="w-4 h-4" /> Start Camera</>}
            </button>
          </div>
          <div className="relative aspect-video bg-black/40 rounded-2xl overflow-hidden">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            {/* Simulated Detection Box */}
            {active && (
              <div className="absolute top-1/4 left-1/3 w-32 h-40 border-2 border-success rounded-lg">
                <div className="absolute -top-7 left-0 bg-success text-white text-xs px-2 py-0.5 rounded">
                  Alice Johnson 96%
                </div>
              </div>
            )}
            {/* Status */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${active ? 'bg-danger animate-pulse' : 'bg-white/30'}`} />
              <span className="text-xs text-white/70">{active ? 'RECOGNIZING' : 'STANDBY'}</span>
            </div>
          </div>
        </div>

        {/* Recognition Log */}
        <div className="glass-card p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Recognition Log</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {detections.map((det, i) => (
              <div key={i} className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] transition-all">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    det.name === 'Unknown Person' ? 'bg-danger/20' : 'bg-success/20'
                  }`}>
                    {det.name === 'Unknown Person' ? <AlertTriangle className="w-5 h-5 text-danger" /> :
                      <CheckCircle className="w-5 h-5 text-success" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{det.name}</p>
                    <p className="text-xs text-white/50">{det.role} • {det.time}</p>
                  </div>
                  {det.confidence > 0 && (
                    <span className="text-xs text-accent font-mono">{(det.confidence * 100).toFixed(0)}%</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recognition Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Recognized', value: '42', color: 'success', icon: CheckCircle },
          { label: 'Unknown', value: '3', color: 'danger', icon: AlertTriangle },
          { label: 'Avg Confidence', value: '94.2%', color: 'accent', icon: TrendingUp },
          { label: 'Processing Time', value: '87ms', color: 'primary', icon: Zap },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="glass-card p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-${s.color}/20 flex items-center justify-center`}>
                <Icon className={`w-5 h-5 text-${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-white/50">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// ANALYTICS PAGE
// ============================================
function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Attendance Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Daily Attendance (Last 7 Days)</h3>
          <div className="flex items-end justify-between gap-2 h-48">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
              const present = 60 + Math.random() * 40;
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex flex-col justify-end" style={{ height: '100%' }}>
                    <div className="w-full bg-gradient-to-t from-primary to-accent rounded-t-lg" style={{ height: `${present}%` }} />
                  </div>
                  <span className="text-xs text-white/50">{day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Trends */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Monthly Attendance Trends</h3>
          <div className="space-y-3">
            {['January', 'February', 'March', 'April', 'May', 'June'].map((month, i) => {
              const rate = 75 + Math.random() * 20;
              return (
                <div key={month} className="flex items-center gap-3">
                  <span className="text-sm text-white/50 w-20">{month}</span>
                  <div className="flex-1 h-6 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-end pr-2"
                      style={{ width: `${rate}%` }}>
                      <span className="text-xs text-white font-medium">{rate.toFixed(0)}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Department Stats */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Department-wise Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['Engineering', 'Marketing', 'Security', 'HR', 'Computer Science', 'Administration'].map((dept) => {
            const rate = 70 + Math.random() * 25;
            return (
              <div key={dept} className="p-4 rounded-xl bg-white/[0.03]">
                <p className="text-sm text-white/50 mb-2">{dept}</p>
                <p className="text-2xl font-bold text-white mb-2">{rate.toFixed(0)}%</p>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${rate}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================
// NOTIFICATIONS PAGE
// ============================================
function NotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications);

  const iconMap = {
    attendance: { icon: CheckCircle, color: 'success' },
    unknown: { icon: AlertTriangle, color: 'danger' },
    alert: { icon: AlertCircle, color: 'warning' },
    info: { icon: Bell, color: 'accent' },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">All Notifications</h3>
        <button onClick={() => setNotifications(notifications.map(n => ({ ...n, read: true })))}
          className="btn-secondary py-2 px-4 text-sm flex items-center gap-2">
          <Check className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((notif) => {
          const config = iconMap[notif.type];
          const Icon = config.icon;
          return (
            <div key={notif.id} className={`glass-card p-4 flex items-start gap-4 ${!notif.read ? 'border-l-4 border-l-accent' : ''}`}>
              <div className={`w-10 h-10 rounded-xl bg-${config.color}/20 flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 text-${config.color}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-white">{notif.title}</p>
                  <span className="text-xs text-white/40">{notif.time}</span>
                </div>
                <p className="text-sm text-white/60 mt-1">{notif.message}</p>
              </div>
              {!notif.read && <span className="w-2 h-2 bg-accent rounded-full flex-shrink-0 mt-2" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// SETTINGS PAGE
// ============================================
function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">System Settings</h3>
        <div className="space-y-4">
          {[
            { label: 'Face Recognition Threshold', value: '0.68', desc: 'Minimum confidence for face matching' },
            { label: 'Anti-Spoofing', value: 'Enabled', desc: 'Detect printed photos and screen replays' },
            { label: 'Auto Attendance', value: 'Enabled', desc: 'Automatically mark attendance on recognition' },
            { label: 'Email Notifications', value: 'Enabled', desc: 'Send alerts via email' },
            { label: 'SMS Notifications', value: 'Disabled', desc: 'Send alerts via SMS (Twilio)' },
            { label: 'Data Encryption', value: 'AES-256', desc: 'Encrypt face embeddings at rest' },
          ].map((setting, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03]">
              <div>
                <p className="font-medium text-white">{setting.label}</p>
                <p className="text-xs text-white/50 mt-1">{setting.desc}</p>
              </div>
              <span className="badge bg-accent/20 text-accent">{setting.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================
// DEPARTMENTS PAGE
// ============================================
function DepartmentsPage() {
  const departments = [
    { name: 'Engineering', head: 'Dr. Alan Turing', members: 320, attendance: 92, color: 'primary' },
    { name: 'Computer Science', head: 'Dr. Grace Hopper', members: 280, attendance: 88, color: 'accent' },
    { name: 'Human Resources', head: 'Diana Prince', members: 45, attendance: 95, color: 'success' },
    { name: 'Marketing', head: 'Eve Wilson', members: 60, attendance: 78, color: 'warning' },
    { name: 'Security', head: 'Frank Miller', members: 30, attendance: 98, color: 'danger' },
    { name: 'Administration', head: 'Admin Office', members: 50, attendance: 90, color: 'primary' },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept, i) => (
          <motion.div key={dept.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-xl bg-${dept.color}/20 flex items-center justify-center`}>
                <Shield className={`w-6 h-6 text-${dept.color}`} />
              </div>
              <div>
                <h4 className="font-semibold text-white">{dept.name}</h4>
                <p className="text-xs text-white/50">Head: {dept.head}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/50">Members</span><span className="text-white">{dept.members}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Attendance</span>
                <span className={dept.attendance >= 85 ? 'text-success' : 'text-warning'}>{dept.attendance}%</span>
              </div>
            </div>
            <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className={`h-full bg-${dept.color} rounded-full`} style={{ width: `${dept.attendance}%` }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// FACULTY PAGE
// ============================================
function FacultyPage() {
  const faculty = mockUsers.filter(u => u.role === 'Faculty' || u.role === 'HR');
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {faculty.map((f, i) => (
          <motion.div key={f.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center">
                <span className="text-white font-bold">{f.name.charAt(0)}</span>
              </div>
              <div>
                <p className="font-semibold text-white">{f.name}</p>
                <p className="text-xs text-white/50">{f.email}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/50">Department</span><span className="text-white">{f.department}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Attendance</span>
                <span className={f.attendance >= 75 ? 'text-success' : 'text-warning'}>{f.attendance}%</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
              <span className={`badge ${f.enrolled ? 'bg-accent/20 text-accent' : 'bg-white/10 text-white/50'}`}>
                <Fingerprint className="w-3 h-3" /> {f.enrolled ? 'Enrolled' : 'Not Enrolled'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// STUDENTS PAGE
// ============================================
function StudentsPage() {
  const students = mockUsers.filter(u => u.role === 'Student');
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {students.map((s, i) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-warning to-primary flex items-center justify-center">
                <span className="text-white font-bold">{s.name.charAt(0)}</span>
              </div>
              <div>
                <p className="font-semibold text-white">{s.name}</p>
                <p className="text-xs text-white/50">{s.email}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/50">Department</span><span className="text-white">{s.department}</span></div>
              <div className="flex justify-between"><span className="text-white/50">Attendance</span>
                <span className={s.attendance >= 75 ? 'text-success' : 'text-warning'}>{s.attendance}%</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
              <span className={`badge ${s.enrolled ? 'bg-accent/20 text-accent' : 'bg-white/10 text-white/50'}`}>
                <Fingerprint className="w-3 h-3" /> {s.enrolled ? 'Enrolled' : 'Not Enrolled'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// REPORTS PAGE
// ============================================
function ReportsPage() {
  const reports = [
    { name: 'Daily Attendance Report', date: '2026-07-31', type: 'Daily', icon: Calendar, color: 'primary' },
    { name: 'Weekly Summary', date: '2026-07-28', type: 'Weekly', icon: BarChart3, color: 'accent' },
    { name: 'Monthly Analysis', date: '2026-07-01', type: 'Monthly', icon: TrendingUp, color: 'success' },
    { name: 'Department Report', date: '2026-07-31', type: 'Department', icon: Shield, color: 'warning' },
    { name: 'Recognition Report', date: '2026-07-31', type: 'AI', icon: ScanFace, color: 'danger' },
    { name: 'Security Alert Report', date: '2026-07-30', type: 'Security', icon: AlertTriangle, color: 'danger' },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((r, i) => {
          const Icon = r.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl bg-${r.color}/20 flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 text-${r.color}`} />
                </div>
                <div>
                  <h4 className="font-semibold text-white text-sm">{r.name}</h4>
                  <p className="text-xs text-white/50">{r.date}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button className="btn-secondary flex-1 py-2 text-sm flex items-center justify-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> View
                </button>
                <button className="btn-primary py-2 px-3 text-sm flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// PROFILE PAGE
// ============================================
function ProfilePage({ user }: { user: AuthUser | null }) {
  if (!user) return null;
  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <User className="w-12 h-12 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{user.name}</h2>
            <p className="text-sm text-white/50">{user.email}</p>
            <span className="badge bg-accent/20 text-accent mt-2 capitalize">{user.role}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white/[0.03]">
            <p className="text-xs text-white/50">User ID</p>
            <p className="text-sm text-white font-mono mt-1">{user.id}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03]">
            <p className="text-xs text-white/50">Department</p>
            <p className="text-sm text-white mt-1">{user.department}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03]">
            <p className="text-xs text-white/50">Role</p>
            <p className="text-sm text-white capitalize mt-1">{user.role}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03]">
            <p className="text-xs text-white/50">JWT Token</p>
            <p className="text-xs text-white/50 font-mono mt-1 truncate">{user.token?.substring(0, 40)}...</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// MAIN APP
// ============================================
export default function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [activePage, setActivePage] = useState('dashboard');

  // Restore session from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token');
    const savedUser = localStorage.getItem('auth_user');
    if (savedToken && savedUser) {
      try { setAuthUser(JSON.parse(savedUser)); } catch {}
    }
  }, []);

  if (!authUser) {
    return <LoginPage onLogin={(user) => setAuthUser(user)} />;
  }

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setAuthUser(null);
    setActivePage('dashboard');
  };

  const pageTitles: Record<string, string> = {
    dashboard: 'Dashboard', users: 'Users', attendance: 'Attendance',
    cameras: 'Camera Manager', enrollment: 'Face Enrollment', recognition: 'Live Recognition',
    analytics: 'Analytics', notifications: 'Notifications', settings: 'Settings',
    departments: 'Departments', faculty: 'Faculty', students: 'Students',
    reports: 'Reports', profile: 'Profile',
  };

  return (
    <div className="min-h-screen">
      <Sidebar activePage={activePage} setActivePage={setActivePage} onLogout={handleLogout} />
      <div className="ml-64">
        <Header title={pageTitles[activePage] || 'Dashboard'} user={authUser} onLogout={handleLogout} />
        <main className="p-6">
          <AnimatePresence mode="wait">
            <motion.div key={activePage} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {activePage === 'dashboard' && <DashboardPage />}
              {activePage === 'users' && <UsersPage />}
              {activePage === 'attendance' && <AttendancePage />}
              {activePage === 'cameras' && <CamerasPage />}
              {activePage === 'enrollment' && <FaceEnrollmentPage />}
              {activePage === 'recognition' && <FaceRecognitionPage />}
              {activePage === 'analytics' && <AnalyticsPage />}
              {activePage === 'notifications' && <NotificationsPage />}
              {activePage === 'departments' && <DepartmentsPage />}
              {activePage === 'faculty' && <FacultyPage />}
              {activePage === 'students' && <StudentsPage />}
              {activePage === 'reports' && <ReportsPage />}
              {activePage === 'profile' && <ProfilePage user={authUser} />}
              {activePage === 'settings' && <SettingsPage />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}