import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Flame } from 'lucide-react';

export const PublicRoute: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-[#0B1220] flex flex-col items-center justify-center gap-4 text-[#F8FAFC]">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-[#16C7B7]/20 border-t-[#16C7B7] animate-spin"></div>
          <Flame className="w-5 h-5 text-[#16C7B7] absolute" />
        </div>
      </div>
    );
  }

  if (currentUser) {
    // Redirect authenticated users away from Login/Register back to intended destination or home
    const destination = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/';
    return <Navigate to={destination} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
