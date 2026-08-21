import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Sparkles,
  Building2,
  Video,
  Scissors,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { UserProfile, UserRole } from '../types';
import { signUpUser, signInUser } from '../utils/authStore';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  initialMode?: 'signin' | 'signup';
  initialRole?: UserRole;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  initialMode = 'signup',
  initialRole = 'clipper',
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [handle, setHandle] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setErrorMsg('Please enter your name or company brand name.');
        return;
      }

      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        return;
      }

      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please verify and try again.');
        return;
      }

      setLoading(true);
      const res = signUpUser({
        name,
        email: cleanEmail,
        password,
        role,
        handle: handle ? (handle.startsWith('@') ? handle : `@${handle}`) : undefined,
      });
      setLoading(false);

      if (!res.success || !res.user) {
        setErrorMsg(res.error || 'Failed to create account.');
        return;
      }

      setSuccessMsg(`Welcome to VYRAL, ${res.user.name}! Your account is now active.`);
      setTimeout(() => {
        onAuthSuccess(res.user!);
        onClose();
      }, 700);
    } else {
      // Sign in mode: Strict check against the database
      setLoading(true);
      const res = signInUser(cleanEmail, password);
      setLoading(false);

      if (!res.success || !res.user) {
        setErrorMsg(res.error || 'Authentication failed. Please check your credentials.');
        return;
      }

      setSuccessMsg(`Welcome back, ${res.user.name}!`);
      setTimeout(() => {
        onAuthSuccess(res.user!);
        onClose();
      }, 500);
    }
  };

  const handleFillDemo = (demoRole: 'brand' | 'clipper') => {
    setErrorMsg('');
    setSuccessMsg('');
    if (demoRole === 'brand') {
      setEmail('brand@voltx.com');
      setPassword('password123');
      setMode('signin');
    } else {
      setEmail('clipper.pro@gmail.com');
      setPassword('password123');
      setMode('signin');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ type: 'spring', duration: 0.4 }}
          className="relative w-full max-w-md bg-[#0F1712] border border-white/15 rounded-2xl p-6 md:p-7 shadow-2xl z-10 overflow-hidden text-white my-auto"
        >
          {/* Ambient glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-green-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{mode === 'signup' ? 'Create a Secure Account' : 'Welcome Back'}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {mode === 'signup' ? 'Sign Up for VYRAL' : 'Sign In to Your Account'}
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              {mode === 'signup'
                ? 'Create your password-protected profile to launch campaigns or get paid for clips.'
                : 'Enter your registered email and password to access your dashboard.'}
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex p-1 bg-black/50 border border-white/10 rounded-xl mb-4">
            <button
              type="button"
              id="auth-tab-signup"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'signup'
                  ? 'bg-green-500 text-black shadow-md shadow-green-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              id="auth-tab-signin"
              onClick={() => {
                setMode('signin');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'signin'
                  ? 'bg-green-500 text-black shadow-md shadow-green-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
          </div>

          {/* Role Selection (Only on Sign Up) */}
          {mode === 'signup' && (
            <div className="mb-4">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                I am joining as a:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('clipper')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                    role === 'clipper'
                      ? 'border-green-500 bg-green-500/15 text-green-300 font-bold ring-1 ring-green-500/50'
                      : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  <Scissors className="w-4 h-4 text-green-400" />
                  <span className="text-[11px]">Clipper</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('brand')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                    role === 'brand'
                      ? 'border-green-500 bg-green-500/15 text-green-300 font-bold ring-1 ring-green-500/50'
                      : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-[11px]">Brand</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('creator')}
                  className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                    role === 'creator'
                      ? 'border-green-500 bg-green-500/15 text-green-300 font-bold ring-1 ring-green-500/50'
                      : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  <Video className="w-4 h-4 text-cyan-400" />
                  <span className="text-[11px]">Creator</span>
                </button>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Full Name / Brand Name */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  {role === 'brand' ? 'Company / Brand Name *' : 'Your Name / Creator Alias *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    role === 'brand'
                      ? 'e.g. SilkLuxe Labs'
                      : role === 'clipper'
                      ? 'e.g. Jordan River'
                      : 'e.g. Zack Streamer'
                  }
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                />
              </div>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                id="auth-email-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-gray-300">
                  Password *
                </label>
                {mode === 'signup' && (
                  <span className="text-[10px] text-gray-400">Min. 6 characters</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  id="auth-password-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 bg-black/60 border border-white/15 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Only for Sign Up) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    id="auth-confirm-password-input"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 bg-black/60 border border-white/15 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <Lock className="w-4 h-4" />
                  </div>
                </div>
              </div>
            )}

            {/* Optional Social Handle (Only for Sign Up) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Social Handle / Channel (Optional)
                </label>
                <input
                  type="text"
                  placeholder={role === 'clipper' ? '@myclippingtiktok' : '@brandhandle'}
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-green-500"
                />
              </div>
            )}

            {/* Error Message */}
            {errorMsg && (
              <div className="flex items-start gap-2 text-xs text-red-300 bg-red-500/15 border border-red-500/30 px-3.5 py-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Success Message */}
            {successMsg && (
              <div className="flex items-center gap-2 text-xs text-green-300 bg-green-500/15 border border-green-500/30 px-3.5 py-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              id="auth-submit-btn"
              className="w-full py-3 px-4 bg-green-500 hover:bg-green-400 text-black font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-green-500/25 hover:shadow-green-500/40 hover:scale-[1.01] active:scale-100 flex items-center justify-center gap-2 cursor-pointer mt-3 disabled:opacity-50"
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <span>{mode === 'signup' ? 'Create Account' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Helper */}
          <div className="mt-4 pt-3.5 border-t border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-green-400" />
                <span>Demo Accounts (Password: <code className="text-green-300 font-mono">password123</code>)</span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleFillDemo('brand')}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all cursor-pointer group"
              >
                <div className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-emerald-400" />
                  <span>VoltX Team</span>
                </div>
                <div className="text-[11px] text-green-300 font-mono truncate">brand@voltx.com</div>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('clipper')}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all cursor-pointer group"
              >
                <div className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1">
                  <Scissors className="w-3 h-3 text-green-400" />
                  <span>Alex Rivera</span>
                </div>
                <div className="text-[11px] text-green-300 font-mono truncate">clipper.pro@gmail.com</div>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
