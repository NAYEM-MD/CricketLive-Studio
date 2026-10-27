import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SidebarNav } from './SidebarNav';
import { BottomNav } from './BottomNav';
import { Flame, ShieldCheck, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const AppLayout: React.FC = () => {
  const location = useLocation();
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
    <div className="flex h-screen w-screen overflow-hidden bg-[#0B1220] text-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <SidebarNav />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 flex items-center justify-between px-4 sm:px-6 border-b border-[#24344D] bg-[#151F30]/60 backdrop-blur-sm shrink-0">
          {/* Mobile Brand */}
          <div className="flex items-center gap-2.5 md:hidden">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#16C7B7]/10 border border-[#16C7B7]/30 text-[#16C7B7]">
              <Flame className="w-4 h-4 text-[#16C7B7]" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-[#F8FAFC]">
              Cricket<span className="text-[#16C7B7]">Live</span>
            </span>
          </div>

          {/* Environment Banner / Auth Active Label */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B273D] border border-[#24344D] text-xs font-semibold text-[#94A3B8]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#16C7B7]" />
            <span>Module 02: Firebase Auth</span>
            <span className="w-1 h-1 rounded-full bg-[#94A3B8]/40"></span>
            <span className="text-[#16C7B7]">Protected Session</span>
          </div>

          {/* Right Header Status Actions */}
          <div className="flex items-center gap-3">
            {/* Authenticated User Email */}
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#1B273D] border border-[#24344D] text-xs text-[#94A3B8]">
              <UserIcon className="w-3.5 h-3.5 text-[#16C7B7]" />
              <span className="font-medium text-[#F8FAFC] max-w-[140px] sm:max-w-[200px] truncate" title={currentUser?.email || 'Broadcaster'}>
                {currentUser?.email || 'broadcaster'}
              </span>
            </div>

            {/* Mobile / Fast Sign Out Button */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="p-2 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-red-500/10 border border-[#24344D] hover:border-red-500/30 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Page Body */}
        <main
          key={location.pathname}
          className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-24 md:pb-8"
        >
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
};
