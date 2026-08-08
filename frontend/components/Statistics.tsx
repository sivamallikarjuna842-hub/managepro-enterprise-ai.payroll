import { Student, AttendanceRecord } from '../types';

interface StatisticsProps {
  students: Student[];
  attendance: AttendanceRecord[];
}

export default function Statistics({ students, attendance }: StatisticsProps) {
  // Calculate statistics
  const calculateStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = attendance.filter(a => a.date === today);
    
    // Group by date
    const dateGroups: { [key: string]: AttendanceRecord[] } = {};
    attendance.forEach(record => {
      if (!dateGroups[record.date]) {
        dateGroups[record.date] = [];
      }
      dateGroups[record.date].push(record);
    });

    const dates = Object.keys(dateGroups).sort().slice(-7); // Last 7 days

    return {
      todayPresent: todayRecords.length,
      totalRegistered: students.length,
      todayAbsent: Math.max(0, students.length - todayRecords.length),
      attendanceRate: students.length > 0 ? (todayRecords.length / students.length) * 100 : 0,
      totalRecords: attendance.length,
      dateGroups,
      lastSevenDays: dates,
    };
  };

  const stats = calculateStats();

  // Get attendance per student
  const getStudentAttendance = () => {
    return students.map(student => {
      const records = attendance.filter(a => a.studentId === student.id);
      return {
        student,
        count: records.length,
        rate: records.length > 0 ? ((records.length / Math.max(1, Object.keys(stats.dateGroups).length)) * 100) : 0,
      };
    });
  };

  const studentAttendance = getStudentAttendance();

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Present Today',
            value: stats.todayPresent,
            icon: '✓',
            color: 'green',
          },
          {
            label: 'Total Registered',
            value: stats.totalRegistered,
            icon: '👥',
            color: 'blue',
          },
          {
            label: 'Absent Today',
            value: stats.todayAbsent,
            icon: '✗',
            color: 'red',
          },
          {
            label: 'Today Rate',
            value: `${stats.attendanceRate.toFixed(1)}%`,
            icon: '📊',
            color: 'amber',
          },
        ].map((metric, idx) => (
          <div
            key={idx}
            className={`rounded-lg border border-${metric.color}-500/20 bg-${metric.color}-500/10 p-4`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium text-${metric.color}-400`}>
                  {metric.label}
                </p>
                <p className="text-3xl font-bold text-white mt-2">{metric.value}</p>
              </div>
              <div className={`text-4xl opacity-50`}>{metric.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Attendance by Student */}
      {students.length > 0 && (
        <div className="rounded-lg border border-slate-700 bg-slate-800/50 overflow-hidden">
          <div className="border-b border-slate-700 px-6 py-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Attendance by Student
            </h2>
          </div>

          <div className="divide-y divide-slate-700">
            {studentAttendance.map(({ student, count, rate }) => (
              <div
                key={student.id}
                className="flex items-center justify-between px-6 py-4 hover:bg-slate-700/30 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-semibold text-white">{student.name}</p>
                  <p className="text-xs text-slate-400">{student.enrollmentNumber}</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-lg font-bold text-blue-400">{count}</p>
                    <p className="text-xs text-slate-400">sessions</p>
                  </div>
                  <div className="w-32">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-400">attendance</span>
                      <span className="text-xs font-semibold text-slate-300">{rate.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-green-500 to-cyan-500 h-full rounded-full transition-all"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attendance History */}
      {stats.lastSevenDays.length > 0 && (
        <div className="rounded-lg border border-slate-700 bg-slate-800/50 overflow-hidden">
          <div className="border-b border-slate-700 px-6 py-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Last 7 Days
            </h2>
          </div>

          <div className="divide-y divide-slate-700">
            {stats.lastSevenDays.map((date) => {
              const dayRecords = stats.dateGroups[date];
              const rate = students.length > 0 
                ? (dayRecords.length / students.length) * 100 
                : 0;
              
              return (
                <div
                  key={date}
                  className="flex items-center justify-between px-6 py-4 hover:bg-slate-700/30 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {new Date(date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-xs text-slate-400">{date}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-400">{dayRecords.length}</p>
                      <p className="text-xs text-slate-400">present</p>
                    </div>
                    <div className="w-32">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-400">rate</span>
                        <span className="text-xs font-semibold text-slate-300">{rate.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {students.length === 0 && (
        <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-12 text-center">
          <svg className="w-16 h-16 mx-auto text-slate-500 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-slate-400">No students registered yet</p>
          <p className="text-sm text-slate-500 mt-2">Register students to start tracking attendance</p>
        </div>
      )}
    </div>
  );
}
