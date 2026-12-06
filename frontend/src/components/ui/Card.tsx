import React, { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  badge?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export default function Card({
  title,
  subtitle,
  badge,
  action,
  children,
  className = '',
  noPadding = false
}: CardProps) {
  return (
    <div
      className={`nexa-panel flex flex-col transition-all duration-150 ${className}`}
    >
      {(title || action) && (
        <div className="px-5 py-4 sm:px-6 sm:py-4.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 shrink-0 min-w-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              {title && (
                <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)] truncate">
                  {title}
                </h3>
              )}
              {badge}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
        </div>
      )}

      <div className={`flex-1 min-w-0 flex flex-col ${noPadding ? '' : 'p-5 sm:p-6 lg:p-7'}`}>
        {children}
      </div>
    </div>
  );
}
