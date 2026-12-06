import React from 'react';
import { Database, Plus } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
}

export default function EmptyState({
  title,
  description,
  icon,
  actionText,
  onAction
}: EmptyStateProps) {
  return (
    <div className="p-8 sm:p-12 text-center rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)]/50">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 text-[var(--text-muted)] bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
        {icon || <Database size={22} />}
      </div>
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
        {title}
      </h3>
      <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto mb-4 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
        >
          <Plus size={14} />
          {actionText}
        </button>
      )}
    </div>
  );
}
