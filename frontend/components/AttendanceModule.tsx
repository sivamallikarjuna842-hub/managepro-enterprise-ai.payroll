import { useState } from 'react';
import { getDemoStudents, getAttendanceChartData } from '../utils/api';
import { ChartData } from '../types';

interface AttendanceModuleProps {
  mode: string;
  darkMode: boolean;
}

export default function AttendanceModule({ mode, darkMode }: AttendanceModuleProps) {
  const [dateFilter, setDateFilter] = useState('today');
  const [deptFilter, setDeptFilter] = useState('all');
  const students = getDemoStudents();
  const chartData = getAttendanceChartData();

  // Generate attendance records
  const attendanceRecords = students.map((s, i) => ({
    id: `att-${i}`,
    student: s.name,
    enrollment: s.enrollmentNumber,
    department: s.department,
    semester: s.semester,
    date: new Date().toISOString().split('T')[0],
    time: `${8 + (i % 3)}:${(i * 7) % 60 < 10 ? '0' : ''}${(i * 7) % 60}:00`,
    status: i % 5 === 0 ? 'absent' : i % 7 === 0 ? 'late' : 'present',
    method: i % 3 === 0 ? 'manual' : 'face_recognition',
    confidence: 0.85 + Math.random() * 0.14,
  }));

  const stats = [
    { label: 'Total Present', value: attendanceRecords.filter((a) => a.status === 'present').length, icon: '✅', color: 'from-green-500 to-emerald-500' },
    { label: 'Total Absent', value: attendanceRecords.filter((a) => a.status === 'absent').length, icon: '❌', color: 'from-red-500 to-rose-500' },
    { label: 'Late Arrivals', value: attendanceRecords.filter((a) => a.status === 'late').length, icon: '⏰', color: 'from-amber-500 to-orange-500' },
    { label: 'Attendance Rate', value: '87.5%', icon: '📊', color: 'from-blue-500 to-cyan-500' },
  ];

  const maxValue = Math.max(...chartData.map((d) => d.value));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl p-6 shadow-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-10 -right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">📋 Attendance Reports</h2>
          <p className="text-white/80 mt-1">Comprehensive attendance analytics and reports</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`p-4 rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-lg shadow-lg`}>
                {stat.icon}
              </div>
              <div>
                <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{stat.value}</h3>
                <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className={`p-5 rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
        <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Weekly Attendance Trend</h3>
        <div className="flex items-end justify-between gap-2 h-48 pt-4">
          {chartData.map((item, i) => (
            <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col items-center justify-end h-full">
                <span className={`text-xs font-semibold mb-1 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{item.value}%</span>
                <div
                  className="w-full rounded-t-lg transition-all duration-500"
                  style={{
                    height: `${(item.value / maxValue) * 100}%`,
                    background: `linear-gradient(to top, ${item.color}, ${item.color}99)`,
                  }}
                />
              </div>
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className={`p-4 rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={`px-4 py-2.5 rounded-xl border ${darkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`}
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className={`px-4 py-2.5 rounded-xl border ${darkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`}
          >
            <option value="all">All Departments</option>
            <option value="cse">Computer Science</option>
            <option value="ece">Electronics</option>
            <option value="me">Mechanical</option>
          </select>
          <button className={`px-4 py-2.5 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
            📥 Export CSV
          </button>
          <button className={`px-4 py-2.5 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* Attendance Table */}
      <div className={`rounded-2xl backdrop-blur-xl border overflow-hidden ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={darkMode ? 'bg-white/5' : 'bg-slate-50'}>
                <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Student</th>
                <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Enrollment</th>
                <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Department</th>
                <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Time</th>
                <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Method</th>
                <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Confidence</th>
                <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {attendanceRecords.map((record) => (
                <tr key={record.id} className={darkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-sm font-semibold">
                        {record.student.charAt(0)}
                      </div>
                      <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{record.student}</span>
                    </div>
                  </td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{record.enrollment}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{record.department}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{record.time}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${record.method === 'face_recognition' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-500/20 text-slate-400'}`}>
                      {record.method === 'face_recognition' ? '🤖 Face AI' : '✏️ Manual'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-semibold ${record.confidence > 0.9 ? 'text-green-400' : 'text-amber-400'}`}>
                      {(record.confidence * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      record.status === 'present' ? 'bg-green-500/20 text-green-400' :
                      record.status === 'late' ? 'bg-amber-500/20 text-amber-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {record.status}
                    </span>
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