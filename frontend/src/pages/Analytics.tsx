import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { analyticsApi, datasetApi } from '../lib/api';
import {
  Calculator, RefreshCw, Download, Layers,
  BarChart3, CheckCircle2, SlidersHorizontal, Info, TrendingUp
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import AnalyticsNav from '../components/navigation/AnalyticsNav';

export default function Analytics() {
  const { currentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [descriptiveStats, setDescriptiveStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.id) return;
    datasetApi.profile(currentDataset.id)
      .then(p => setProfile(p))
      .catch(() => {});
    loadDescriptive();
  }, [currentDataset?.id]);

  const loadDescriptive = () => {
    if (!currentDataset?.id) return;
    setLoading(true);
    analyticsApi.run({ dataset_id: currentDataset.id, operation: 'descriptive' })
      .then(res => setDescriptiveStats(res))
      .catch(() => setDescriptiveStats(null))
      .finally(() => setLoading(false));
  };

  const exportDescriptiveCsv = () => {
    if (!descriptiveStats || descriptiveStats.error) return;
    const headers = ['Column Feature', 'Count', 'Mean', 'Std Dev', 'Min', 'Q1 (25%)', 'Median (50%)', 'Q3 (75%)', 'Max', 'Skewness'];
    const rows = Object.entries(descriptiveStats).map(([col, s]: [string, any]) => [
      `"${col}"`,
      s.count ?? '',
      s.mean ?? '',
      s.std ?? '',
      s.min ?? '',
      s.q25 ?? '',
      s.median ?? '',
      s.q75 ?? '',
      s.max ?? '',
      s.skewness ?? ''
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${currentDataset?.name || 'dataset'}_descriptive_statistics.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const numCols = profile?.summary?.numeric_columns || [];
  const catCols = profile?.summary?.categorical_columns || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Summary & Descriptive Statistics
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Central tendency, dispersion, interquartile ranges, and distribution skewness across all quantitative dimensions.
        </p>
      </div>

      {/* Navigation Pills */}
      <AnalyticsNav />

      {/* Metric Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Total Records
          </span>
          <div className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1 tabular-nums">
            {currentDataset?.row_count?.toLocaleString() || '0'}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">
            Active dataset records
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Numeric Columns
          </span>
          <div className="text-2xl font-bold tracking-tight text-[var(--accent)] mt-1 tabular-nums">
            {numCols.length}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">
            Quantitative columns evaluated
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Categorical Attributes
          </span>
          <div className="text-2xl font-bold tracking-tight text-[var(--chart-sky)] mt-1 tabular-nums">
            {catCols.length}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">
            Segmentable categorical fields
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Data Quality
          </span>
          <div className="text-2xl font-bold tracking-tight text-[var(--status-success)] mt-1 tabular-nums">
            {currentDataset?.quality_score || 94} / 100
          </div>
          <div className="text-xs text-[var(--status-success)] mt-1 flex items-center gap-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-success)]" /> Quality Grade
          </div>
        </div>
      </div>

      {/* Main Descriptive Statistics Table Card */}
      <Card
        title="Descriptive Statistics Table"
        subtitle="Calculated over quantitative dimensions in active dataset"
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={exportDescriptiveCsv}
              disabled={!descriptiveStats || descriptiveStats.error}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <Download size={12} /> Export CSV
            </button>
            <button
              onClick={loadDescriptive}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition cursor-pointer shadow-xs"
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Recalculate
            </button>
          </div>
        }
        noPadding
      >
        {descriptiveStats && !descriptiveStats.error ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-surface-subtle)]/50">
                  <th className="py-3 px-4 font-semibold">Column</th>
                  <th className="py-3 px-3 font-semibold text-right">Count</th>
                  <th className="py-3 px-3 font-semibold text-right">Mean</th>
                  <th className="py-3 px-3 font-semibold text-right">Std Dev</th>
                  <th className="py-3 px-3 font-semibold text-right">Min</th>
                  <th className="py-3 px-3 font-semibold text-right">25% (Q1)</th>
                  <th className="py-3 px-3 font-semibold text-right">Median</th>
                  <th className="py-3 px-3 font-semibold text-right">75% (Q3)</th>
                  <th className="py-3 px-3 font-semibold text-right">Max</th>
                  <th className="py-3 px-4 font-semibold text-right">Skewness</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(descriptiveStats).map(([col, s]: [string, any]) => (
                  <tr key={col} className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)] transition">
                    <td className="py-3 px-4 font-semibold text-[var(--text-primary)] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                      <span>{col}</span>
                    </td>
                    <td className="py-3 px-3 tabular-nums text-right text-[var(--text-secondary)]">
                      {s.count?.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-right font-medium text-[var(--accent)]">
                      {s.mean?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-right text-[var(--text-secondary)]">
                      {s.std?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-right text-[var(--text-secondary)]">
                      {s.min?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-right text-[var(--text-secondary)]">
                      {s.q25?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-right font-medium text-[var(--text-primary)]">
                      {s.median?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-right text-[var(--text-secondary)]">
                      {s.q75?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-right text-[var(--text-secondary)]">
                      {s.max?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className={`py-3 px-4 tabular-nums text-right ${s.skewness > 1 || s.skewness < -1 ? 'text-[var(--status-warning)]' : 'text-[var(--text-muted)]'}`}>
                      {s.skewness?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-xs text-[var(--text-muted)]">
            {loading ? 'Computing full-spectrum summary metrics...' : 'No quantitative columns discovered in active schema.'}
          </div>
        )}
      </Card>
    </div>
  );
}
