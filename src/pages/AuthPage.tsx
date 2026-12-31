import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserCog
} from 'lucide-react';
import { SICET_DEPARTMENTS } from '../data/sicetConstants';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

type AuthMode = 'login' | 'register' | 'reset';

export const AuthPage: React.FC = () => {
  const {
    isLiveFirebaseMode,
    currentUser,
    switchDemoRole,
    loginWithEmail,
    loginWithGoogle,
    registerAccount,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
    markDemoEmailVerified,
    logout
  } = useApp();

  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState(SICET_DEPARTMENTS[0]);
  const [role, setRole] = useState<UserRole>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password, rememberMe);
        navigate('/dashboard');
      } else if (mode === 'register') {
        if (!name.trim() || !rollNumber.trim()) {
          throw new Error('Please enter your full name and SICET Roll Number.');
        }
        await registerAccount({ name, email, password, rollNumber, department, role });
        navigate('/dashboard');
      } else {
        await sendPasswordReset(email);
        setMode('login');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication error occurred';
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password') || msg.includes('auth/user-not-found')) {
        setError('Invalid email or password. If you are new here, switch to the "Create Account" tab first.');
      } else if (msg.includes('auth/email-already-in-use')) {
        setError('An account with this SICET email already exists. Switch to "Sign In" to log in.');
      } else if (msg.includes('auth/weak-password')) {
        setError('Password must be at least 6 characters long.');
      } else if (msg.includes('auth/operation-not-allowed')) {
        setError('This sign-in provider is not enabled yet in Firebase Authentication Console.');
      } else if (msg.includes('auth/unauthorized-domain')) {
        setError('Domain is not authorized yet in Firebase Console > Authentication > Settings > Authorized domains.');
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setBusy(true);
    try {
      await loginWithGoogle(rememberMe);
      navigate('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed';
      if (msg.includes('auth/popup-closed-by-user')) {
        setError('Google Sign-In popup was closed before completing.');
      } else if (msg.includes('auth/popup-blocked')) {
        setError('Popup blocked by browser. Please allow popups for this site and try again.');
      } else if (msg.includes('auth/operation-not-allowed')) {
        setError('Enable Google Sign-In in Firebase Console > Authentication > Sign-in method.');
      } else if (msg.includes('auth/unauthorized-domain')) {
        setError('Add this domain under Firebase Console > Authentication > Settings > Authorized domains.');
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleQuickDemo = (demoRole: UserRole) => {
    switchDemoRole(demoRole);
    navigate(demoRole === 'admin' ? '/admin' : '/dashboard');
  };

  return (
    <div className="relative mx-auto max-w-4xl py-4">
      {/* Verification Status Banner when signed in with unverified email */}
      {currentUser && !currentUser.emailVerified && (
        <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-3 border-amber-500/40 bg-amber-500/15 p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                Email Verification Pending ({currentUser.email})
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Verify your SICET campus email to unlock instant claim handover notifications.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={resendVerificationEmail} className="btn-glass text-xs">
              Resend Link
            </button>
            {isLiveFirebaseMode ? (
              <button
                type="button"
                onClick={refreshVerificationStatus}
                className="btn-gradient py-1.5 text-xs"
              >
                Refresh Status
              </button>
            ) : (
              <button
                type="button"
                onClick={markDemoEmailVerified}
                className="btn-gradient py-1.5 text-xs"
              >
                Verify Now (Demo)
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Centered Frosted Glass Auth Card framed by Glowing 3D Spheres */}
        <div className="relative lg:col-span-7">
          {/* 3D Glowing Spheres matching reference Dark/Light Glass Login */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 -top-5 h-28 w-28 rounded-full shadow-2xl transition-all duration-300"
            style={{
              background:
                'radial-gradient(circle at 32% 30%, #FDBA74 0%, #FB7185 48%, #4C1D95 100%)'
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-6 -left-6 h-32 w-32 rounded-full opacity-90 shadow-2xl transition-all duration-300"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #67E8F9 0%, #3B82F6 46%, #4F46E5 100%)'
            }}
          />
          <div className="glass-card relative z-10 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <img
              src="/assets/brand/sicet-find-logo.svg"
              alt="SICET Find"
              className="h-12 w-12 shrink-0"
            />
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {mode === 'login' && 'Sign in to SICET Find'}
                {mode === 'register' && 'Create SICET Campus Account'}
                {mode === 'reset' && 'Reset Campus Password'}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Sri Indu College of Engineering &amp; Technology Recovery Network
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-full border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-slate-950/60">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Create Account' },
              { id: 'reset', label: 'Forgot Password' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id as AuthMode);
                  setError(null);
                }}
                className={`rounded-full py-1.5 text-xs font-semibold transition ${
                  mode === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs font-medium text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Varun Reddy"
                      className="glass-input pl-10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      SICET Roll Number / Staff ID
                    </label>
                    <div className="relative">
                      <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={rollNumber}
                        onChange={(e) => setRollNumber(e.target.value)}
                        placeholder="e.g. 23E41A05A2"
                        className="glass-input pl-10 uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Department
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="glass-input pl-10"
                      >
                        {SICET_DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept} className="bg-slate-900 text-white">
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {isLiveFirebaseMode ? (
                  <p className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-2 text-[11px] text-slate-700 dark:text-cyan-200">
                    New accounts register as <strong>Student</strong>. Faculty &amp; Admin roles are
                    assigned by the SICET Admin Desk.
                  </p>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Campus Role
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['student', 'faculty'] as UserRole[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(r)}
                          className={`rounded-xl border py-2 text-xs font-bold uppercase transition ${
                            role === r
                              ? 'border-cyan-500 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200'
                              : 'border-slate-300/60 bg-white/40 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                SICET Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rollnumber@sicet.ac.in"
                  className="glass-input pl-10"
                />
              </div>
            </div>

            {mode !== 'reset' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="glass-input pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {mode === 'login' && (
                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-cyan-500"
                      />
                      Remember me
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setError(null);
                      }}
                      className="font-semibold text-cyan-600 hover:underline dark:text-cyan-300"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-gradient w-full py-3 text-sm mt-2">
              {busy
                ? 'Processing...'
                : mode === 'login'
                ? 'Sign in'
                : mode === 'register'
                ? 'Create account'
                : 'Send Reset Link'}
              <ArrowRight className="h-4 w-4" />
            </button>

            {mode !== 'reset' && (
              <>
                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-slate-300/70 dark:border-white/15" />
                  <span className="mx-3 shrink-0 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    OR
                  </span>
                  <div className="flex-grow border-t border-slate-300/70 dark:border-white/15" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={busy}
                  data-testid="google-signin-btn"
                  className="btn-glass w-full py-2.5 text-sm font-semibold"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.5c-.24 1.25-.95 2.31-2.02 3.02l3.27 2.54c1.91-1.76 3.01-4.35 3.01-7.44 0-.72-.06-1.41-.19-2.08H12z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 22c2.73 0 5.02-.9 6.7-2.44l-3.27-2.54c-.91.61-2.07.97-3.43.97-2.64 0-4.88-1.78-5.68-4.18H2.95v2.62A10 10 0 0 0 12 22z"
                    />
                    <path
                      fill="#4A90E2"
                      d="M6.32 13.81A6.01 6.01 0 0 1 6 12c0-.63.11-1.24.32-1.81V7.57H2.95A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.43l3.25-2.62z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M12 5.99c1.48 0 2.81.51 3.86 1.51l2.89-2.89C17.01 2.99 14.72 2 12 2a10 10 0 0 0-9.05 5.57l3.37 2.62C7.12 7.77 9.36 5.99 12 5.99z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </>
            )}
          </form>

          {currentUser && (
            <div className="mt-5 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-slate-800 dark:text-slate-200">
                  Currently signed in as <strong>{currentUser.name}</strong> ({currentUser.role})
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="font-bold text-rose-600 hover:underline dark:text-rose-300"
              >
                Sign out
              </button>
            </div>
          )}
          </div>
        </div>

        {/* Right Panel: Live Cloud Status when .env configured, or 1-Click Demo Mode Switcher */}
        <div className="glass-card p-6 lg:col-span-5 space-y-4">
          {isLiveFirebaseMode ? (
            <>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Live Campus Backend Active
              </div>

              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                SICET Live Authentication
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Connected to live project <strong className="font-mono">sicet-find</strong> with
                offline IndexedDB persistence and Gemini Vision ID scanning enabled.
              </p>

              <div className="space-y-2.5 text-xs">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <p className="font-bold text-slate-900 dark:text-white">
                    New Student or Faculty Member?
                  </p>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    Use the <strong>Create Account</strong> tab to register with your SICET Roll
                    Number and receive a verification link.
                  </p>
                </div>
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3">
                  <p className="font-bold text-slate-900 dark:text-white">
                    Offline Jammer Protection Ready
                  </p>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    Once signed in, reports and claims queue offline and auto-sync to Cloud
                    Firestore the moment signal returns.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/20 px-3 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">
                <KeyRound className="h-3.5 w-3.5" /> 1-Click Evaluation Switcher
              </div>

              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Continue in SICET Demo Mode
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Test every role instantly with zero setup. All sample Sri Indu College items,
                claims, OTP verifications, and offline sync queues run locally.
              </p>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('student')}
                  data-testid="demo-role-student"
                  className="glass-card-hover flex w-full items-center justify-between p-3.5 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Student Demo (Aarav Sharma)
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        23E41A05A2 • III CSE • Claim, Report &amp; OTP Flow
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-cyan-500" />
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDemo('faculty')}
                  data-testid="demo-role-faculty"
                  className="glass-card-hover flex w-full items-center justify-between p-3.5 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Faculty Demo (Dr. Kavitha Rao)
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Exam Cell Coordinator • Found ID Verification
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-emerald-500" />
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin')}
                  data-testid="demo-role-admin"
                  className="glass-card-hover flex w-full items-center justify-between p-3.5 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-600 dark:text-violet-300">
                      <UserCog className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Admin Demo (SICET Desk)
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Full Moderation, Analytics, User Roles &amp; Audit Trail
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-violet-500" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
