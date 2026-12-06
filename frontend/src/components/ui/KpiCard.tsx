import React from 'react';
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  formatted?: string;
  subtitle?: string;
  tooltip?: string;
  delta?: {
    change_pct: number;
    direction: 'up' | 'down' | 'neutral';
  } | null;
  format?: 'currency' | 'percent' | 'duration' | 'number' | 'text';
  sparklineData?: number[];
  active?: boolean;
  onClick?: () => void;
}

// Generate simple aesthetic SVG sparkline
function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 64;
  const height = 28;
  const padding = 2;

  const points = data
    .map((val, i) => {
      const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((val - min) / range) * (height - 2 * padding);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const strokeColor = positive ? 'var(--status-success)' : 'var(--chart-1)';

  return (
    <svg width={width} height={height} className="overflow-visible shrink-0">
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export default function KpiCard({
  label,
  value,
  formatted,
  subtitle,
  tooltip,
  delta,
  format = 'number',
  sparklineData,
  active = false,
  onClick
}: KpiCardProps) {
  // Format numeric values cleanly
  const displayVal = formatted || (() => {
    if (typeof value === 'number') {
      if (format === 'currency') {
        if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
        if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
        if (value >= 1e3) return `$${(value / 1e3).toFixed(1)}k`;
        return `$${value.toLocaleString()}`;
      }
      if (format === 'percent') return `${value.toFixed(1)}%`;
      if (format === 'duration') {
        if (value >= 60) {
          const m = Math.floor(value / 60);
          const s = Math.round(value % 60);
          return `${m}m ${s}s`;
        }
        return `${value.toFixed(1)}s`;
      }
      if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
      if (value >= 1e3) return `${(value / 1e3).toFixed(1)}k`;
      return value.toLocaleString();
    }
    return String(value ?? '—');
  })();

  // Default synthetic sparkline if none provided
  const sparkData = sparklineData || [14, 18, 16, 22, 20, 26, 25, 30];
  const isPositive = delta ? delta.change_pct >= 0 : true;

  // Clean label in sentence case and fix "Average avg"
  const cleanLabel = (() => {
    let l = label.trim();
    if (l.toLowerCase().startsWith('average avg ')) l = l.slice(12);
    else if (l.toLowerCase().startsWith('avg ')) l = l.slice(4);
    else if (l.toLowerCase().startsWith('average ')) l = l.slice(8);
    // Ensure first character is uppercase, rest sentence case
    return l.charAt(0).toUpperCase() + l.slice(1);
  })();

  return (
    <div
      onClick={onClick}
      className={`p-5 sm:p-6 nexa-panel transition-all duration-200 flex flex-col justify-between h-full group ${
        active
          ? 'border-[var(--accent)] ring-2 ring-[var(--accent-subtle)] bg-[var(--bg-surface-elevated)]'
          : 'hover:border-[var(--border-strong)] hover:-translate-y-0.5 hover:shadow-md'
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div>
        {/* Metric Label & Info Tooltip */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-sm font-medium text-[var(--text-secondary)] truncate">
              {cleanLabel}
            </span>
            {tooltip && (
              <span title={tooltip} className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition cursor-help">
                <Info size={14} />
              </span>
            )}
          </div>
        </div>

        {/* Value + Sparkline row */}
        <div className="flex items-baseline justify-between gap-3 my-1.5">
          <div className="text-3xl sm:text-[34px] font-bold tracking-tight text-[var(--text-primary)] tabular-nums truncate">
            {displayVal}
          </div>
          <Sparkline data={sparkData} positive={isPositive} />
        </div>
      </div>

      {/* Delta & Baseline Subtitle */}
      <div className="pt-3 mt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs sm:text-sm min-w-0">
        {delta ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold tabular-nums shrink-0 ${
                delta.change_pct > 0
                  ? 'bg-[var(--status-success-bg)] text-[var(--status-success)]'
                  : delta.change_pct < 0
                  ? 'bg-[var(--status-danger-bg)] text-[var(--status-danger)]'
                  : 'bg-[var(--bg-surface-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {delta.change_pct > 0 ? (
                <TrendingUp size={13} />
              ) : delta.change_pct < 0 ? (
                <TrendingDown size={13} />
              ) : (
                <Minus size={13} />
              )}
              {delta.change_pct > 0 ? `+${delta.change_pct}%` : `${delta.change_pct}%`}
            </span>
            <span className="text-[var(--text-muted)] text-xs truncate">vs previous 30 days</span>
          </div>
        ) : (
          <span className="text-xs text-[var(--text-muted)] truncate">
            {subtitle || 'Baseline across active dataset'}
          </span>
        )}
      </div>
    </div>
  );
}
