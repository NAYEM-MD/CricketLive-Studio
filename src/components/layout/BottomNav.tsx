import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Trophy,
  Users,
  Activity,
  Radio,
  Settings,
} from 'lucide-react';

const mobileNavItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Matches', path: '/matches', icon: Trophy },
  { name: 'Score', path: '/score-control', icon: Activity },
  { name: 'Studio', path: '/broadcast-studio', icon: Radio },
  { name: 'Teams', path: '/teams', icon: Users },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export const BottomNav: React.FC = () => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#151F30]/95 backdrop-blur-md border-t border-[#24344D] px-2 py-1 safe-area-pb">
      <div className="grid grid-cols-6 gap-1 max-w-lg mx-auto">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-[10px] font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'text-[#16C7B7]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`p-1 rounded-md transition-colors ${
                      isActive ? 'bg-[#16C7B7]/15 text-[#16C7B7]' : 'text-[#94A3B8]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="truncate max-w-full mt-0.5 text-[10px] leading-tight">
                    {item.name}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
