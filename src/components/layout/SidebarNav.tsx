import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Trophy,
  Users,
  Activity,
  Radio,
  Settings,
  Flame,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface SidebarNavProps {
  className?: string;
}

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Matches', path: '/matches', icon: Trophy },
  { name: 'Teams', path: '/teams', icon: Users },
  { name: 'Score Control', path: '/score-control', icon: Activity },
  { name: 'Broadcast Studio', path: '/broadcast-studio', icon: Radio, badge: 'Studio' },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({ className = '' }) => {
  const { currentUser, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <aside
      className={`hidden md:flex flex-col w-64 bg-[#151F30] border-r border-[#24344D] select-none ${className}`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 gap-3 border-b border-[#24344D]">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#16C7B7]/10 border border-[#16C7B7]/30 text-[#16C7B7]">
          <Flame className="w-5 h-5 text-[#16C7B7]" />
        </div>
        <div>
          <span className="font-extrabold text-base tracking-tight text-[#F8FAFC]">
            Cricket<span className="text-[#16C7B7]">Live</span>
          </span>
          <span className="block text-[10px] font-bold tracking-wider text-[#94A3B8] uppercase">
            Studio Suite
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]/80">
          Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-150 group ${
                  isActive
                    ? 'bg-[#16C7B7] text-[#0B1220] shadow-sm font-bold'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1B273D]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-transform duration-150 group-hover:scale-105 ${
                        isActive ? 'text-[#0B1220]' : 'text-[#94A3B8] group-hover:text-[#16C7B7]'
                      }`}
                    />
                    <span>{item.name}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded tracking-wide uppercase ${
                        isActive
                          ? 'bg-[#0B1220]/20 text-[#0B1220]'
                          : 'bg-[#16C7B7]/10 text-[#16C7B7] border border-[#16C7B7]/20'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Session & Logout Footer */}
      <div className="p-3 border-t border-[#24344D] bg-[#0B1220]/40 m-3 rounded-xl border space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1B273D] border border-[#24344D] flex items-center justify-center text-[#16C7B7] shrink-0">
            <UserIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#16C7B7] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
              Authenticated
            </span>
            <p className="text-xs font-semibold text-[#F8FAFC] truncate" title={currentUser?.email || 'Broadcaster'}>
              {currentUser?.email || 'broadcaster@studio'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1B273D] hover:bg-red-500/10 text-[#94A3B8] hover:text-red-400 border border-[#24344D] hover:border-red-500/30 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
        </button>
      </div>
    </aside>
  );
};
