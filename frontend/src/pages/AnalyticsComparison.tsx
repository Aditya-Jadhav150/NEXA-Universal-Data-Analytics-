import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { analyticsApi, datasetApi } from '../lib/api';
import {
  ArrowUpDown, RefreshCw, Calendar, ArrowUpRight, ArrowDownRight,
  TrendingUp, Percent, CheckCircle2, AlertTriangle
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import AnalyticsNav from '../components/navigation/AnalyticsNav';

const formatCompactNumber = (v: any) => {
  const num = Number(v);
  if (isNaN(num)) return String(v ?? '');
  if (Math.abs(num) >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
  if (Math.abs(num) >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  if (Math.abs(num) >= 1e3) return `$${(num / 1e3).toFixed(0)}k`;
  return String(num);
};

export default function AnalyticsComparison() {
  const { currentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [dateCol, setDateCol] = useState('');
  const [metricCol, setMetricCol] = useState('');
  const [compResults, setCompResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.id) return;
    datasetApi.profile(currentDataset.id).then(p => {
      setProfile(p);
      const dates = p.summary?.date_columns || [];
      const nums = p.summary?.numeric_columns || [];
      const curr = p.summary?.currency_columns || [];

      if (dates.length > 0) setDateCol(dates[0]);
      if (curr.length > 0) setMetricCol(curr[0]);
      else if (nums.length > 0) setMetricCol(nums[0]);
    }).catch(() => {});
  }, [currentDataset?.id]);

  useEffect(() => {
    if (dateCol && metricCol) {
      runComparison();
    }
  }, [dateCol, metricCol]);

  const runComparison = () => {
    if (!currentDataset?.id || !dateCol || !metricCol) return;
    setLoading(true);
    analyticsApi.run({
      dataset_id: currentDataset.id,
      operation: 'comparison',
      params: { date_col: dateCol, value_col: metricCol }
    })
      .then(res => setCompResults(res))
      .catch(() => setCompResults(null))
      .finally(() => setLoading(false));
  };

  const numCols = profile?.summary?.numeric_columns || [];
  const dateCols = profile?.summary?.date_columns || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Period Comparison
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Benchmark performance in the current window against the preceding historical baseline.
        </p>
      </div>

      {/* Navigation Pills */}
      <AnalyticsNav />

      {/* Toolbar */}
      <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center gap-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">Date:</span>
          <select
            value={dateCol}
            onChange={e => setDateCol(e.target.value)}
            className="h-8 px-2.5 rounded-lg text-xs font-medium bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)]"
          >
            {dateCols.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">Metric:</span>
          <select
            value={metricCol}
            onChange={e => setMetricCol(e.target.value)}
            className="h-8 px-2.5 rounded-lg text-xs font-medium bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)]"
          >
            {numCols.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <button
          onClick={runComparison}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition cursor-pointer ml-auto shadow-xs"
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Evaluating...' : 'Update'}
        </button>
      </div>

      {/* Comparison Results */}
      {compResults && !compResults.error ? (
        <div className="space-y-6">
          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Prior Period
              </span>
              <div className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1 tabular-nums">
                {formatCompactNumber(compResults.previous_period)}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Preceding interval</div>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Current Period
              </span>
              <div className="text-2xl font-bold tracking-tight text-[var(--accent)] mt-1 tabular-nums">
                {formatCompactNumber(compResults.current_period)}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Active window</div>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Net Delta
              </span>
              <div className={`text-2xl font-bold tracking-tight mt-1 flex items-center gap-1 tabular-nums ${compResults.change >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}`}>
                {compResults.change >= 0 ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                {compResults.change > 0 ? '+' : ''}{formatCompactNumber(compResults.change)}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Absolute variance</div>
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Percentage Shift
              </span>
              <div className={`text-2xl font-bold tracking-tight mt-1 flex items-center gap-1 tabular-nums ${compResults.change_pct >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}`}>
                {compResults.change_pct > 0 ? '+' : ''}{compResults.change_pct}%
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">Relative growth</div>
            </div>
          </div>

          {/* Diagnostic Narrative Card */}
          <Card
            title="Comparative Diagnostic Breakdown"
            subtitle={`Evaluating temporal momentum of ${metricCol}`}
          >
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${compResults.change_pct >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                  {compResults.change_pct >= 0 ? <TrendingUp size={18} /> : <ArrowDownRight size={18} />}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">
                    {compResults.change_pct >= 0 ? 'Expansion Trajectory Detected' : 'Contraction Shift Detected'}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                    Over the current window, <strong className="text-[var(--text-primary)]">{metricCol}</strong> moved from an initial baseline of <strong className="text-[var(--text-primary)] font-mono">{compResults.previous_period?.toLocaleString()}</strong> to <strong className="text-[var(--text-primary)] font-mono">{compResults.current_period?.toLocaleString()}</strong>, representing a net delta of <span className={compResults.change_pct >= 0 ? 'text-emerald-500 font-semibold font-mono' : 'text-rose-500 font-semibold font-mono'}>{compResults.change_pct > 0 ? '+' : ''}{compResults.change_pct}%</span>.
                  </p>
                </div>
              </div>

              {/* Progress comparison visual */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs text-[var(--text-secondary)] font-medium">
                  <span>Prior Period Volume: {compResults.previous_period?.toLocaleString()}</span>
                  <span>Current Period Volume: {compResults.current_period?.toLocaleString()}</span>
                </div>
                <div className="h-3 w-full bg-[var(--bg-surface-subtle)] rounded-full overflow-hidden flex border border-[var(--border-subtle)]">
                  <div
                    className="h-full bg-slate-500/60 transition-all duration-500"
                    style={{ width: `${Math.min(100, (compResults.previous_period / (compResults.previous_period + compResults.current_period || 1)) * 100)}%` }}
                    title="Prior Period"
                  />
                  <div
                    className="h-full bg-[var(--accent)] transition-all duration-500"
                    style={{ width: `${Math.min(100, (compResults.current_period / (compResults.previous_period + compResults.current_period || 1)) * 100)}%` }}
                    title="Current Period"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <div className="p-12 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-default)] rounded-xl">
          {loading ? 'Executing period comparison...' : 'Select date and metric to compare historical intervals.'}
        </div>
      )}
    </div>
  );
}
