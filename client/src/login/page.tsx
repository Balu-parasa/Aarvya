'use client';

import React, { useState, useEffect } from 'react';
import Link from '@/next-compat';
import { useRouter } from '@/next-compat';
import { Mail, Lock, LogIn, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth, getRoleDestination } from '@/context/auth-context';
import { useIsMounted } from '@/hooks/use-is-mounted';
import AarvyaLogo from '@/components/ui/aarvya-logo';
import { GoogleLogin } from '@react-oauth/google';
import { api } from '@/lib/api';

export default function LoginPage({ onLoginSuccess }: { onLoginSuccess?: () => void } = {}) {
  const router = useRouter();

  const [mode, setMode] = useState<'login' | 'reset'>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('mode') === 'reset') return 'reset';
    }
    return 'login';
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login, loginWithGoogle, isAuthenticated, user } = useAuth();
  const isMounted = useIsMounted();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const urlUid = sp.get('uid');
      const urlToken = sp.get('token');
      if (urlUid && urlToken) {
        router.push(`/reset-password?uid=${encodeURIComponent(urlUid)}&token=${encodeURIComponent(urlToken)}`);
        return;
      }
    }
    if (isMounted && isAuthenticated && user && !onLoginSuccess) {
      router.push(getRoleDestination(user.role, user.hasCompletedCheckin));
    }
  }, [isMounted, isAuthenticated, user, onLoginSuccess, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address');
      return;
    }
    if (!password) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login(cleanEmail, password);
      if (onLoginSuccess) {
        onLoginSuccess();
      } else {
        router.push(getRoleDestination(loggedUser.role, loggedUser.hasCompletedCheckin));
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setLoading(true);
    setError(null);
    try {
      const result = await loginWithGoogle('victim', credentialResponse.credential, 'login');
      if (result.success) {
        if (onLoginSuccess) {
          onLoginSuccess();
        } else {
          router.push('/victim');
        }
      } else if (result.notFound) {
        setError('No account exists with this Google account. Please create an account first.');
      } else {
        setError(result.error || 'Google login failed');
      }
    } catch {
      setError('Google authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your registered email address');
      return;
    }
    setLoading(true);
    try {
      await api.forgotPassword(cleanEmail);
      setResetSent(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to send password reset email. Please check the address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center px-4 py-12 relative font-sans">
      {/* Top squircle icon & header */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-16 h-16 bg-white/90 border border-slate-200/90 rounded-2xl flex items-center justify-center shadow-sm mb-3.5 transition-transform hover:scale-105 p-2">
          <AarvyaLogo size={48} />
        </div>
        <h1 className="font-serif text-[27px] sm:text-[30px] font-normal text-[#142334] tracking-tight">
          {mode === 'login' ? 'Welcome to Aarvya' : 'Reset password'}
        </h1>
        <p className="text-[13px] text-[#64748B] mt-1">
          {mode === 'login' ? 'Log in with your verified credentials' : "We'll send you instructions to reset your password"}
        </p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-[420px] bg-white rounded-2xl border border-[#E2E8F0] p-7 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex flex-col gap-1.5 animate-in fade-in">
            <div className="flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
            {error.includes('create an account') && (
              <Link
                href="/register"
                className="mt-1 self-start inline-flex items-center text-xs font-semibold text-[#1E3A5F] underline hover:text-blue-700"
              >
                Go to Create Account →
              </Link>
            )}
          </div>
        )}

        {mode === 'login' ? (
          <>
            {/* Continue with Google */}
            <div className="w-full flex justify-center mb-1">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google sign-in popup was closed or failed')}
                text="continue_with"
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
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@aarvya.gov.in"
                    required
                    autoComplete="email"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#CBD5E1] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] transition-all bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#334155]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setError(null);
                      setResetSent(false);
                    }}
                    className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#CBD5E1] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] transition-all bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-[#193556] hover:bg-[#12263F] text-white text-[13px] font-semibold transition-colors shadow-2xs flex items-center justify-center cursor-pointer mt-5 disabled:opacity-60"
              >
                {loading ? 'Authenticating...' : 'Log in'}
              </button>
            </form>
          </>
        ) : (
          /* Reset Password Mode */
          <div>
            {resetSent ? (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-[#142334] mb-1">
                  Reset link sent!
                </h3>
                <p className="text-xs text-[#64748B] mb-5">
                  We sent password reset instructions to{' '}
                  <span className="font-semibold text-[#0F172A]">{email}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setResetSent(false);
                  }}
                  className="w-full h-11 rounded-xl bg-[#193556] hover:bg-[#12263F] text-white text-[13px] font-semibold transition-colors flex items-center justify-center cursor-pointer"
                >
                  Return to log in
                </button>
              </div>
            ) : (
              <form onSubmit={handleReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">
                    Email address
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

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-[#2A4B72] hover:bg-[#193556] text-white text-[13px] font-semibold transition-colors shadow-2xs flex items-center justify-center cursor-pointer mt-5"
                >
                  {loading ? 'Sending...' : 'Send reset link'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Under card links */}
      <div className="mt-5 text-center">
        {mode === 'login' ? (
          <p className="text-xs text-[#64748B]">
            Don&apos;t have an account?{' '}
            <Link
              href="/register"
              className="text-[#1E3A5F] font-semibold hover:underline"
            >
              Create one
            </Link>
          </p>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className="text-xs text-[#1E3A5F] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to log in
          </button>
        )}
      </div>
    </div>
  );
}