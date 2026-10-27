import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  isElevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  title,
  subtitle,
  headerAction,
  footer,
  isElevated = false,
}) => {
  return (
    <div
      className={`rounded-xl border border-[#24344D] transition-all duration-150 ${
        isElevated ? 'bg-[#1B273D] shadow-lg shadow-black/20' : 'bg-[#151F30]'
      } ${className}`}
    >
      {(title || subtitle || headerAction) && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#24344D]/70">
          <div>
            {title && (
              <h3 className="text-base font-semibold text-[#F8FAFC] tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}

      <div className="p-5">{children}</div>

      {footer && (
        <div className="px-5 py-3 border-t border-[#24344D]/70 bg-[#0B1220]/30 rounded-b-xl">
          {footer}
        </div>
      )}
    </div>
  );
};
