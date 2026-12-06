import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';
  size?: 'sm' | 'md';
  className?: string;
}

export default function Badge({
  children,
  variant = 'neutral',
  size = 'sm',
  className = ''
}: BadgeProps) {
  const variantStyles = {
    neutral: 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    success: 'bg-[var(--status-success-bg)] text-[var(--status-success)] border-emerald-500/20',
    warning: 'bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-amber-500/20',
    danger: 'bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-rose-500/20',
    info: 'bg-[var(--status-info-bg)] text-[var(--status-info)] border-sky-500/20',
    accent: 'bg-[var(--accent-subtle)] text-[var(--accent)] border-[var(--accent-border)]',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs font-semibold',
    md: 'px-2.5 py-1 text-xs font-bold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 border rounded-full uppercase tracking-wider font-medium ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
}
