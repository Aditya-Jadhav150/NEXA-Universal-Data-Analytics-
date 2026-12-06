import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { analyticsApi, datasetApi } from '../lib/api';
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis,
  CartesianGrid, Tooltip
} from 'recharts';
import { TrendingUp, RefreshCw, Calendar, ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';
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

export default function AnalyticsTrends() {
  const { currentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [dateCol, setDateCol] = useState('');
  const [metricCol, setMetricCol] = useState('');
  const [freq, setFreq] = useState('M');
  const [trendResults, setTrendResults] = useState<any[]>([]);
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
      runTrend();
    }
  }, [dateCol, metricCol, freq]);

  const runTrend = () => {
    if (!currentDataset?.id || !dateCol || !metricCol) return;
    setLoading(true);
    analyticsApi.run({
      dataset_id: currentDataset.id,
      operation: 'trend',
      params: { date_col: dateCol, value_col: metricCol, freq }
    })
      .then(res => setTrendResults(Array.isArray(res) ? res : []))
      .catch(() => setTrendResults([]))
      .finally(() => setLoading(false));
  };

  const numCols = profile?.summary?.numeric_columns || [];
  const dateCols = profile?.summary?.date_columns || [];

  // Summary calculations over trend
  const values = trendResults.map(r => Number(r.value) || 0);
  const peakVal = values.length > 0 ? Math.max(...values) : 0;
  const floorVal = values.length > 0 ? Math.min(...values) : 0;
  const avgVal = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  const firstVal = values.length > 0 ? values[0] : 0;
  const lastVal = values.length > 0 ? values[values.length - 1] : 0;
  const netGrowth = firstVal > 0 ? ((lastVal - firstVal) / firstVal) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Time-Series Trends
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Evaluate historical trajectory, cadence fluctuations, and period changes across records.
        </p>
      </div>

      {/* Navigation Pills */}
      <AnalyticsNav />

      {/* Control Toolbar */}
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

        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">Cadence:</span>
          <select
            value={freq}
            onChange={e => setFreq(e.target.value)}
            className="h-8 px-2.5 rounded-lg text-xs font-medium bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)]"
          >
            <option value="D">Daily</option>
            <option value="W">Weekly</option>
            <option value="M">Monthly</option>
          </select>
        </div>

        <button
          onClick={runTrend}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition cursor-pointer ml-auto shadow-xs"
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Updating...' : 'Update'}
        </button>
      </div>

      {/* KPI Trend Highlights */}
      {trendResults.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Peak
            </span>
            <div className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1 tabular-nums">
              {formatCompactNumber(peakVal)}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">Maximum period</div>
          </div>

          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Average
            </span>
            <div className="text-2xl font-bold tracking-tight text-[var(--accent)] mt-1 tabular-nums">
              {formatCompactNumber(avgVal)}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">Mean per period</div>
          </div>

          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Lowest
            </span>
            <div className="text-2xl font-bold tracking-tight text-[var(--chart-sky)] mt-1 tabular-nums">
              {formatCompactNumber(floorVal)}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">Minimum period</div>
          </div>

          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Net Change
            </span>
            <div className={`text-2xl font-bold tracking-tight mt-1 flex items-center gap-1 tabular-nums ${netGrowth >= 0 ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}`}>
              {netGrowth >= 0 ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
              {netGrowth > 0 ? '+' : ''}{netGrowth.toFixed(1)}%
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">Period-over-period shift</div>
          </div>
        </div>
      )}

      {/* Main Trend Line Card */}
      {trendResults.length > 0 ? (
        <Card
          title={`${metricCol} Trend`}
          subtitle={`Partitioned by ${dateCol} across ${trendResults.length} periods`}
        >
          <div className="h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendResults} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendPageGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                  tickFormatter={(d: string) => {
                    try {
                      const dt = new Date(d);
                      if (!isNaN(dt.getTime())) {
                        return dt.toLocaleDateString('en-US', { month: 'short', day: freq === 'D' ? 'numeric' : undefined });
                      }
                    } catch {}
                    return String(d).slice(5);
                  }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                  tickFormatter={formatCompactNumber}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-default)',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
                  }}
                  formatter={(val: any) => [
                    typeof val === 'number' ? `$${val.toLocaleString()}` : val,
                    'Value'
                  ]}
                />
                <Area type="monotone" dataKey="value" stroke="var(--chart-1)" strokeWidth={2} fillOpacity={1} fill="url(#trendPageGrad)" name="Value" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      ) : (
        <div className="p-12 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-default)] rounded-xl">
          {loading ? 'Loading trend...' : 'Select a date and metric dimension to plot temporal trends.'}
        </div>
      )}
    </div>
  );
}
