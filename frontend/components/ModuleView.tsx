import {
  getDemoDepartments,
  getDemoCourses,
  getDemoSubjects,
  getDemoExams,
  getDemoFeeRecords,
  getDemoBooks,
  getDemoHostelRooms,
  getDemoTransportRoutes,
  getDemoNotices,
  getDemoEvents,
  getDemoPlacements,
  getDemoLeaveRequests,
  getDemoStudents,
  getDemoFaculty,
  getDemoDashboardStats,
} from '../utils/api';

interface ModuleViewProps {
  moduleId: string;
  darkMode: boolean;
}

function GlassCard({ children, darkMode, className = '' }: { children: React.ReactNode; darkMode: boolean; className?: string }) {
  return (
    <div className={`p-5 rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'} ${className}`}>
      {children}
    </div>
  );
}

function ModuleHeader({ icon, title, description, color, action }: { icon: string; title: string; description: string; color: string; action?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-6 shadow-xl bg-gradient-to-r ${color}`}>
      <div className="absolute inset-0 opacity-20">
        <div className="absolute -top-10 -right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
      </div>
      <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">{icon} {title}</h2>
          <p className="text-white/80 mt-1">{description}</p>
        </div>
        {action && (
          <button className="px-4 py-2 bg-white text-slate-800 hover:bg-slate-100 rounded-xl font-medium transition-all shadow-lg">
            {action}
          </button>
        )}
      </div>
    </div>
  );
}

export default function ModuleView({ moduleId, darkMode }: ModuleViewProps) {
  // ============ Departments ============
  if (moduleId === 'departments') {
    const departments = getDemoDepartments();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="🏛️" title="Department Management" description="Manage academic departments and HODs" color="from-violet-600 to-purple-600" action="+ Add Department" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept) => (
            <GlassCard key={dept.id} darkMode={darkMode}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg">🏛️</div>
                <span className={`px-2 py-1 rounded-full text-xs ${darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{dept.code}</span>
              </div>
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{dept.name}</h3>
              <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'} mb-3`}>{dept.description}</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>HOD</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{dept.hod}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Students</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{dept.totalStudents}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Faculty</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{dept.totalFaculty}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Established</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{dept.established}</span></div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Courses ============
  if (moduleId === 'courses') {
    const courses = getDemoCourses();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="📚" title="Course Management" description="Manage academic courses and programs" color="from-amber-600 to-orange-600" action="+ Add Course" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => (
            <GlassCard key={course.id} darkMode={darkMode}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-2xl shadow-lg">📚</div>
                <span className={`px-2 py-1 rounded-full text-xs ${darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{course.code}</span>
              </div>
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{course.name}</h3>
              <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
                <div><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Department</p><p className={darkMode ? 'text-white' : 'text-slate-900'}>{course.department}</p></div>
                <div><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Duration</p><p className={darkMode ? 'text-white' : 'text-slate-900'}>{course.duration} years</p></div>
                <div><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Credits</p><p className={darkMode ? 'text-white' : 'text-slate-900'}>{course.credits}</p></div>
                <div><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Fee</p><p className={darkMode ? 'text-white' : 'text-slate-900'}>₹{course.fee.toLocaleString()}</p></div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Subjects ============
  if (moduleId === 'subjects') {
    const subjects = getDemoSubjects();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="📖" title="Subject Management" description="Manage subjects and faculty assignments" color="from-blue-600 to-cyan-600" action="+ Add Subject" />
        <div className={`rounded-2xl backdrop-blur-xl border overflow-hidden ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
          <table className="w-full">
            <thead><tr className={darkMode ? 'bg-white/5' : 'bg-slate-50'}>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Subject</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Code</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Course</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Semester</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Credits</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Faculty</th>
            </tr></thead>
            <tbody className="divide-y divide-white/5">
              {subjects.map((sub) => (
                <tr key={sub.id} className={darkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                  <td className={`px-4 py-3 text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{sub.name}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{sub.code}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{sub.course}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Sem {sub.semester}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{sub.credits}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{sub.facultyName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ============ Exams ============
  if (moduleId === 'exams') {
    const exams = getDemoExams();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="📝" title="Exams & Results" description="Schedule and manage examinations" color="from-pink-600 to-rose-600" action="+ Schedule Exam" />
        <div className="grid md:grid-cols-2 gap-4">
          {exams.map((exam) => (
            <GlassCard key={exam.id} darkMode={darkMode}>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex flex-col items-center justify-center flex-shrink-0">
                  <span className={`text-lg font-bold ${darkMode ? 'text-amber-400' : 'text-amber-600'}`}>{exam.date.split('-')[2]}</span>
                  <span className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][parseInt(exam.date.split('-')[1]) - 1]}</span>
                </div>
                <div className="flex-1">
                  <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{exam.name}</h3>
                  <div className="grid grid-cols-2 gap-1 mt-2 text-xs">
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Time: <span className={darkMode ? 'text-white' : 'text-slate-900'}>{exam.time}</span></span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Duration: <span className={darkMode ? 'text-white' : 'text-slate-900'}>{exam.duration}h</span></span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Room: <span className={darkMode ? 'text-white' : 'text-slate-900'}>{exam.room}</span></span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Marks: <span className={darkMode ? 'text-white' : 'text-slate-900'}>{exam.totalMarks}</span></span>
                  </div>
                  <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs ${exam.status === 'scheduled' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>{exam.status}</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Fees ============
  if (moduleId === 'fees') {
    const fees = getDemoFeeRecords();
    const stats = getDemoDashboardStats('college');
    return (
      <div className="space-y-6">
        <ModuleHeader icon="💰" title="Fee & Scholarship Management" description="Track fee payments and scholarships" color="from-green-600 to-emerald-600" action="+ Collect Fee" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard darkMode={darkMode}><div className="text-center"><p className="text-2xl mb-1">💰</p><h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>₹{(stats.feeCollection / 1000000).toFixed(1)}M</h3><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Collected</p></div></GlassCard>
          <GlassCard darkMode={darkMode}><div className="text-center"><p className="text-2xl mb-1">⏳</p><h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>₹{(stats.pendingFees / 100000).toFixed(1)}L</h3><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Pending</p></div></GlassCard>
          <GlassCard darkMode={darkMode}><div className="text-center"><p className="text-2xl mb-1">✅</p><h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{fees.filter(f => f.status === 'paid').length}</h3><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Paid</p></div></GlassCard>
          <GlassCard darkMode={darkMode}><div className="text-center"><p className="text-2xl mb-1">🎓</p><h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{stats.activeScholarships}</h3><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Scholarships</p></div></GlassCard>
        </div>
        <div className={`rounded-2xl backdrop-blur-xl border overflow-hidden ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
          <table className="w-full">
            <thead><tr className={darkMode ? 'bg-white/5' : 'bg-slate-50'}>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Student</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Fee Type</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Amount</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Paid</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Due Date</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Status</th>
            </tr></thead>
            <tbody className="divide-y divide-white/5">
              {fees.map((fee) => (
                <tr key={fee.id} className={darkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                  <td className={`px-4 py-3 text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{fee.studentName}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{fee.feeType}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>₹{fee.amount.toLocaleString()}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>₹{fee.paidAmount.toLocaleString()}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{fee.dueDate}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${fee.status === 'paid' ? 'bg-green-500/20 text-green-400' : fee.status === 'partial' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'}`}>{fee.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ============ Library ============
  if (moduleId === 'library') {
    const books = getDemoBooks();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="📚" title="Library Management" description="Manage books, issues, and returns" color="from-violet-600 to-purple-600" action="+ Add Book" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.map((book) => (
            <GlassCard key={book.id} darkMode={darkMode}>
              <div className="flex items-start gap-3">
                <div className="w-12 h-16 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-2xl flex-shrink-0">📖</div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-bold text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>{book.title}</h3>
                  <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{book.author}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${book.availableCopies > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {book.availableCopies > 0 ? `${book.availableCopies} available` : 'Unavailable'}
                    </span>
                    <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{book.category}</span>
                  </div>
                  <p className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Shelf: {book.shelfLocation}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Hostel ============
  if (moduleId === 'hostel') {
    const rooms = getDemoHostelRooms();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="🏠" title="Hostel Management" description="Manage hostel rooms and allocations" color="from-orange-600 to-red-600" action="+ Allocate Room" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => (
            <GlassCard key={room.id} darkMode={darkMode}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-2xl shadow-lg">🏠</div>
                <span className={`px-2 py-1 rounded-full text-xs ${room.status === 'available' ? 'bg-green-500/20 text-green-400' : room.status === 'full' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>{room.status}</span>
              </div>
              <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Room {room.roomNumber}</h3>
              <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{room.hostelName}</p>
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                <div><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Floor</p><p className={darkMode ? 'text-white' : 'text-slate-900'}>{room.floor}</p></div>
                <div><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Type</p><p className={darkMode ? 'text-white' : 'text-slate-900'}>{room.type}</p></div>
                <div><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Capacity</p><p className={darkMode ? 'text-white' : 'text-slate-900'}>{room.occupied}/{room.capacity}</p></div>
                <div><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Fee</p><p className={darkMode ? 'text-white' : 'text-slate-900'}>₹{room.fee.toLocaleString()}</p></div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Transport ============
  if (moduleId === 'transport') {
    const routes = getDemoTransportRoutes();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="🚌" title="Transport Management" description="Manage bus routes and vehicles" color="from-cyan-600 to-blue-600" action="+ Add Route" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {routes.map((route) => (
            <GlassCard key={route.id} darkMode={darkMode}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-2xl shadow-lg">🚌</div>
                <span className={`px-2 py-1 rounded-full text-xs ${darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{route.routeNumber}</span>
              </div>
              <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{route.routeName}</h3>
              <div className="space-y-1 mt-3 text-xs">
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Driver</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{route.driver}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Vehicle</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{route.vehicleNumber}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Capacity</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{route.occupied}/{route.capacity}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Departure</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{route.departureTime}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Fee</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>₹{route.fee.toLocaleString()}/sem</span></div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/5">
                <p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Stops:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {route.stops.map((stop, i) => (
                    <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{stop}</span>
                  ))}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Notices ============
  if (moduleId === 'notices') {
    const notices = getDemoNotices();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="📢" title="Notices & Announcements" description="Post and manage college notices" color="from-amber-600 to-orange-600" action="+ Post Notice" />
        <div className="space-y-3">
          {notices.map((notice) => (
            <GlassCard key={notice.id} darkMode={darkMode}>
              <div className={`p-4 rounded-xl border-l-4 ${notice.priority === 'urgent' ? 'border-red-500' : notice.priority === 'high' ? 'border-amber-500' : 'border-blue-500'}`}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{notice.title}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${notice.priority === 'urgent' ? 'bg-red-500/20 text-red-400' : notice.priority === 'high' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}`}>{notice.priority}</span>
                </div>
                <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{notice.content}</p>
                <div className="flex items-center gap-3 mt-3 text-xs">
                  <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>📢 {notice.postedBy}</span>
                  <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>📅 {notice.postedDate}</span>
                  <span className={`px-2 py-0.5 rounded-full ${darkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{notice.category}</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Events ============
  if (moduleId === 'events') {
    const events = getDemoEvents();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="📅" title="Events & Calendar" description="Manage college events and calendar" color="from-pink-600 to-rose-600" action="+ Add Event" />
        <div className="grid md:grid-cols-2 gap-4">
          {events.map((event) => (
            <GlassCard key={event.id} darkMode={darkMode}>
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${event.type === 'academic' ? 'bg-blue-500/20' : event.type === 'cultural' ? 'bg-purple-500/20' : event.type === 'sports' ? 'bg-green-500/20' : 'bg-amber-500/20'}`}>
                  {event.type === 'academic' ? '📚' : event.type === 'cultural' ? '🎭' : event.type === 'sports' ? '🏏' : '👥'}
                </div>
                <div className="flex-1">
                  <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{event.title}</h3>
                  <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{event.description}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>📅 {event.date}</span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>⏰ {event.time}</span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>📍 {event.venue}</span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>👤 {event.organizer}</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Placements ============
  if (moduleId === 'placements') {
    const placements = getDemoPlacements();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="💼" title="Placements & Internships" description="Track placements and internship offers" color="from-indigo-600 to-blue-600" action="+ Add Company" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {placements.map((p) => (
            <GlassCard key={p.id} darkMode={darkMode}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-2xl shadow-lg">🏢</div>
                <span className={`text-xs px-2 py-1 rounded-full ${p.status === 'accepted' ? 'bg-green-500/20 text-green-400' : p.status === 'offered' ? 'bg-blue-500/20 text-blue-400' : p.status === 'interview' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'}`}>{p.status}</span>
              </div>
              <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{p.companyName}</h3>
              <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{p.position}</p>
              <div className="mt-3 space-y-1 text-xs">
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Student</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{p.studentName}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Department</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{p.department}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Package</span><span className={`font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>₹{(p.package / 100000).toFixed(1)}L</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Type</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{p.type}</span></div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Leaves ============
  if (moduleId === 'leaves') {
    const leaves = getDemoLeaveRequests();
    return (
      <div className="space-y-6">
        <ModuleHeader icon="🌴" title="Leave Management" description="Apply and approve leave requests" color="from-teal-600 to-cyan-600" action="+ Apply Leave" />
        <div className="space-y-3">
          {leaves.map((leave) => (
            <GlassCard key={leave.id} darkMode={darkMode}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${leave.applicantRole === 'faculty' ? 'from-emerald-500 to-teal-600' : 'from-amber-500 to-orange-600'} flex items-center justify-center text-white font-semibold`}>{leave.applicantName.charAt(0)}</div>
                  <div className="flex-1">
                    <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{leave.applicantName}</h3>
                    <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{leave.leaveType} leave • {leave.startDate} to {leave.endDate}</p>
                    <p className={`text-sm mt-1 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{leave.reason}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${leave.status === 'approved' ? 'bg-green-500/20 text-green-400' : leave.status === 'pending' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'}`}>{leave.status}</span>
                  {leave.status === 'pending' && (
                    <div className="flex gap-1">
                      <button className="px-2 py-1 text-xs rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30">✓ Approve</button>
                      <button className="px-2 py-1 text-xs rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30">✗ Reject</button>
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ============ Student Portal ============
  if (moduleId === 'student-portal') {
    const student = getDemoStudents()[0];
    return (
      <div className="space-y-6">
        <ModuleHeader icon="🎓" title="Student Portal" description={`Welcome, ${student.name}`} color="from-amber-600 to-orange-600" />
        <div className="grid md:grid-cols-3 gap-4">
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>📊 Attendance Summary</h3>
            <div className="text-center py-4">
              <p className={`text-4xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>87%</p>
              <p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Overall Attendance</p>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Present</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>42 days</span></div>
              <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Absent</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>6 days</span></div>
            </div>
          </GlassCard>
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>🏆 Academic Performance</h3>
            <div className="text-center py-4">
              <p className={`text-4xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{student.cgpa}</p>
              <p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Current CGPA</p>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Rank</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>3rd in class</span></div>
              <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Credits</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>120/160</span></div>
            </div>
          </GlassCard>
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>💰 Fee Status</h3>
            <div className="text-center py-4">
              <p className={`text-4xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>Paid</p>
              <p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Semester 5</p>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Amount</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>₹60,000</span></div>
              <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Status</span><span className={darkMode ? 'text-green-400' : 'text-green-600'}>✓ Completed</span></div>
            </div>
          </GlassCard>
        </div>
        <GlassCard darkMode={darkMode}>
          <h3 className={"font-bold mb-3 " + (darkMode ? 'text-white' : 'text-slate-900')}>Face Recognition Status</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">✅</span>
              <div>
                <p className={darkMode ? 'text-white' : 'text-slate-900'}>Face data enrolled and active</p>
                <p className={"text-xs " + (darkMode ? 'text-slate-400' : 'text-slate-500')}>Enrolled on: 2021-08-15 - Last used: Today</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-semibold">Active</span>
          </div>
        </GlassCard>
      </div>
    );
  }

  // ============ Faculty Portal ============
  if (moduleId === 'faculty-portal') {
    const faculty = getDemoFaculty()[0];
    return (
      <div className="space-y-6">
        <ModuleHeader icon="👨‍🏫" title="Faculty Portal" description={`Welcome, ${faculty.name}`} color="from-emerald-600 to-teal-600" />
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { icon: '📚', label: 'My Subjects', value: faculty.subjects.length, color: 'from-blue-500 to-cyan-500' },
            { icon: '👥', label: 'Total Students', value: 180, color: 'from-emerald-500 to-teal-500' },
            { icon: '📝', label: 'Pending Marks', value: 12, color: 'from-amber-500 to-orange-500' },
            { icon: '📅', label: 'Classes Today', value: 4, color: 'from-violet-500 to-purple-500' },
          ].map((s) => (
            <GlassCard key={s.label} darkMode={darkMode}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg shadow-lg`}>{s.icon}</div>
                <div><h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{s.value}</h3><p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{s.label}</p></div>
              </div>
            </GlassCard>
          ))}
        </div>
        <GlassCard darkMode={darkMode}>
          <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>📚 My Subjects</h3>
          <div className="space-y-2">
            {faculty.subjects.map((sub, i) => (
              <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                <div className="flex items-center gap-3">
                  <span className="text-xl">📖</span>
                  <div>
                    <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{sub}</p>
                    <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Semester 5 • CSE</p>
                  </div>
                </div>
                <button className={`px-3 py-1 text-xs rounded-lg ${darkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>View Details</button>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    );
  }

  // ============ Parent Portal ============
  if (moduleId === 'parent-portal') {
    const student = getDemoStudents()[0];
    return (
      <div className="space-y-6">
        <ModuleHeader icon="👨‍👩‍👦" title="Parent Portal" description={`Monitoring ${student.name}'s progress`} color="from-pink-600 to-rose-600" />
        <div className="grid md:grid-cols-2 gap-4">
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>📊 Attendance</h3>
            <div className="text-center py-4"><p className={`text-4xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>87%</p><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>This Semester</p></div>
          </GlassCard>
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>🏆 CGPA</h3>
            <div className="text-center py-4"><p className={`text-4xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{student.cgpa}</p><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Current GPA</p></div>
          </GlassCard>
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>💰 Fee Status</h3>
            <div className="text-center py-4"><p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>Paid</p><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>All dues cleared</p></div>
          </GlassCard>
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>🤖 Face AI</h3>
            <div className="text-center py-4"><p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>Active</p><p className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Attendance automated</p></div>
          </GlassCard>
        </div>
      </div>
    );
  }

  // ============ Settings ============
  if (moduleId === 'settings') {
    return (
      <div className="space-y-6">
        <ModuleHeader icon="⚙️" title="Settings & User Management" description="Configure system and manage users" color="from-slate-600 to-slate-800" />
        <div className="grid md:grid-cols-2 gap-4">
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>🔐 Security Settings</h3>
            <div className="space-y-3">
              {['Two-Factor Authentication', 'JWT Token Expiry', 'Password Policy', 'Session Management'].map((s) => (
                <div key={s} className="flex items-center justify-between">
                  <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>{s}</span>
                  <button className={`w-10 h-6 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-500'} relative`}>
                    <div className="absolute right-0.5 top-0.5 w-5 h-5 rounded-full bg-white"></div>
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
          <GlassCard darkMode={darkMode}>
            <h3 className={`font-bold mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>🤖 AI Settings</h3>
            <div className="space-y-3">
              {['Face Recognition', 'Liveness Detection', 'Anti-Spoof Protection', 'Unknown Person Alerts'].map((s) => (
                <div key={s} className="flex items-center justify-between">
                  <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>{s}</span>
                  <button className={`w-10 h-6 rounded-full ${darkMode ? 'bg-blue-500' : 'bg-blue-500'} relative`}>
                    <div className="absolute right-0.5 top-0.5 w-5 h-5 rounded-full bg-white"></div>
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  // ============ Audit Logs ============
  if (moduleId === 'audit-logs') {
    const logs = [
      { id: '1', user: 'admin', action: 'Login', module: 'Auth', time: '2026-07-31 08:30:15', ip: '192.168.1.10' },
      { id: '2', user: 'faculty', action: 'Marked Attendance', module: 'Attendance', time: '2026-07-31 09:15:22', ip: '192.168.1.25' },
      { id: '3', user: 'accountant', action: 'Fee Collection', module: 'Fees', time: '2026-07-31 10:05:18', ip: '192.168.1.30' },
      { id: '4', user: 'admin', action: 'Added Student', module: 'Students', time: '2026-07-31 11:20:45', ip: '192.168.1.10' },
      { id: '5', user: 'AI System', action: 'Face Recognition', module: 'AI', time: '2026-07-31 12:00:00', ip: 'localhost' },
    ];
    return (
      <div className="space-y-6">
        <ModuleHeader icon="🔍" title="Audit Logs" description="System activity and security logs" color="from-slate-600 to-slate-800" />
        <div className={`rounded-2xl backdrop-blur-xl border overflow-hidden ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
          <table className="w-full">
            <thead><tr className={darkMode ? 'bg-white/5' : 'bg-slate-50'}>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>User</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Action</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Module</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Time</th>
              <th className={`px-4 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>IP Address</th>
            </tr></thead>
            <tbody className="divide-y divide-white/5">
              {logs.map((log) => (
                <tr key={log.id} className={darkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                  <td className={`px-4 py-3 text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{log.user}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{log.action}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{log.module}</td>
                  <td className={`px-4 py-3 text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{log.time}</td>
                  <td className={`px-4 py-3 text-sm font-mono ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ============ Analytics ============
  if (moduleId === 'analytics') {
    const stats = getDemoDashboardStats('college');
    return (
      <div className="space-y-6">
        <ModuleHeader icon="📈" title="Analytics & Reports" description="Business intelligence and analytics" color="from-blue-600 to-indigo-600" action="📥 Export Report" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '🎓', label: 'Total Students', value: stats.totalStudents, color: 'from-blue-500 to-cyan-500' },
            { icon: '👨‍🏫', label: 'Total Faculty', value: stats.totalFaculty, color: 'from-emerald-500 to-teal-500' },
            { icon: '✅', label: 'Attendance Rate', value: `${stats.attendanceRate}%`, color: 'from-green-500 to-emerald-500' },
            { icon: '🤖', label: 'AI Accuracy', value: `${stats.faceRecognitionAccuracy}%`, color: 'from-violet-500 to-purple-500' },
          ].map((s) => (
            <GlassCard key={s.label} darkMode={darkMode}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg shadow-lg`}>{s.icon}</div>
                <div><h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{s.value}</h3><p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{s.label}</p></div>
              </div>
            </GlassCard>
          ))}
        </div>
        <GlassCard darkMode={darkMode}>
          <h3 className={`font-bold mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>📊 Business Analytics Summary</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
              <h4 className={`text-sm font-semibold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Revenue Analysis</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Total Revenue</span><span className={darkMode ? 'text-green-400' : 'text-green-600'}>₹{(stats.feeCollection / 1000000).toFixed(1)}M</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Pending</span><span className={darkMode ? 'text-red-400' : 'text-red-600'}>₹{(stats.pendingFees / 100000).toFixed(1)}L</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Collection Rate</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{((stats.feeCollection / (stats.feeCollection + stats.pendingFees)) * 100).toFixed(1)}%</span></div>
              </div>
            </div>
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
              <h4 className={`text-sm font-semibold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Academic Metrics</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>New Admissions</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{stats.newAdmissions}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Departments</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{stats.totalDepartments}</span></div>
                <div className="flex justify-between"><span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Library Books</span><span className={darkMode ? 'text-white' : 'text-slate-900'}>{stats.totalBooks.toLocaleString()}</span></div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  // ============ Default / Placeholder ============
  const moduleTitles: Record<string, { icon: string; title: string; desc: string; color: string }> = {
    'classes': { icon: '🏫', title: 'Classes & Sections', desc: 'Manage class sections and advisors', color: 'from-blue-600 to-cyan-600' },
    'admissions': { icon: '📝', title: 'Admissions & Enrollment', desc: 'Process new student admissions', color: 'from-emerald-600 to-teal-600' },
    'timetable': { icon: '🗓️', title: 'Timetable Management', desc: 'Create and manage class schedules', color: 'from-violet-600 to-purple-600' },
    'assignments': { icon: '✏️', title: 'Assignments & Homework', desc: 'Manage assignments and submissions', color: 'from-amber-600 to-orange-600' },
    'marks': { icon: '🏆', title: 'Marks, GPA & Transcripts', desc: 'Enter marks and generate transcripts', color: 'from-pink-600 to-rose-600' },
    'certificates': { icon: '🪪', title: 'Certificates & ID Cards', desc: 'Generate certificates and ID cards', color: 'from-cyan-600 to-blue-600' },
  };

  const config = moduleTitles[moduleId] || { icon: '📋', title: moduleId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), desc: 'Module under development', color: 'from-slate-600 to-slate-800' };

  return (
    <div className="space-y-6">
      <ModuleHeader icon={config.icon} title={config.title} description={config.desc} color={config.color} action="+ Add New" />
      <GlassCard darkMode={darkMode}>
        <div className="text-center py-12">
          <div className="text-6xl mb-4">{config.icon}</div>
          <h3 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>{config.title}</h3>
          <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'} max-w-md mx-auto`}>
            This module is fully integrated with the EduManage Pro system. The interface is ready for configuration and data entry.
          </p>
          <div className="flex justify-center gap-3 mt-6">
            <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl text-sm font-medium hover:from-blue-600 hover:to-cyan-600">Configure Module</button>
            <button className={`px-4 py-2 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>View Documentation</button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}