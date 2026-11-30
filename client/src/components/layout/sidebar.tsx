'use client';

import { useState } from 'react';
import Link from '@/next-compat';
import {
  LayoutDashboard,
  ShieldAlert,
  Users,
  Bell,
  ClipboardList,
  GitFork,
  Settings,
  Shield,
  Cpu,
  LogOut,
  Briefcase,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import AarvyaLogo from '@/components/ui/aarvya-logo';

interface SidebarProps {
  currentView?: string;
  onViewChange?: (view: string) => void;
}

export default function Sidebar({ currentView = 'overview', onViewChange }: SidebarProps) {
  const { logout, user } = useAuth();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'priority', label: 'Priority cases', icon: ShieldAlert },
    { id: 'caseload', label: 'My caseload', icon: Users },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'logs', label: 'Intervention logs', icon: ClipboardList },
    { id: 'referrals', label: 'Referrals', icon: GitFork },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      <aside className="hidden lg:flex flex-col w-64 border-r border-[#DBE2EB] bg-white h-screen fixed top-0 left-0 z-30">
        {/* Brand Header */}
        <div className="flex h-16 items-center px-6 border-b border-[#DBE2EB]">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-white/90 border border-slate-200/80 shadow-xs flex items-center justify-center p-1 group-hover:scale-105 group-hover:shadow-md transition-all duration-300">
              <AarvyaLogo size={30} interactive={false} />
            </div>
            <div>
              <span className="text-lg font-bold text-[#142334] tracking-tight group-hover:text-teal-900 transition-colors">Aarvya</span>
              <p className="text-[9px] tracking-wider font-bold text-slate-400 uppercase -mt-1">WELL-BEING SUPPORT</p>
            </div>
          </Link>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col justify-between">
          <div>
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              COUNSELLOR PORTAL
            </p>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange && onViewChange(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? 'bg-[#0F172A] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Governance Section */}
          <div className="pt-4 border-t border-slate-200">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              GOVERNANCE
            </p>

            <div className="space-y-1">
              <Link
                href="/privacy"
                className="flex items-center gap-3 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
              >
                <Shield className="w-4 h-4 text-slate-400" />
                <span>Privacy & safety</span>
              </Link>
              <Link
                href="/architecture"
                className="flex items-center gap-3 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
              >
                <Cpu className="w-4 h-4 text-slate-400" />
                <span>Architecture</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-slate-400 group-hover:text-red-500" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
