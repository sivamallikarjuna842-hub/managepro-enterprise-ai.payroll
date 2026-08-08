import { useState } from 'react';
import { login, loginAsRole, isAuthenticated, getCurrentUser, logout, getCredentialsForSystem, ROLE_LABELS, ROLE_COLORS, ROLE_ICONS, ROLE_DESCRIPTIONS } from '../utils/api';
import { SystemType, UserRole } from '../types';

interface LoginProps {
  onLoginSuccess: () => void;
}

const SYSTEM_INFO: Record<SystemType, { title: string; subtitle: string; icon: string; gradient: string }> = {
  college: {
    title: 'College Management',
    subtitle: 'Student, Faculty & Academic Administration',
    icon: '🎓',
    gradient: 'from-blue-500 to-indigo-600',
  },
  hr: {
    title: 'HR Management',
    subtitle: 'Employee, Payroll & HR Operations',
    icon: '🏢',
    gradient: 'from-emerald-500 to-teal-600',
  },
};

export default function Login({ onLoginSuccess }: LoginProps) {
  const [selectedSystem, setSelectedSystem] = useState<SystemType | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const credentials = selectedSystem ? getCredentialsForSystem(selectedSystem) : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!selectedSystem) {
      setError('Please select a system first');
      return;
    }
    if (!formData.username || !formData.password) {
      setError('Please enter username and password');
      return;
    }
    setLoading(true);
    try {
      const result = await login(formData.username, formData.password, selectedSystem);
      if (result.success) {
        onLoginSuccess();
      } else {
        setError(result.error || 'Authentication failed');
      }
    } catch (err: any) {
      setError(err.message || 'Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role: UserRole) => {
    if (!selectedSystem) return;
    setError('');
    setLoading(true);
    try {
      const result = await loginAsRole(role, selectedSystem);
      if (result.success) {
        onLoginSuccess();
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated()) {
    const user = getCurrentUser();
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
        <div className="w-full max-w-md">
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 shadow-2xl">
            <div className="text-center">
              <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${user ? ROLE_COLORS[user.role] : 'from-blue-500 to-cyan-500'} flex items-center justify-center text-3xl shadow-lg`}>
                {user ? ROLE_ICONS[user.role] : '👤'}
              </div>
              <h2 className="text-2xl font-bold text-white">{user?.name}</h2>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <span className={`inline-block mt-3 px-4 py-1.5 text-xs font-semibold rounded-full bg-gradient-to-r ${user ? ROLE_COLORS[user.role] : 'from-blue-500 to-cyan-500'} text-white shadow-md`}>
                {user ? ROLE_LABELS[user.role] : 'User'}
              </span>
              {user?.system && (
                <p className="text-xs text-slate-500 mt-2">
                  {user.system === 'college' ? '🎓 College System' : '🏢 HR System'}
                </p>
              )}
            </div>
            <button
              onClick={() => { logout(); window.location.reload(); }}
              className="mt-6 w-full px-4 py-3 text-sm font-medium text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500 rounded-xl transition-all"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-5xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/30 mb-4">
            <svg className="w-9 h-9 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
            EduManage Pro
          </h1>
          <p className="text-slate-400 mt-2 text-lg">Unified College & HR Management System with AI Face Recognition</p>
        </div>

        {/* System Selector */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {(Object.keys(SYSTEM_INFO) as SystemType[]).map((sys) => {
            const info = SYSTEM_INFO[sys];
            return (
              <button
                key={sys}
                onClick={() => {
                  setSelectedSystem(sys);
                  setSelectedRole(null);
                  setFormData({ username: '', password: '' });
                  setError('');
                }}
                className={`p-5 rounded-2xl border text-left transition-all ${
                  selectedSystem === sys
                    ? `border-blue-400 bg-gradient-to-r ${info.gradient} shadow-lg shadow-blue-500/20`
                    : 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{info.icon}</span>
                  <div>
                    <h3 className="text-lg font-bold text-white">{info.title}</h3>
                    <p className={`text-xs ${selectedSystem === sys ? 'text-white/80' : 'text-slate-400'}`}>{info.subtitle}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {selectedSystem && (
        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <span>🔐</span> Select Your Role
            </h2>
            <p className="text-sm text-slate-400 mb-4">
              {selectedSystem === 'college' ? 'College' : 'HR'} system roles — choose one to continue
            </p>

            <div className="space-y-2">
              {credentials.map((cred) => (
                <button
                  key={cred.role}
                  onClick={() => {
                    setSelectedRole(cred.role);
                    setFormData({ username: cred.username, password: cred.password });
                  }}
                  className={`w-full p-4 rounded-xl border text-left transition-all ${
                    selectedRole === cred.role
                      ? 'border-blue-400 bg-blue-500/20 shadow-lg shadow-blue-500/20'
                      : 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-2xl">{ROLE_ICONS[cred.role]}</span>
                    <div>
                      <span className="text-base font-semibold text-white">{ROLE_LABELS[cred.role]}</span>
                      <p className="text-xs text-slate-400">{ROLE_DESCRIPTIONS[cred.role]}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {selectedRole && (
              <button
                onClick={() => handleQuickLogin(selectedRole)}
                disabled={loading}
                className="mt-4 w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30 disabled:opacity-50"
              >
                {loading ? 'Signing in...' : `Quick Login as ${ROLE_LABELS[selectedRole]} →`}
              </button>
            )}
          </div>

          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <span>✨</span> Sign In
            </h2>
            <p className="text-sm text-slate-400 mb-4">Enter your credentials to continue</p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Username or Email</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                  placeholder="Enter username or email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all"
                  placeholder="Enter password"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30 disabled:opacity-50"
              >
                {loading ? 'Please wait...' : '🚀 Sign In to Dashboard'}
              </button>
            </form>

            <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <p className="text-xs text-amber-400 font-semibold mb-2">📋 Demo Credentials ({selectedSystem === 'college' ? 'College' : 'HR'}):</p>
              <div className="space-y-1 text-xs text-amber-300/80">
                {credentials.map((cred) => (
                  <div key={cred.role}>{ROLE_LABELS[cred.role]}: {cred.username} / {cred.password}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}

        {!selectedSystem && (
          <div className="text-center text-slate-400 text-sm mt-4">
            👆 Select a system above to continue
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: '🤖', title: 'AI Face Recognition', desc: 'Automated attendance' },
            { icon: '📊', title: 'Real-time Analytics', desc: 'Live insights & reports' },
            { icon: '🔒', title: 'Secure & Encrypted', desc: 'JWT authentication' },
            { icon: '📱', title: 'Responsive Design', desc: 'Works on all devices' },
          ].map((f) => (
            <div key={f.title} className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-3 text-center">
              <div className="text-2xl mb-1">{f.icon}</div>
              <div className="text-sm font-semibold text-white">{f.title}</div>
              <div className="text-xs text-slate-400">{f.desc}</div>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          © 2026 EduManage Pro • Unified College & HR Management System with AI-Powered Face Recognition
        </p>
      </div>
    </div>
  );
}