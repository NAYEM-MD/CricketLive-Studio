import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Flame } from 'lucide-react';

export const ProtectedRoute: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-[#0B1220] flex flex-col items-center justify-center gap-4 text-[#F8FAFC]">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-[#16C7B7]/20 border-t-[#16C7B7] animate-spin"></div>
          <Flame className="w-5 h-5 text-[#16C7B7] absolute" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wide text-[#F8FAFC]">CricketLive Studio</p>
          <p className="text-xs text-[#94A3B8] mt-1">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    // Preserve attempted destination in route state
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
