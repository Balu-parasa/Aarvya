'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Link from '@/next-compat';
import { useRouter } from '@/next-compat';
import { Lock, ArrowLeft, CheckCircle2, AlertCircle, KeyRound, ShieldCheck } from 'lucide-react';
import AarvyaLogo from '@/components/ui/aarvya-logo';
import { api } from '@/lib/api';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [searchParams] = useSearchParams();

  // Synchronously extract uid & token from search params or window.location
  const getParam = (key: string): string => {
    const valFromHook = searchParams.get(key);
    if (valFromHook) return valFromHook;
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      return sp.get(key) || '';
    }
    return '';
  };

  const uid = getParam('uid');
  const token = getParam('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!uid || !token) {
      setError('Missing reset token. Please open the link directly from your email.');
      return;
    }

    if (!password) {
      setError('Please enter a new password');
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
      await api.resetPasswordConfirm({
        uid,
        token,
        password,
      });
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    } catch (err: any) {
      setError(err?.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  const hasValidTokenParams = Boolean(uid && token);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center px-4 py-12 relative font-sans">
      {/* Top Header & Logo */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-16 h-16 bg-white/90 border border-slate-200/90 rounded-2xl flex items-center justify-center shadow-sm mb-3.5 transition-transform hover:scale-105 p-2">
          <AarvyaLogo size={48} />
        </div>
        <h1 className="font-serif text-[27px] sm:text-[30px] font-normal text-[#142334] tracking-tight">
          {hasValidTokenParams ? 'Set New Password' : 'Password Reset'}
        </h1>
        <p className="text-[13px] text-[#64748B] mt-1 text-center max-w-sm">
          {hasValidTokenParams
            ? 'Enter your new password below to update your account'
            : 'Request a secure link to reset your account password'}
        </p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-[420px] bg-white rounded-2xl border border-[#E2E8F0] p-7 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xs">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-semibold text-[#142334] mb-1">
              Password Reset Complete!
            </h3>
            <p className="text-xs text-[#64748B] mb-5">
              Your password has been successfully updated. Redirecting you to login...
            </p>
            <Link
              href="/login"
              className="w-full h-11 rounded-xl bg-[#193556] hover:bg-[#12263F] text-white text-[13px] font-semibold transition-colors flex items-center justify-center cursor-pointer"
            >
              Log in now
            </Link>
          </div>
        ) : !hasValidTokenParams ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#142334] mb-1">
                Direct Link Required
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                To set a new password, please click the <strong>&quot;Set New Password&quot;</strong> button directly in the email sent to your inbox.
              </p>
            </div>
            <Link
              href="/login?mode=reset"
              className="inline-flex w-full h-11 rounded-xl bg-[#193556] hover:bg-[#12263F] text-white text-[13px] font-semibold items-center justify-center transition-colors cursor-pointer"
            >
              Request New Reset Link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Reset token verified. You can now set your new password.</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                  autoFocus
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#CBD5E1] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] transition-all bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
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
              {loading ? 'Updating Password...' : 'Save New Password'}
            </button>
          </form>
        )}
      </div>

      {/* Under Card Link */}
      <div className="mt-5 text-center">
        <Link
          href="/login"
          className="text-xs text-[#1E3A5F] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to log in
        </Link>
      </div>
    </div>
  );
}