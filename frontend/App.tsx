import { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import PeopleManagement from './components/PeopleManagement';
import FaceRecognition from './components/FaceRecognition';
import AttendanceModule from './components/AttendanceModule';
import ModuleView from './components/ModuleView';
import { isAuthenticated, getCurrentUser, logout, ROLE_LABELS, ROLE_COLORS, ROLE_ICONS } from './utils/api';
import { UserRole, SystemType, NavItem } from './types';

// ============ College System Nav Items ============

const COLLEGE_NAV_ITEMS: NavItem[] = [
  // Main
  { id: 'dashboard', label: 'Dashboard', icon: '📊', category: 'main' },
  { id: 'reports', label: 'Reports & Analytics', icon: '📈', category: 'main', roles: ['admin', 'super_admin'] },

  // Academic
  { id: 'students', label: 'Student Management', icon: '🎓', category: 'academic', roles: ['admin', 'super_admin', 'faculty'] },
  { id: 'faculty', label: 'Faculty Management', icon: '👨‍🏫', category: 'academic', roles: ['admin', 'super_admin'] },
  { id: 'departments', label: 'Departments', icon: '🏛️', category: 'academic' },
  { id: 'courses', label: 'Courses & Subjects', icon: '📚', category: 'academic', roles: ['admin', 'super_admin', 'faculty'] },
  { id: 'exams', label: 'Examinations', icon: '📝', category: 'academic', roles: ['admin', 'super_admin', 'faculty'] },
  { id: 'results', label: 'Results & Grades', icon: '🏅', category: 'academic', roles: ['admin', 'super_admin', 'faculty', 'student'] },

  // Management
  { id: 'attendance', label: 'Attendance Management', icon: '✅', category: 'management' },
  { id: 'fees', label: 'Fee Management', icon: '💰', category: 'management', roles: ['admin', 'super_admin', 'accountant'] },
  { id: 'scholarships', label: 'Scholarships', icon: '🏆', category: 'management', roles: ['admin', 'super_admin', 'accountant'] },
  { id: 'library', label: 'Library', icon: '📖', category: 'management', roles: ['admin', 'super_admin', 'librarian'] },
  { id: 'hostel', label: 'Hostel Management', icon: '🏠', category: 'management', roles: ['admin', 'super_admin', 'hostel_warden'] },
  { id: 'transport', label: 'Transport', icon: '🚌', category: 'management', roles: ['admin', 'super_admin', 'transport_manager'] },
  { id: 'notices', label: 'Notices & Announcements', icon: '📢', category: 'management' },

  // AI Face Recognition
  { id: 'face-enrollment', label: 'AI Face Enrollment', icon: '🤖', category: 'ai', roles: ['admin', 'super_admin'] },
  { id: 'face-attendance', label: 'Face Recognition Attendance', icon: '📷', category: 'ai' },
  { id: 'live-camera', label: 'Live Camera Attendance', icon: '🎥', category: 'ai', roles: ['admin', 'super_admin', 'faculty'] },
  { id: 'attendance-reports', label: 'Attendance Reports', icon: '📋', category: 'ai', roles: ['admin', 'super_admin', 'faculty'] },

  // Portal
  { id: 'my-profile', label: 'My Profile', icon: '👤', category: 'portal' },
  { id: 'my-attendance', label: 'My Attendance', icon: '📅', category: 'portal' },
  { id: 'my-fees', label: 'My Fees', icon: '💳', category: 'portal', roles: ['student', 'parent'] },

  // System
  { id: 'notifications', label: 'Notifications', icon: '🔔', category: 'system' },
  { id: 'users', label: 'User Management', icon: '⚙️', category: 'system', roles: ['admin', 'super_admin'] },
  { id: 'settings', label: 'Settings', icon: '🔧', category: 'system', roles: ['admin', 'super_admin'] },
];

// ============ HR System Nav Items ============

const HR_NAV_ITEMS: NavItem[] = [
  // Main
  { id: 'dashboard', label: 'Dashboard', icon: '📊', category: 'main' },
  { id: 'reports', label: 'Reports & Analytics', icon: '📈', category: 'main', roles: ['super_admin', 'hr_manager'] },

  // People
  { id: 'employees', label: 'Employee Management', icon: '👥', category: 'people', roles: ['super_admin', 'hr_manager'] },
  { id: 'hr-management', label: 'HR Management', icon: '🛡️', category: 'people', roles: ['super_admin', 'hr_manager'] },
  { id: 'departments', label: 'Departments', icon: '🏛️', category: 'people', roles: ['super_admin', 'hr_manager'] },
  { id: 'designations', label: 'Designations', icon: '🏷️', category: 'people', roles: ['super_admin', 'hr_manager'] },
  { id: 'profiles', label: 'Employee Profiles', icon: '👤', category: 'people' },

  // HR Operations
  { id: 'attendance', label: 'Attendance Management', icon: '✅', category: 'hr' },
  { id: 'leaves', label: 'Leave Management', icon: '🌴', category: 'hr' },
  { id: 'payroll', label: 'Payroll Overview', icon: '💰', category: 'hr', roles: ['super_admin', 'hr_manager'] },
  { id: 'recruitment', label: 'Recruitment & Onboarding', icon: '🎯', category: 'hr', roles: ['super_admin', 'hr_manager'] },
  { id: 'performance', label: 'Performance Management', icon: '🏆', category: 'hr', roles: ['super_admin', 'hr_manager'] },
  { id: 'shifts', label: 'Shift & Schedule', icon: '⏰', category: 'hr', roles: ['super_admin', 'hr_manager'] },
  { id: 'announcements', label: 'Announcements', icon: '📢', category: 'hr' },

  // AI Face Recognition
  { id: 'face-enrollment', label: 'AI Face Enrollment', icon: '🤖', category: 'ai', roles: ['super_admin', 'hr_manager'] },
  { id: 'face-attendance', label: 'Face Recognition Attendance', icon: '📷', category: 'ai' },
  { id: 'live-camera', label: 'Live Camera Attendance', icon: '🎥', category: 'ai', roles: ['super_admin', 'hr_manager'] },
  { id: 'attendance-reports', label: 'Attendance Reports', icon: '📋', category: 'ai', roles: ['super_admin', 'hr_manager'] },

  // System
  { id: 'notifications', label: 'Notifications', icon: '🔔', category: 'system' },
  { id: 'users', label: 'User Management', icon: '⚙️', category: 'system', roles: ['super_admin'] },
  { id: 'settings', label: 'Settings', icon: '🔧', category: 'system', roles: ['super_admin', 'hr_manager'] },
];

const COLLEGE_CATEGORY_LABELS: Record<string, string> = {
  main: 'Main',
  academic: 'Academic',
  management: 'Management',
  ai: 'AI Face Recognition',
  portal: 'My Portal',
  system: 'System',
};

const HR_CATEGORY_LABELS: Record<string, string> = {
  main: 'Main',
  people: 'People Management',
  hr: 'HR Operations',
  ai: 'AI Face Recognition',
  system: 'System',
};

export default function App() {
  const [authed, setAuthed] = useState(isAuthenticated());
  const [activeModule, setActiveModule] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, []);

  const user = getCurrentUser();
  const system: SystemType = user?.system || 'hr';
  const isCollege = system === 'college';

  const NAV_ITEMS = isCollege ? COLLEGE_NAV_ITEMS : HR_NAV_ITEMS;
  const CATEGORY_LABELS = isCollege ? COLLEGE_CATEGORY_LABELS : HR_CATEGORY_LABELS;

  const handleLoginSuccess = () => {
    setAuthed(true);
    setActiveModule('dashboard');
  };

  const handleLogout = () => {
    logout();
    setAuthed(false);
  };

  // Filter nav items based on role
  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    return user && item.roles.includes(user.role);
  });

  // Group nav items by category
  const groupedNav: Record<string, NavItem[]> = {};
  visibleNavItems.forEach((item) => {
    if (!groupedNav[item.category]) groupedNav[item.category] = [];
    groupedNav[item.category].push(item);
  });

  // Role-based default module
  useEffect(() => {
    if (user) {
      if (user.role === 'employee' || user.role === 'student') {
        setActiveModule(isCollege ? 'my-profile' : 'profiles');
      } else {
        setActiveModule('dashboard');
      }
    }
  }, [authed]);

  if (!authed) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <Dashboard darkMode={darkMode} onNavigate={setActiveModule} />;
      case 'employees':
      case 'hr-management':
        return <PeopleManagement type={activeModule === 'employees' ? 'employee' : 'hr'} darkMode={darkMode} />;
      case 'students':
        return <PeopleManagement type="student" darkMode={darkMode} />;
      case 'faculty':
        return <PeopleManagement type="faculty" darkMode={darkMode} />;
      case 'face-enrollment':
      case 'face-attendance':
      case 'live-camera':
        return <FaceRecognition mode={activeModule} darkMode={darkMode} />;
      case 'attendance-reports':
        return <AttendanceModule mode="reports" darkMode={darkMode} />;
      default:
        return <ModuleView moduleId={activeModule} darkMode={darkMode} />;
    }
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule);
  const systemLabel = isCollege ? 'College Manage' : 'HR Manage';
  const systemSubLabel = isCollege ? 'Academic System' : 'Pro System';
  const systemBadge = isCollege ? '🎓' : '🏢';

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-white to-slate-100'} transition-colors duration-300`}>
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed top-0 left-0 h-full z-50 transition-all duration-300 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } ${sidebarCollapsed ? 'w-20' : 'w-72'}`}
        >
          <div className={`h-full ${darkMode ? 'bg-slate-900/80 border-white/10' : 'bg-white/80 border-slate-200'} backdrop-blur-xl border-r flex flex-col`}>
            {/* Logo */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${isCollege ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-gradient-to-br from-blue-500 to-cyan-500'} flex items-center justify-center shadow-lg ${isCollege ? 'shadow-indigo-500/30' : 'shadow-blue-500/30'} flex-shrink-0`}>
                  <span className="text-xl">{systemBadge}</span>
                </div>
                {!sidebarCollapsed && (
                  <div>
                    <h1 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{systemLabel}</h1>
                    <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{systemSubLabel}</p>
                  </div>
                )}
              </div>
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className={`hidden lg:block p-1.5 rounded-lg ${darkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarCollapsed ? 'M13 5l7 7-7 7M5 5l7 7-7 7' : 'M11 19l-7-7 7-7M19 19l-7-7 7-7'} />
                </svg>
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-4 px-2">
              {Object.entries(groupedNav).map(([category, items]) => (
                <div key={category} className="mb-4">
                  {!sidebarCollapsed && (
                    <h3 className={`px-3 mb-2 text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                      {CATEGORY_LABELS[category]}
                    </h3>
                  )}
                  <div className="space-y-1">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveModule(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
                          activeModule === item.id
                            ? isCollege
                              ? 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-lg shadow-indigo-500/30'
                              : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                            : darkMode
                            ? 'text-slate-300 hover:bg-white/5 hover:text-white'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        } ${sidebarCollapsed ? 'justify-center' : ''}`}
                        title={sidebarCollapsed ? item.label : ''}
                      >
                        <span className="text-lg flex-shrink-0">{item.icon}</span>
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </nav>

            {/* User Info */}
            <div className={`p-3 border-t ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
              <div className={`flex items-center gap-3 p-2 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${user ? ROLE_COLORS[user.role] : 'from-blue-500 to-cyan-500'} flex items-center justify-center text-lg flex-shrink-0`}>
                  {user ? ROLE_ICONS[user.role] : '👤'}
                </div>
                {!sidebarCollapsed && (
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>{user?.name}</p>
                    <p className={`text-xs truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{user ? ROLE_LABELS[user.role] : ''}</p>
                  </div>
                )}
                {!sidebarCollapsed && (
                  <button
                    onClick={handleLogout}
                    className={`p-1.5 rounded-lg ${darkMode ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-red-50 text-red-500'}`}
                    title="Logout"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'}`}>
          {/* Header */}
          <header className={`sticky top-0 z-30 ${darkMode ? 'bg-slate-900/80 border-white/10' : 'bg-white/80 border-slate-200'} backdrop-blur-xl border-b`}>
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className={`lg:hidden p-2 rounded-lg ${darkMode ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <div>
                  <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {currentNav?.icon} {currentNav?.label || 'Dashboard'}
                  </h2>
                  <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Search */}
                <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                  <svg className={`w-4 h-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search..."
                    className={`bg-transparent text-sm w-40 focus:outline-none ${darkMode ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'}`}
                  />
                </div>

                {/* Notifications */}
                <button className={`relative p-2 rounded-xl ${darkMode ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                {/* Dark Mode Toggle */}
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`p-2 rounded-xl ${darkMode ? 'hover:bg-white/10 text-amber-400' : 'hover:bg-slate-100 text-slate-600'}`}
                >
                  {darkMode ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  )}
                </button>

                {/* User Avatar */}
                <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                  <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${user ? ROLE_COLORS[user.role] : 'from-blue-500 to-cyan-500'} flex items-center justify-center text-sm`}>
                    {user ? ROLE_ICONS[user.role] : '👤'}
                  </div>
                  <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{user?.name?.split(' ')[0]}</span>
                </div>
              </div>
            </div>
          </header>

          {/* Module Content */}
          <main className="p-4 lg:p-6">
            {renderModule()}
          </main>

          {/* Footer */}
          <footer className={`py-4 px-6 text-center border-t ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
            <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              © 2026 {isCollege ? 'College Management System' : 'HR Management Pro'} • {isCollege ? 'Academic Administration with AI Face Recognition' : 'Enterprise Employee Management with AI Face Recognition'} • Built with React, Vite & Tailwind CSS
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
