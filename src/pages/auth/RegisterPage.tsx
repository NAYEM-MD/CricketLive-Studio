import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Flame, Lock, Mail, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/common/Button';

export const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, isConfigured, formatAuthError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/';

  const validate = (): boolean => {
    if (!email.trim()) {
      setError('Please enter your email address.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please provide a valid email format (e.g. user@example.com).');
      return false;
    }
    if (!password) {
      setError('Please enter a password.');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validate()) return;

    try {
      setIsSubmitting(true);
      await register(email.trim(), password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#0B1220] flex flex-col justify-center items-center px-4 py-12 text-[#F8FAFC]">
      {/* Brand Header */}
      <div className="flex flex-col items-center mb-8">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#16C7B7]/10 border border-[#16C7B7]/30 text-[#16C7B7] mb-3">
          <Flame className="w-6 h-6 text-[#16C7B7]" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Cricket<span className="text-[#16C7B7]">Live</span> Studio
        </h1>
        <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
          Register a new broadcaster profile
        </p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md bg-[#151F30] border border-[#24344D] rounded-2xl p-6 sm:p-8 shadow-2xl">
        {!isConfigured && (
          <div className="mb-6 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Firebase Setup Required</span>
              <span>
                To create live accounts in Firebase Authentication, specify project credentials in <code className="text-[#16C7B7]">.env.local</code>.
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Work Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="producer@cricketlive.tv"
                className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl pl-9 pr-3 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#16C7B7] transition-all"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Create Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl pl-9 pr-3 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#16C7B7] transition-all"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full bg-[#0B1220] border border-[#24344D] focus:border-[#16C7B7] rounded-xl pl-9 pr-3 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#16C7B7] transition-all"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B1220] border border-[#24344D] text-[11px] text-[#94A3B8] space-y-1">
            <div className="flex items-center gap-1.5 text-[#F8FAFC]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16C7B7]" />
              <span>Standard Firebase Auth Security</span>
            </div>
            <p>Password is encrypted client-side using Firebase Auth protocol.</p>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full justify-center"
              isLoading={isSubmitting}
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
            >
              Complete Registration
            </Button>
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-[#24344D] text-center text-xs text-[#94A3B8]">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from: { pathname: redirectPath } }}
            className="text-[#16C7B7] font-semibold hover:underline"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
