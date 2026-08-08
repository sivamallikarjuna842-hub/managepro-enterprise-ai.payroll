import { useState } from 'react';
import {
  getDemoDashboardStats,
  getDemoActivities,
  getAttendanceChartData,
  getDepartmentChartData,
  getFeeCollectionChartData,
  getDemoNotices,
  getDemoEvents,
  getDemoExams,
  getCurrentUser,
} from '../utils/api';
import { ChartData, SystemType } from '../types';

interface DashboardProps {
  darkMode: boolean;
  onNavigate: (module: string) => void;
}

// ============ Chart Components ============

function BarChart({ data, darkMode }: { data: ChartData[]; darkMode: boolean }) {
  const maxValue = Math.max(...data.map((d) => d.value));
  return (
    <div className="flex items-end justify-between gap-2 h-48 pt-4">
      {data.map((item, i) => (
        <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
          <div className="w-full flex flex-col items-center justify-end h-full">
            <span className={`text-xs font-semibold mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{item.value}{item.label.includes('Engineering') || item.label.includes('HR') || item.label.includes('Sales') ? '' : '%'}</span>
            <div
              className="w-full rounded-t-lg transition-all duration-500 hover:opacity-80"
              style={{
                height: `${(item.value / maxValue) * 100}%`,
                background: `linear-gradient(to top, ${item.color}, ${item.color}99)`,
                animationDelay: `${i * 100}ms`,
              }}
            />
          </div>
          <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ data, darkMode }: { data: ChartData[]; darkMode: boolean }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let cumulativePercent = 0;

  return (
    <div className="flex items-center gap-6">
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="40" fill="none" stroke={darkMode ? '#1e293b' : '#e2e8f0'} strokeWidth="12" />
          {data.map((item) => {
            const percent = (item.value / total) * 100;
            const dashArray = `${percent} ${100 - percent}`;
            const dashOffset = -cumulativePercent;
            cumulativePercent += percent;
            return (
              <circle
                key={item.label}
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke={item.color}
                strokeWidth="12"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{total}</span>
          <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Total</span>
        </div>
      </div>
      <div className="space-y-2">
        {data.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
            <span className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{item.label}</span>
            <span className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LineChart({ data, darkMode }: { data: ChartData[]; darkMode: boolean }) {
  const maxValue = Math.max(...data.map((d) => d.value));
  const minValue = Math.min(...data.map((d) => d.value));
  const range = maxValue - minValue || 1;
  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * 100,
    y: 100 - ((d.value - minValue) / range) * 80 - 10,
  }));
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L 100 100 L 0 100 Z`;

  return (
    <div className="relative h-48">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#lineGradient)" />
        <path d={pathD} fill="none" stroke="#3b82f6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="1.5" fill="#3b82f6" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="flex justify-between mt-2">
        {data.map((d) => (
          <span key={d.label} className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

// ============ Stat Card ============

function StatCard({ icon, label, value, trend, color, darkMode, onClick }: {
  icon: string;
  label: string;
  value: string | number;
  trend?: string;
  color: string;
  darkMode: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-5 rounded-2xl backdrop-blur-xl border transition-all hover:scale-[1.02] hover:shadow-xl ${
        darkMode ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white/60 border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-2xl shadow-lg`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${darkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600'}`}>
            ↑ {trend}
          </span>
        )}
      </div>
      <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{value}</h3>
      <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
    </button>
  );
}

// ============ Glass Card ============

function GlassCard({ children, darkMode, className = '' }: { children: React.ReactNode; darkMode: boolean; className?: string }) {
  return (
    <div className={`p-5 rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'} ${className}`}>
      {children}
    </div>
  );
}

// ============ Main Dashboard ============

export default function Dashboard({ darkMode, onNavigate }: DashboardProps) {
  const user = getCurrentUser();
  const system: SystemType = user?.system || 'hr';
  const isCollege = system === 'college';

  const stats = getDemoDashboardStats(system);
  const activities = getDemoActivities(system);
  const attendanceChart = getAttendanceChartData();
  const departmentChart = getDepartmentChartData();
  const feeChart = getFeeCollectionChartData();
  const notices = getDemoNotices();
  const events = getDemoEvents();
  const exams = getDemoExams();

  const collegeQuickActions = [
    { icon: '🤖', label: 'Face Attendance', module: 'face-attendance', color: 'from-blue-500 to-cyan-500' },
    { icon: '🎓', label: 'Add Student', module: 'students', color: 'from-emerald-500 to-teal-500' },
    { icon: '👨‍🏫', label: 'Add Faculty', module: 'faculty', color: 'from-violet-500 to-purple-500' },
    { icon: '📝', label: 'New Notice', module: 'notices', color: 'from-amber-500 to-orange-500' },
    { icon: '💰', label: 'Collect Fee', module: 'fees', color: 'from-green-500 to-emerald-500' },
    { icon: '📅', label: 'Schedule Exam', module: 'exams', color: 'from-pink-500 to-rose-500' },
  ];

  const hrQuickActions = [
    { icon: '🤖', label: 'Face Attendance', module: 'face-attendance', color: 'from-blue-500 to-cyan-500' },
    { icon: '👥', label: 'Add Employee', module: 'employees', color: 'from-emerald-500 to-teal-500' },
    { icon: '💰', label: 'Process Payroll', module: 'payroll', color: 'from-green-500 to-emerald-500' },
    { icon: '🎯', label: 'Post Job', module: 'recruitment', color: 'from-amber-500 to-orange-500' },
    { icon: '🏆', label: 'New Review', module: 'performance', color: 'from-violet-500 to-purple-500' },
    { icon: '📢', label: 'Announcement', module: 'announcements', color: 'from-pink-500 to-rose-500' },
  ];

  const quickActions = isCollege ? collegeQuickActions : hrQuickActions;

  const activityIcons: Record<string, string> = {
    attendance: '✅',
    admission: '🎓',
    fee: '💰',
    exam: '📝',
    event: '📅',
    alert: '⚠️',
    hire: '👥',
    leave: '🌴',
    payroll: '💵',
    review: '🏆',
    announcement: '📢',
  };

  // ============ College Dashboard ============
  if (isCollege) {
    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 p-6 shadow-xl">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute -top-10 -right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan-300 rounded-full blur-3xl"></div>
          </div>
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ').slice(-1)[0]}! 👋</h2>
              <p className="text-blue-100 mt-1">Here's what's happening at your college today</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => onNavigate('face-attendance')}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl text-white font-medium transition-all border border-white/20"
              >
                🤖 Start Face Attendance
              </button>
              <button
                onClick={() => onNavigate('students')}
                className="px-4 py-2 bg-white text-blue-600 hover:bg-blue-50 rounded-xl font-medium transition-all"
              >
                Manage Students
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <StatCard icon="🎓" label="Total Students" value={stats.totalStudents?.toLocaleString() || '0'} trend="12%" color="from-blue-500 to-cyan-500" darkMode={darkMode} onClick={() => onNavigate('students')} />
          <StatCard icon="👨‍🏫" label="Total Faculty" value={stats.totalFaculty || 0} trend="5%" color="from-emerald-500 to-teal-500" darkMode={darkMode} onClick={() => onNavigate('faculty')} />
          <StatCard icon="🏛️" label="Departments" value={stats.totalDepartments || 0} color="from-violet-500 to-purple-500" darkMode={darkMode} onClick={() => onNavigate('departments')} />
          <StatCard icon="📚" label="Courses" value={stats.totalCourses || 0} color="from-amber-500 to-orange-500" darkMode={darkMode} onClick={() => onNavigate('courses')} />
          <StatCard icon="✅" label="Today's Attendance" value={stats.todayAttendance?.toLocaleString() || '0'} trend={`${stats.attendanceRate || 0}%`} color="from-green-500 to-emerald-500" darkMode={darkMode} onClick={() => onNavigate('attendance-reports')} />
          <StatCard icon="🤖" label="Face Recognition" value={`${stats.faceRecognitionAccuracy || 0}%`} trend="2%" color="from-cyan-500 to-blue-500" darkMode={darkMode} onClick={() => onNavigate('face-attendance')} />
          <StatCard icon="📝" label="New Admissions" value={stats.newAdmissions || 0} trend="18%" color="from-pink-500 to-rose-500" darkMode={darkMode} onClick={() => onNavigate('students')} />
          <StatCard icon="💰" label="Fee Collection" value={`₹${((stats.feeCollection || 0) / 1000000).toFixed(1)}M`} trend="8%" color="from-indigo-500 to-blue-500" darkMode={darkMode} onClick={() => onNavigate('fees')} />
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-3 gap-4">
          <GlassCard darkMode={darkMode} className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Weekly Attendance Trend</h3>
                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Face recognition attendance rate</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                Avg: {stats.attendanceRate || 0}%
              </div>
            </div>
            <LineChart data={attendanceChart} darkMode={darkMode} />
          </GlassCard>

          <GlassCard darkMode={darkMode}>
            <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Fee Collection</h3>
            <DonutChart data={feeChart} darkMode={darkMode} />
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex justify-between text-sm">
                <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Pending</span>
                <span className={`font-semibold ${darkMode ? 'text-red-400' : 'text-red-600'}`}>₹{((stats.pendingFees || 0) / 100000).toFixed(1)}L</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Department Chart + Quick Actions */}
        <div className="grid lg:grid-cols-3 gap-4">
          <GlassCard darkMode={darkMode}>
            <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Students by Department</h3>
            <BarChart data={departmentChart} darkMode={darkMode} />
          </GlassCard>

          <GlassCard darkMode={darkMode} className="lg:col-span-2">
            <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>⚡ Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  onClick={() => onNavigate(action.module)}
                  className={`p-4 rounded-xl border transition-all hover:scale-105 ${darkMode ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white/40 border-slate-200 hover:border-slate-300'}`}
                >
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center text-xl mb-2 shadow-lg`}>
                    {action.icon}
                  </div>
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{action.label}</p>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Recent Activities + Notices */}
        <div className="grid lg:grid-cols-2 gap-4">
          <GlassCard darkMode={darkMode}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Recent Activities</h3>
              <button className={`text-xs ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'}`}>View All</button>
            </div>
            <div className="space-y-3">
              {activities.map((activity) => (
                <div key={activity.id} className={`flex items-start gap-3 p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center text-lg flex-shrink-0">
                    {activityIcons[activity.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{activity.message}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{activity.timestamp}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10 text-slate-400' : 'bg-slate-200 text-slate-600'}`}>{activity.user}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard darkMode={darkMode}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>📢 Notices & Announcements</h3>
              <button onClick={() => onNavigate('notices')} className={`text-xs ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'}`}>View All</button>
            </div>
            <div className="space-y-3">
              {notices.map((notice) => (
                <div key={notice.id} className={`p-3 rounded-xl border-l-4 ${
                  notice.priority === 'urgent' ? 'border-red-500' : notice.priority === 'high' ? 'border-amber-500' : 'border-blue-500'
                } ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{notice.title}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${
                      notice.priority === 'urgent' ? 'bg-red-500/20 text-red-400' : notice.priority === 'high' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {notice.priority}
                    </span>
                  </div>
                  <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{notice.content}</p>
                  <p className={`text-xs mt-2 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>By {notice.postedBy} • {notice.postedDate}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Upcoming Exams + Events Calendar */}
        <div className="grid lg:grid-cols-2 gap-4">
          <GlassCard darkMode={darkMode}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>📝 Upcoming Exams</h3>
              <button onClick={() => onNavigate('exams')} className={`text-xs ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'}`}>View All</button>
            </div>
            <div className="space-y-2">
              {exams.map((exam) => (
                <div key={exam.id} className={`flex items-center gap-3 p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex flex-col items-center justify-center flex-shrink-0">
                    <span className={`text-xs font-bold ${darkMode ? 'text-amber-400' : 'text-amber-600'}`}>{exam.date.split('-')[2]}</span>
                    <span className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>AUG</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>{exam.subject}</p>
                    <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{exam.time} • {exam.room} • {exam.duration}h</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${darkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                    {exam.status}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard darkMode={darkMode}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>📅 Upcoming Events</h3>
              <button onClick={() => onNavigate('events')} className={`text-xs ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'}`}>View All</button>
            </div>
            <div className="space-y-2">
              {events.map((event) => (
                <div key={event.id} className={`flex items-center gap-3 p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 ${
                    event.type === 'academic' ? 'bg-blue-500/20' : event.type === 'cultural' ? 'bg-purple-500/20' : event.type === 'sports' ? 'bg-green-500/20' : 'bg-amber-500/20'
                  }`}>
                    {event.type === 'academic' ? '📚' : event.type === 'cultural' ? '🎭' : event.type === 'sports' ? '🏏' : '👥'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>{event.title}</p>
                    <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{event.date} • {event.venue}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* AI Insights */}
        <GlassCard darkMode={darkMode}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-xl shadow-lg">
              🧠
            </div>
            <div>
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>AI Insights & Recommendations</h3>
              <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Powered by College AI</p>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-blue-50 border border-blue-200'}`}>
              <p className="text-2xl mb-1">📈</p>
              <h4 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Attendance Improvement</h4>
              <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>CSE Section B shows 15% lower attendance. Consider scheduling remedial classes.</p>
            </div>
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-green-500/10 border border-green-500/20' : 'bg-green-50 border border-green-200'}`}>
              <p className="text-2xl mb-1">🎯</p>
              <h4 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Face Recognition Health</h4>
              <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>98.7% accuracy maintained. 3 students need face re-enrollment due to photo quality.</p>
            </div>
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-amber-50 border border-amber-200'}`}>
              <p className="text-2xl mb-1">⚠️</p>
              <h4 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Fee Defaulters Alert</h4>
              <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>₹24L pending fees from 42 students. Automated reminders sent via email & SMS.</p>
            </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  // ============ HR Dashboard ============
  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-6 shadow-xl">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-10 -right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-teal-300 rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ').slice(-1)[0]}! 👋</h2>
            <p className="text-emerald-100 mt-1">Here's what's happening in your organization today</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => onNavigate('face-attendance')}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl text-white font-medium transition-all border border-white/20"
            >
              🤖 Start Face Attendance
            </button>
            <button
              onClick={() => onNavigate('employees')}
              className="px-4 py-2 bg-white text-emerald-600 hover:bg-emerald-50 rounded-xl font-medium transition-all"
            >
              Manage Employees
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <StatCard icon="👥" label="Total Employees" value={stats.totalEmployees || 0} trend="8%" color="from-blue-500 to-cyan-500" darkMode={darkMode} onClick={() => onNavigate('employees')} />
        <StatCard icon="✅" label="Present Today" value={stats.presentToday || 0} trend={`${stats.attendancePercentage || 0}%`} color="from-green-500 to-emerald-500" darkMode={darkMode} onClick={() => onNavigate('attendance')} />
        <StatCard icon="🌴" label="On Leave" value={stats.onLeaveToday || 0} color="from-amber-500 to-orange-500" darkMode={darkMode} onClick={() => onNavigate('leaves')} />
        <StatCard icon="🆕" label="New Hires" value={stats.newHires || 0} trend="15%" color="from-violet-500 to-purple-500" darkMode={darkMode} onClick={() => onNavigate('recruitment')} />
        <StatCard icon="🏛️" label="Departments" value={stats.departments || 0} color="from-indigo-500 to-blue-500" darkMode={darkMode} onClick={() => onNavigate('departments')} />
        <StatCard icon="💰" label="Total Payroll" value={`₹${((stats.totalPayroll || 0) / 1000000).toFixed(1)}M`} color="from-emerald-500 to-teal-500" darkMode={darkMode} onClick={() => onNavigate('payroll')} />
        <StatCard icon="🎯" label="Open Positions" value={stats.openPositions || 0} color="from-pink-500 to-rose-500" darkMode={darkMode} onClick={() => onNavigate('recruitment')} />
        <StatCard icon="🏆" label="Avg Performance" value={`${stats.avgPerformance || 0}/5`} trend="5%" color="from-cyan-500 to-blue-500" darkMode={darkMode} onClick={() => onNavigate('performance')} />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard darkMode={darkMode} className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Weekly Attendance Trend</h3>
              <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Employee attendance rate</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600'}`}>
              Avg: {stats.attendancePercentage || 0}%
            </div>
          </div>
          <LineChart data={attendanceChart} darkMode={darkMode} />
        </GlassCard>

        <GlassCard darkMode={darkMode}>
          <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Department Distribution</h3>
          <DonutChart data={departmentChart} darkMode={darkMode} />
        </GlassCard>
      </div>

      {/* Quick Actions + Activities */}
      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard darkMode={darkMode}>
          <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>⚡ Quick Actions</h3>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => onNavigate(action.module)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all hover:scale-[1.02] ${darkMode ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white/40 border-slate-200 hover:border-slate-300'}`}
              >
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center text-lg shadow-lg`}>
                  {action.icon}
                </div>
                <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{action.label}</p>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard darkMode={darkMode} className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Recent Activities</h3>
            <button className={`text-xs ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'}`}>View All</button>
          </div>
          <div className="space-y-3">
            {activities.map((activity) => (
              <div key={activity.id} className={`flex items-start gap-3 p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-lg flex-shrink-0">
                  {activityIcons[activity.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{activity.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{activity.timestamp}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10 text-slate-400' : 'bg-slate-200 text-slate-600'}`}>{activity.user}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* AI Insights */}
      <GlassCard darkMode={darkMode}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-xl shadow-lg">
            🧠
          </div>
          <div>
            <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>AI Insights & Recommendations</h3>
            <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Powered by HR AI</p>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-green-500/10 border border-green-500/20' : 'bg-green-50 border border-green-200'}`}>
            <p className="text-2xl mb-1">📈</p>
            <h4 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Attendance Trend</h4>
            <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>87.5% attendance this week. Engineering dept leads with 95% average.</p>
          </div>
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-blue-50 border border-blue-200'}`}>
            <p className="text-2xl mb-1">🎯</p>
            <h4 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Recruitment Pipeline</h4>
            <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>4 open positions with 12 active candidates. 3 offers pending acceptance.</p>
          </div>
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-amber-50 border border-amber-200'}`}>
            <p className="text-2xl mb-1">⚠️</p>
            <h4 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Leave Alerts</h4>
            <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>2 leave requests pending approval. Review and approve before month end.</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
