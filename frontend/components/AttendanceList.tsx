import { AttendanceRecord } from '../types';

interface AttendanceListProps {
  attendance: AttendanceRecord[];
  onClear: () => void;
}

export default function AttendanceList({ attendance, onClear }: AttendanceListProps) {
  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.filter(a => a.date === today);

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800/50 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-700 px-6 py-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m7 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Today's Attendance
          </h2>
          <p className="text-sm text-slate-400 mt-1">{today}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-2xl font-bold text-green-400">{todayAttendance.length}</p>
            <p className="text-xs text-slate-400">Present</p>
          </div>
          {todayAttendance.length > 0 && (
            <button
              onClick={onClear}
              className="px-3 py-2 text-xs font-medium text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500 rounded-lg transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="divide-y divide-slate-700 max-h-96 overflow-y-auto">
        {todayAttendance.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="text-slate-400 text-sm">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m7 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>No attendance recorded yet</p>
              <p className="text-xs mt-1">Start the camera to begin recording</p>
            </div>
          </div>
        ) : (
          todayAttendance.map((record) => (
            <div key={record.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-700/30 transition-colors">
              <div className="flex items-center gap-4 flex-1">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500/20">
                  <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white">{record.studentName}</p>
                  <p className="text-xs text-slate-400">ID: {record.studentId}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-blue-400">{record.time}</p>
                <p className="text-xs text-slate-400">
                  Confidence: {(record.confidence * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary Stats */}
      <div className="border-t border-slate-700 bg-slate-700/20 px-6 py-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-400">{todayAttendance.length}</p>
            <p className="text-xs text-slate-400">Present</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-400">-</p>
            <p className="text-xs text-slate-400">Total Registered</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-400">
              {todayAttendance.length > 0 ? ((todayAttendance.length / 30) * 100).toFixed(1) : 0}%
            </p>
            <p className="text-xs text-slate-400">Rate</p>
          </div>
        </div>
      </div>
    </div>
  );
}
