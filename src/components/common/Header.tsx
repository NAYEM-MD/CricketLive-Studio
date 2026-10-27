import React from 'react';

export interface HeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badgeText?: string;
  isLive?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  description,
  actions,
  badgeText,
  isLive = false,
}) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-[#24344D]">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] tracking-tight">
            {title}
          </h1>
          {isLive && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-red-500/10 text-red-400 border border-red-500/30 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              LIVE
            </span>
          )}
          {badgeText && !isLive && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-[#24344D] text-[#16C7B7]">
              {badgeText}
            </span>
          )}
        </div>
        {description && (
          <p className="mt-1 text-sm text-[#94A3B8]">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {actions}
        </div>
      )}
    </div>
  );
};
