'use client';

import React, { useState } from 'react';
import Link from '@/next-compat';
import { useRouter } from '@/next-compat';
import { Mail, Lock, User as UserIcon, UserPlus, AlertCircle, Shield, Briefcase, HeartHandshake } from 'lucide-react';
import { useAuth, UserRole, getRoleDestination } from '@/context/auth-context';
import { GoogleLogin } from '@react-oauth/google';

export default function RegisterPage() {
  const router = useRouter();
  const { register, loginWithGoogle } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('victim');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!cleanName) {
      setError('Please provide your name or chosen alias');
      return;
    }
    if (!cleanEmail) {
      setError('Please provide an email address');
      return;
    }
    if (!password) {
      setError('Please provide a password');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const createdUser = await register(cleanEmail, password, cleanName, role);
      router.push(getRoleDestination(createdUser.role, createdUser.hasCompletedCheckin));
    } catch (err: any) {
      setError(err?.message || 'Failed to create account. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setLoading(true);
    setError(null);
    try {
      const result = await loginWithGoogle(role, credentialResponse.credential, 'register');
      if (result.success) {
        router.push(getRoleDestination(role));
      } else {
        setError(result.error || 'Google sign-up failed');
      }
    } catch {
      setError('Google sign-up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center px-4 py-12 relative font-sans">
      {/* Top squircle icon & header */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-12 h-12 bg-[#122842] text-white rounded-xl flex items-center justify-center shadow-xs mb-3.5 transition-transform hover:scale-105">
          <UserPlus className="w-5 h-5 stroke-[2.2]" />
        </div>
        <h1 className="font-serif text-[27px] sm:text-[30px] font-normal text-[#142334] tracking-tight">
          Create your account
        </h1>
        <p className="text-[13px] text-[#64748B] mt-1">Join the Aarvya Care & Recovery Network</p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-[440px] bg-white rounded-2xl border border-[#E2E8F0] p-7 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Continue with Google */}
        <div className="w-full flex justify-center mb-1">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google sign-up popup was closed or failed')}
            text="signup_with"
            shape="rectangular"
            width="360"
          />
        </div>

        {/* Divider */}
        <div className="relative my-5 flex items-center justify-center">
          <div className="w-full border-t border-[#E2E8F0]" />
          <span className="absolute bg-white px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">
            OR
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Full Name / Alias
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Asha or Dr. Sharma"
                required
                className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#CBD5E1] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] transition-all bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Account Role
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRole('victim')}
                className={`py-2 px-2.5 rounded-xl border text-xs font-medium flex flex-col items-center gap-1 transition cursor-pointer ${
                  role === 'victim'
                    ? 'border-[#1E3A5F] bg-[#1E3A5F]/5 text-[#1E3A5F] font-semibold ring-1 ring-[#1E3A5F]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <HeartHandshake className="w-4 h-4 text-emerald-600" />
                <span>Victim / Citizen</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('counsellor')}
                className={`py-2 px-2.5 rounded-xl border text-xs font-medium flex flex-col items-center gap-1 transition cursor-pointer ${
                  role === 'counsellor'
                    ? 'border-[#1E3A5F] bg-[#1E3A5F]/5 text-[#1E3A5F] font-semibold ring-1 ring-[#1E3A5F]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Shield className="w-4 h-4 text-blue-600" />
                <span>Counsellor</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`py-2 px-2.5 rounded-xl border text-xs font-medium flex flex-col items-center gap-1 transition cursor-pointer ${
                  role === 'admin'
                    ? 'border-[#1E3A5F] bg-[#1E3A5F]/5 text-[#1E3A5F] font-semibold ring-1 ring-[#1E3A5F]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Briefcase className="w-4 h-4 text-amber-600" />
                <span>Administrator</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#CBD5E1] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] transition-all bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#CBD5E1] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] transition-all bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                required
                className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#CBD5E1] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] transition-all bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#193556] hover:bg-[#12263F] text-white text-[13px] font-semibold transition-colors shadow-2xs flex items-center justify-center cursor-pointer mt-5 disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      </div>

      {/* Under card link */}
      <p className="mt-5 text-center text-xs text-[#64748B]">
        Already have an account?{' '}
        <Link
          href="/login"
          className="text-[#1E3A5F] font-semibold hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}