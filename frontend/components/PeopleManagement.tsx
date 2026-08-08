import { useState, useMemo } from 'react';
import { getDemoStudents, getDemoFaculty, getDemoEmployees } from '../utils/api';
import { Student, Faculty, Employee } from '../types';

interface PeopleManagementProps {
  type: 'student' | 'faculty' | 'employee' | 'hr';
  darkMode: boolean;
}

type Person = Student | Faculty | Employee;

export default function PeopleManagement({ type, darkMode }: PeopleManagementProps) {
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  const isStudent = type === 'student';
  const isFaculty = type === 'faculty';
  const isEmployee = type === 'employee' || type === 'hr';
  const data: Person[] = isStudent ? getDemoStudents() : isFaculty ? getDemoFaculty() : getDemoEmployees();

  const departments = useMemo(() => {
    const depts = new Set(data.map((d: any) => d.department));
    return ['all', ...Array.from(depts)];
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter((person: any) => {
      const matchSearch =
        person.name.toLowerCase().includes(search.toLowerCase()) ||
        person.email.toLowerCase().includes(search.toLowerCase()) ||
        (isStudent && (person as Student).enrollmentNumber?.toLowerCase().includes(search.toLowerCase())) ||
        ((isFaculty || isEmployee) && (person as Faculty | Employee).employeeId?.toLowerCase().includes(search.toLowerCase()));
      const matchDept = filterDept === 'all' || person.department === filterDept;
      const matchStatus = filterStatus === 'all' || person.status === filterStatus;
      return matchSearch && matchDept && matchStatus;
    });
  }, [data, search, filterDept, filterStatus, isStudent, isFaculty, isEmployee]);

  const paginatedData = filteredData.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const stats = [
    { label: isStudent ? 'Total Students' : isFaculty ? 'Total Faculty' : 'Total Employees', value: data.length, icon: isStudent ? '🎓' : isFaculty ? '👨‍🏫' : '👥', color: 'from-blue-500 to-cyan-500' },
    { label: 'Active', value: data.filter((d: any) => d.status === 'active').length, icon: '✅', color: 'from-green-500 to-emerald-500' },
    { label: 'Face Registered', value: data.filter((d: any) => d.faceRegistered).length, icon: '🤖', color: 'from-violet-500 to-purple-500' },
    { label: isStudent ? 'On Leave / Inactive' : isFaculty ? 'On Leave' : 'On Leave / Inactive', value: data.filter((d: any) => d.status !== 'active').length, icon: '⏸️', color: 'from-amber-500 to-orange-500' },
  ];

  const columns = isStudent
    ? [
        { key: 'name', label: 'Student Name' },
        { key: 'enrollmentNumber', label: 'Enrollment No' },
        { key: 'department', label: 'Department' },
        { key: 'semester', label: 'Sem' },
        { key: 'cgpa', label: 'CGPA' },
        { key: 'feeStatus', label: 'Fee Status' },
        { key: 'faceRegistered', label: 'Face AI' },
        { key: 'status', label: 'Status' },
      ]
    : isFaculty
    ? [
        { key: 'name', label: 'Faculty Name' },
        { key: 'employeeId', label: 'Employee ID' },
        { key: 'department', label: 'Department' },
        { key: 'designation', label: 'Designation' },
        { key: 'experience', label: 'Experience' },
        { key: 'subjects', label: 'Subjects' },
        { key: 'faceRegistered', label: 'Face AI' },
        { key: 'status', label: 'Status' },
      ]
    : [
        { key: 'name', label: 'Employee Name' },
        { key: 'employeeId', label: 'Employee ID' },
        { key: 'department', label: 'Department' },
        { key: 'designation', label: 'Designation' },
        { key: 'employmentType', label: 'Type' },
        { key: 'location', label: 'Location' },
        { key: 'faceRegistered', label: 'Face AI' },
        { key: 'status', label: 'Status' },
      ];

  const renderCell = (person: any, key: string) => {
    switch (key) {
      case 'name':
        return (
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${isStudent ? 'from-amber-500 to-orange-600' : 'from-emerald-500 to-teal-600'} flex items-center justify-center text-white font-semibold text-sm`}>
              {person.name.charAt(0)}
            </div>
            <div>
              <p className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{person.name}</p>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{person.email}</p>
            </div>
          </div>
        );
      case 'faceRegistered':
        return person[key] ? (
          <span className="px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-400">✓ Registered</span>
        ) : (
          <span className="px-2 py-1 rounded-full text-xs bg-red-500/20 text-red-400">✗ Pending</span>
        );
      case 'status':
        return (
          <span className={`px-2 py-1 rounded-full text-xs ${
            person.status === 'active' ? 'bg-green-500/20 text-green-400' :
            person.status === 'on-leave' ? 'bg-amber-500/20 text-amber-400' :
            person.status === 'graduated' ? 'bg-blue-500/20 text-blue-400' :
            'bg-red-500/20 text-red-400'
          }`}>
            {person.status}
          </span>
        );
      case 'feeStatus':
        return (
          <span className={`px-2 py-1 rounded-full text-xs ${
            person.feeStatus === 'paid' ? 'bg-green-500/20 text-green-400' :
            person.feeStatus === 'partial' ? 'bg-amber-500/20 text-amber-400' :
            'bg-red-500/20 text-red-400'
          }`}>
            {person.feeStatus}
          </span>
        );
      case 'employmentType':
        return (
          <span className={`px-2 py-1 rounded-full text-xs ${
            person.employmentType === 'full-time' ? 'bg-blue-500/20 text-blue-400' :
            person.employmentType === 'intern' ? 'bg-amber-500/20 text-amber-400' :
            'bg-slate-500/20 text-slate-400'
          }`}>
            {person.employmentType}
          </span>
        );
      case 'subjects':
        return <span className={`text-xs ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{person.subjects?.join(', ')}</span>;
      case 'experience':
        return <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>{person.experience} yrs</span>;
      default:
        return <span className={darkMode ? 'text-slate-300' : 'text-slate-600'}>{person[key]}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className={`relative overflow-hidden rounded-2xl p-6 shadow-xl bg-gradient-to-r ${isStudent ? 'from-amber-600 via-orange-600 to-red-600' : isFaculty ? 'from-emerald-600 via-teal-600 to-cyan-600' : 'from-blue-600 via-indigo-600 to-violet-600'}`}>
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-10 -right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              {isStudent ? '🎓 Student Management' : isFaculty ? '👨‍🏫 Faculty Management' : '👥 Employee Management'}
            </h2>
            <p className="text-white/80 mt-1">
              {isStudent ? 'Manage student profiles, admissions, and academic records' : isFaculty ? 'Manage faculty profiles, assignments, and departments' : 'Manage employee profiles, departments, and HR operations'}
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-white text-slate-800 hover:bg-slate-100 rounded-xl font-medium transition-all shadow-lg"
          >
            + Add {isStudent ? 'Student' : isFaculty ? 'Faculty' : 'Employee'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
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

      {/* Filters & Search */}
      <div className={`p-4 rounded-2xl backdrop-blur-xl border ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <svg className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder={`Search ${isStudent ? 'students' : isFaculty ? 'faculty' : 'employees'}...`}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${darkMode ? 'bg-slate-900/50 border-white/10 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'} focus:outline-none focus:border-blue-400`}
            />
          </div>

          {/* Department Filter */}
          <select
            value={filterDept}
            onChange={(e) => { setFilterDept(e.target.value); setPage(1); }}
            className={`px-4 py-2.5 rounded-xl border ${darkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`}
          >
            {departments.map((d) => (
              <option key={d} value={d}>{d === 'all' ? 'All Departments' : d}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            className={`px-4 py-2.5 rounded-xl border ${darkMode ? 'bg-slate-900/50 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            {isStudent ? (
              <>
                <option value="inactive">Inactive</option>
                <option value="graduated">Graduated</option>
                <option value="suspended">Suspended</option>
              </>
            ) : (
              <option value="on-leave">On Leave</option>
            )}
          </select>

          {/* View Toggle */}
          <div className={`flex rounded-xl border ${darkMode ? 'border-white/10' : 'border-slate-200'} overflow-hidden`}>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2.5 text-sm ${viewMode === 'table' ? (darkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600') : (darkMode ? 'text-slate-400' : 'text-slate-500')}`}
            >
              📋 Table
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2.5 text-sm ${viewMode === 'grid' ? (darkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600') : (darkMode ? 'text-slate-400' : 'text-slate-500')}`}
            >
              🔲 Grid
            </button>
          </div>
        </div>
      </div>

      {/* Data Display */}
      {viewMode === 'table' ? (
        <div className={`rounded-2xl backdrop-blur-xl border overflow-hidden ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white/60 border-slate-200'}`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={darkMode ? 'bg-white/5' : 'bg-slate-50'}>
                  {columns.map((col) => (
                    <th key={col.key} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {col.label}
                    </th>
                  ))}
                  <th className={`px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedData.map((person: any) => (
                  <tr key={person.id} className={`transition-colors ${darkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}>
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3">
                        {renderCell(person, col.key)}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedPerson(person)}
                          className={`p-1.5 rounded-lg ${darkMode ? 'hover:bg-blue-500/20 text-blue-400' : 'hover:bg-blue-50 text-blue-600'}`}
                          title="View"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        </button>
                        <button className={`p-1.5 rounded-lg ${darkMode ? 'hover:bg-amber-500/20 text-amber-400' : 'hover:bg-amber-50 text-amber-600'}`} title="Edit">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button className={`p-1.5 rounded-lg ${darkMode ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-red-50 text-red-600'}`} title="Delete">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className={`flex items-center justify-between px-4 py-3 border-t ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
            <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, filteredData.length)} of {filteredData.length}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className={`px-3 py-1.5 rounded-lg text-sm ${darkMode ? 'bg-white/5 text-slate-300 hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'} disabled:opacity-30`}
              >
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1.5 rounded-lg text-sm ${page === p ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white' : darkMode ? 'bg-white/5 text-slate-300 hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className={`px-3 py-1.5 rounded-lg text-sm ${darkMode ? 'bg-white/5 text-slate-300 hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'} disabled:opacity-30`}
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {paginatedData.map((person: any) => (
            <div
              key={person.id}
              onClick={() => setSelectedPerson(person)}
              className={`p-4 rounded-2xl backdrop-blur-xl border cursor-pointer transition-all hover:scale-105 ${darkMode ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white/60 border-slate-200 hover:border-slate-300'}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${isStudent ? 'from-amber-500 to-orange-600' : isFaculty ? 'from-emerald-500 to-teal-600' : 'from-blue-500 to-indigo-600'} flex items-center justify-center text-white font-bold text-lg`}>
                  {person.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>{person.name}</h3>
                  <p className={`text-xs truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{isStudent ? person.enrollmentNumber : person.employeeId}</p>
                </div>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Department</span>
                  <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>{person.department}</span>
                </div>
                {isStudent ? (
                  <>
                    <div className="flex justify-between">
                      <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Semester</span>
                      <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>{person.semester}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>CGPA</span>
                      <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>{person.cgpa}</span>
                    </div>
                  </>
                ) : isFaculty ? (
                  <>
                    <div className="flex justify-between">
                      <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Designation</span>
                      <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>{person.designation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Experience</span>
                      <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>{person.experience} yrs</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Designation</span>
                      <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>{person.designation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Location</span>
                      <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>{person.location}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-white/5">
                  <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Face AI</span>
                  {person.faceRegistered ? (
                    <span className="px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-[10px]">✓ Registered</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px]">✗ Pending</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedPerson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedPerson(null)}>
          <div className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl ${darkMode ? 'bg-slate-900 border border-white/10' : 'bg-white border border-slate-200'} shadow-2xl`} onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className={`p-6 border-b ${darkMode ? 'border-white/10' : 'border-slate-200'} bg-gradient-to-r ${isStudent ? 'from-amber-500/20 to-orange-500/20' : isFaculty ? 'from-emerald-500/20 to-teal-500/20' : 'from-blue-500/20 to-indigo-500/20'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${isStudent ? 'from-amber-500 to-orange-600' : isFaculty ? 'from-emerald-500 to-teal-600' : 'from-blue-500 to-indigo-600'} flex items-center justify-center text-white font-bold text-2xl`}>
                    {selectedPerson.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{selectedPerson.name}</h2>
                    <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{selectedPerson.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedPerson(null)} className={`p-2 rounded-lg ${darkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {(isStudent
                  ? [
                      { label: 'Enrollment No', value: (selectedPerson as Student).enrollmentNumber },
                      { label: 'Roll Number', value: (selectedPerson as Student).rollNumber },
                      { label: 'Department', value: selectedPerson.department },
                      { label: 'Course', value: (selectedPerson as Student).course },
                      { label: 'Semester', value: (selectedPerson as Student).semester },
                      { label: 'Section', value: (selectedPerson as Student).section },
                      { label: 'CGPA', value: (selectedPerson as Student).cgpa },
                      { label: 'Blood Group', value: (selectedPerson as Student).bloodGroup },
                      { label: 'Phone', value: selectedPerson.phone },
                      { label: 'Parent Name', value: (selectedPerson as Student).parentName },
                      { label: 'Parent Phone', value: (selectedPerson as Student).parentPhone },
                      { label: 'Admission Date', value: (selectedPerson as Student).admissionDate },
                    ]
                  : isFaculty
                  ? [
                      { label: 'Employee ID', value: (selectedPerson as Faculty).employeeId },
                      { label: 'Department', value: selectedPerson.department },
                      { label: 'Designation', value: (selectedPerson as Faculty).designation },
                      { label: 'Specialization', value: (selectedPerson as Faculty).specialization },
                      { label: 'Qualification', value: (selectedPerson as Faculty).qualification },
                      { label: 'Experience', value: `${(selectedPerson as Faculty).experience} years` },
                      { label: 'Phone', value: selectedPerson.phone },
                      { label: 'Join Date', value: (selectedPerson as Faculty).joinDate },
                      { label: 'Subjects', value: (selectedPerson as Faculty).subjects?.join(', ') },
                      { label: 'Salary', value: `₹${(selectedPerson as Faculty).salary?.toLocaleString()}` },
                    ]
                  : [
                      { label: 'Employee ID', value: (selectedPerson as Employee).employeeId },
                      { label: 'Department', value: selectedPerson.department },
                      { label: 'Designation', value: (selectedPerson as Employee).designation },
                      { label: 'Employment Type', value: (selectedPerson as Employee).employmentType },
                      { label: 'Location', value: (selectedPerson as Employee).location },
                      { label: 'Manager', value: (selectedPerson as Employee).manager },
                      { label: 'Phone', value: selectedPerson.phone },
                      { label: 'Join Date', value: (selectedPerson as Employee).joinDate },
                      { label: 'Shift', value: (selectedPerson as Employee).shift },
                      { label: 'Blood Group', value: (selectedPerson as Employee).bloodGroup },
                    ]
                ).map((field) => (
                  <div key={field.label}>
                    <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{field.label}</p>
                    <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{field.value || 'N/A'}</p>
                  </div>
                ))}
              </div>

              {/* Face Recognition Status */}
              <div className={`p-4 rounded-xl ${darkMode ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-blue-50 border border-blue-200'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🤖</span>
                    <div>
                      <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>AI Face Recognition</p>
                      <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {selectedPerson.faceRegistered ? 'Face data enrolled and active' : 'Face enrollment pending'}
                      </p>
                    </div>
                  </div>
                  {selectedPerson.faceRegistered ? (
                    <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-semibold">✓ Active</span>
                  ) : (
                    <button className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-semibold hover:bg-blue-500/30">Enroll Now</button>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className={`p-4 border-t ${darkMode ? 'border-white/10' : 'border-slate-200'} flex gap-3`}>
              <button className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                ✏️ Edit Profile
              </button>
              <button className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                🪪 Generate ID Card
              </button>
              <button onClick={() => setSelectedPerson(null)} className="px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
          <div className={`w-full max-w-lg rounded-2xl ${darkMode ? 'bg-slate-900 border border-white/10' : 'bg-white border border-slate-200'} shadow-2xl`} onClick={(e) => e.stopPropagation()}>
            <div className={`p-6 border-b ${darkMode ? 'border-white/10' : 'border-slate-200'}`}>
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Add New {isStudent ? 'Student' : isFaculty ? 'Faculty' : 'Employee'}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Full Name</label>
                  <input type="text" className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`} placeholder="Enter name" />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Email</label>
                  <input type="email" className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`} placeholder="Enter email" />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{isStudent ? 'Enrollment No' : 'Employee ID'}</label>
                  <input type="text" className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`} placeholder={isStudent ? 'ENR-2024-XXX' : 'EMP-XXX'} />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Department</label>
                  <select className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`}>
                    <option>Computer Science</option>
                    <option>Electronics</option>
                    <option>Mechanical</option>
                    <option>Civil</option>
                  </select>
                </div>
                {isStudent && (
                  <>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Course</label>
                      <select className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`}>
                        <option>B.Tech CSE</option>
                        <option>B.Tech ECE</option>
                        <option>B.Tech ME</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Semester</label>
                      <input type="number" min="1" max="8" className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`} placeholder="5" />
                    </div>
                  </>
                )}
                {!isStudent && (
                  <>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Designation</label>
                      <select className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`}>
                        <option>Professor</option>
                        <option>Associate Professor</option>
                        <option>Assistant Professor</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Experience (years)</label>
                      <input type="number" className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`} placeholder="10" />
                    </div>
                  </>
                )}
                <div>
                  <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>Phone</label>
                  <input type="tel" className={`w-full px-3 py-2 rounded-xl border ${darkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'} focus:outline-none focus:border-blue-400`} placeholder="+91 XXXXX XXXXX" />
                </div>
              </div>
            </div>
            <div className={`p-4 border-t ${darkMode ? 'border-white/10' : 'border-slate-200'} flex gap-3`}>
              <button onClick={() => setShowAddModal(false)} className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                Cancel
              </button>
              <button onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600">
                + Add {isStudent ? 'Student' : isFaculty ? 'Faculty' : 'Employee'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}