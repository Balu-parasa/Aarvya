'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'victim' | 'counsellor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  case_id?: string;
  hasCompletedCheckin?: boolean;
  distressScore?: number;
  nextCheckinTime?: string;
  symptoms?: string[];
  todayCheckinCompleted?: boolean;
  lastCheckinDate?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<User>;
  loginWithGoogle: (role?: UserRole, googleToken?: string, mode?: 'login' | 'register') => Promise<{ success: boolean; notFound?: boolean; error?: string }>;
  register: (email: string, password: string, name?: string, role?: UserRole) => Promise<User>;
  logout: () => void;
  updateUser: (fields: Partial<User>) => void;
  setHasCompletedCheckin: (completed: boolean) => void;
}

// API base configuration supporting proxy, custom URL, and local fallbacks
const CONFIGURED_API_BASE =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && (process.env?.NEXT_PUBLIC_API_URL || process.env?.VITE_API_URL)) ||
  '';

async function authFetch(endpoint: string, options?: RequestInit): Promise<Response> {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  // Candidate base URLs to try in order
  const candidates: string[] = [];
  if (CONFIGURED_API_BASE) {
    candidates.push(`${CONFIGURED_API_BASE}${cleanEndpoint}`);
  }
  // 1. Relative /api (works with Vite proxy and reverse proxies)
  candidates.push(`/api${cleanEndpoint}`);
  // 2. Production Render cloud backend
  candidates.push(`https://aarvya.onrender.com/api${cleanEndpoint}`);
  // 3. Direct Django loopback IPv4
  candidates.push(`http://127.0.0.1:8000/api${cleanEndpoint}`);
  // 4. Direct Django localhost
  candidates.push(`http://localhost:8000/api${cleanEndpoint}`);

  const uniqueCandidates = [...new Set(candidates)];
  let lastError: any = null;

  for (const url of uniqueCandidates) {
    try {
      const res = await fetch(url, options);
      // If we got a real HTTP response from an API server (even 400 or 401), return it
      if (res.status !== 404 || !url.startsWith('/api')) {
        return res;
      }
    } catch (err) {
      lastError = err;
      // Continue to next candidate
    }
  }

  throw new Error('Unable to connect to the authentication server. Please ensure the Django backend is running on port 8000.');
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const getRoleDestination = (role: UserRole, hasCompletedCheckin?: boolean) => {
  switch (role) {
    case 'victim':
      return hasCompletedCheckin === false ? '/onboarding' : '/victim';
    case 'admin':
      return '/admin';
    case 'counsellor':
    default:
      return '/counsellor';
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('aarvya_user');
        if (stored) {
          return JSON.parse(stored);
        }
      } catch {
        // ignore localStorage errors
      }
    }
    return null;
  });

  // Verify stored token with backend on initial load
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('aarvya_token');
    if (!token) {
      if (user) {
        setUser(null);
        localStorage.removeItem('aarvya_user');
      }
      return;
    }

    authFetch('/auth/me/', {
      headers: {
        'Authorization': `Token ${token}`,
      },
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        }
        if (res.status === 401 || res.status === 403) {
          // Token invalid or revoked
          logout();
        }
        return null;
      })
      .then((data) => {
        if (data && data.user) {
          const syncedUser: User = {
            id: String(data.user.id),
            name: data.user.name || data.user.username,
            email: data.user.email,
            role: data.user.role as UserRole,
            case_id: data.user.case_id,
            hasCompletedCheckin: data.user.has_completed_checkin ?? true,
            distressScore: data.user.distress_score ?? 52,
            nextCheckinTime: data.user.next_checkin_time || 'Tomorrow, 10:30 AM',
            symptoms: data.user.symptoms || [],
          };
          setUser(syncedUser);
          localStorage.setItem('aarvya_user', JSON.stringify(syncedUser));
        }
      })
      .catch(() => {
        // Backend temporarily unavailable; keep offline user state
      });
  }, []);

  const login = async (email: string, password?: string): Promise<User> => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      throw new Error('Please enter both email and password.');
    }

    let res: Response;
    try {
      res = await authFetch('/auth/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
    } catch {
      throw new Error('Unable to connect to the authentication server. Please ensure the backend is running.');
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || 'Invalid email or password.');
    }

    if (!data.user || !data.token) {
      throw new Error('Unexpected response from server.');
    }

    const apiUser: User = {
      id: String(data.user.id),
      name: data.user.name || data.user.username || cleanEmail.split('@')[0],
      email: data.user.email,
      role: data.user.role as UserRole,
      case_id: data.user.case_id,
      hasCompletedCheckin: data.user.has_completed_checkin ?? true,
      distressScore: data.user.distress_score ?? 52,
      nextCheckinTime: data.user.next_checkin_time || 'Tomorrow, 10:30 AM',
      symptoms: data.user.symptoms || [],
    };

    setUser(apiUser);
    try {
      localStorage.setItem('aarvya_user', JSON.stringify(apiUser));
      localStorage.setItem('aarvya_token', data.token);
    } catch {}

    return apiUser;
  };

  const loginWithGoogle = async (
    role: UserRole = 'counsellor',
    googleToken?: string,
    mode: 'login' | 'register' = 'login'
  ): Promise<{ success: boolean; notFound?: boolean; error?: string }> => {
    if (!googleToken) {
      return { success: false, error: 'Google authentication was cancelled or token is missing.' };
    }

    try {
      const res = await authFetch('/auth/google/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: googleToken, role, mode }),
      });

      const data = await res.json();

      if (res.status === 404 && data.not_found) {
        return { success: false, notFound: true, error: data.error };
      }

      if (res.ok && data.user) {
        const apiUser: User = {
          id: String(data.user.id),
          name: data.user.name || data.user.username,
          email: data.user.email,
          role: (data.user.role as UserRole) || role,
          case_id: data.user.case_id,
          hasCompletedCheckin: data.user.has_completed_checkin ?? true,
          distressScore: data.user.distress_score ?? 52,
          nextCheckinTime: data.user.next_checkin_time ?? 'Tomorrow, 10:30 AM',
          symptoms: data.user.symptoms || [],
        };
        setUser(apiUser);
        try {
          localStorage.setItem('aarvya_user', JSON.stringify(apiUser));
          if (data.token) {
            localStorage.setItem('aarvya_token', data.token);
          }
        } catch {}
        return { success: true };
      }

      return { success: false, error: data.error || 'Authentication failed' };
    } catch {
      return { success: false, error: 'Cannot connect to authentication server. Please check your network or server.' };
    }
  };

  const register = async (email: string, password: string, name?: string, role: UserRole = 'victim'): Promise<User> => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      throw new Error('Please enter both email and password.');
    }

    let res: Response;
    try {
      res = await authFetch('/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password, name, role }),
      });
    } catch {
      throw new Error('Unable to connect to registration server. Please ensure the backend is running.');
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || 'Registration failed. Please check your information.');
    }

    if (!data.user || !data.token) {
      throw new Error('Unexpected response from server.');
    }

    const apiUser: User = {
      id: String(data.user.id),
      name: data.user.name || name || cleanEmail.split('@')[0],
      email: data.user.email,
      role: data.user.role as UserRole,
      case_id: data.user.case_id,
      hasCompletedCheckin: false,
      distressScore: 52,
      nextCheckinTime: 'Tomorrow, 10:30 AM',
      symptoms: [],
    };

    setUser(apiUser);
    try {
      localStorage.setItem('aarvya_user', JSON.stringify(apiUser));
      localStorage.setItem('aarvya_token', data.token);
    } catch {}

    return apiUser;
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('aarvya_user');
      localStorage.removeItem('aarvya_token');
    } catch {}
  };

  const updateUser = (fields: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...fields };
      setUser(updated);
      try {
        localStorage.setItem('aarvya_user', JSON.stringify(updated));
      } catch {}
    }
  };

  const setHasCompletedCheckin = (completed: boolean) => {
    updateUser({ hasCompletedCheckin: completed });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        loginWithGoogle,
        register,
        logout,
        updateUser,
        setHasCompletedCheckin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}