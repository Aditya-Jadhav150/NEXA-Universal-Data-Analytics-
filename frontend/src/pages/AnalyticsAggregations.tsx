import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { analyticsApi, datasetApi } from '../lib/api';
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell
} from 'recharts';
import { Layers, Download, RefreshCw, Filter, PieChart as PieIcon, BarChart2 } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import AnalyticsNav from '../components/navigation/AnalyticsNav';

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6', '#14b8a6', '#f97316'];

const formatCompactNumber = (v: any) => {
  const num = Number(v);
  if (isNaN(num)) return String(v ?? '');
  if (Math.abs(num) >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
  if (Math.abs(num) >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  if (Math.abs(num) >= 1e3) return `$${(num / 1e3).toFixed(0)}k`;
  return String(num);
};

export default function AnalyticsAggregations() {
  const { currentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [groupByCol, setGroupByCol] = useState('');
  const [aggCol, setAggCol] = useState('');
  const [aggFunc, setAggFunc] = useState('sum');
  const [aggResults, setAggResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.id) return;
    datasetApi.profile(currentDataset.id).then(p => {
      setProfile(p);
      const catCols = p.summary?.categorical_columns || [];
      const numCols = p.summary?.numeric_columns || [];
      const currCols = p.summary?.currency_columns || [];

      if (catCols.length > 0) setGroupByCol(catCols[0]);
      if (currCols.length > 0) setAggCol(currCols[0]);
      else if (numCols.length > 0) setAggCol(numCols[0]);
    }).catch(() => {});
  }, [currentDataset?.id]);

  useEffect(() => {
    if (groupByCol && aggCol) {
      runAggregate();
    }
  }, [groupByCol, aggCol, aggFunc]);

  const runAggregate = () => {
    if (!currentDataset?.id || !groupByCol || !aggCol) return;
    setLoading(true);
    analyticsApi.run({
      dataset_id: currentDataset.id,
      operation: 'aggregate',
      params: { group_by: groupByCol, agg_column: aggCol, agg_func: aggFunc }
    })
      .then(res => setAggResults(Array.isArray(res) ? res : []))
      .catch(() => setAggResults([]))
      .finally(() => setLoading(false));
  };

  const exportAggregateCsv = () => {
    if (!aggResults || aggResults.length === 0) return;
    const headers = [groupByCol, `${aggFunc.toUpperCase()}_${aggCol}`];
    const rows = aggResults.map(r => [`"${String(r[groupByCol]).replace(/"/g, '""')}"`, r.value ?? '']);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${currentDataset?.name || 'dataset'}_aggregate_${groupByCol}_${aggCol}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const numCols = profile?.summary?.numeric_columns || [];
  const catCols = profile?.summary?.categorical_columns || [];
  const totalVal = aggResults.reduce((acc, r) => acc + (Number(r.value) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Categorical Aggregations
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Slice and aggregate measures across any categorical segment or dimension.
        </p>
      </div>

      {/* Navigation Pills */}
      <AnalyticsNav />

      {/* Aggregation Control Panel */}
      <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center gap-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">Group by:</span>
          <select
            value={groupByCol}
            onChange={e => setGroupByCol(e.target.value)}
            className="h-8 px-2.5 rounded-lg text-xs font-medium bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)]"
          >
            {catCols.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">Metric:</span>
          <select
            value={aggCol}
            onChange={e => setAggCol(e.target.value)}
            className="h-8 px-2.5 rounded-lg text-xs font-medium bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)]"
          >
            {numCols.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">Function:</span>
          <select
            value={aggFunc}
            onChange={e => setAggFunc(e.target.value)}
            className="h-8 px-2.5 rounded-lg text-xs font-medium bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)]"
          >
            <option value="sum">Sum (Total)</option>
            <option value="mean">Average</option>
            <option value="count">Count</option>
            <option value="median">Median</option>
            <option value="max">Maximum</option>
            <option value="min">Minimum</option>
          </select>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {aggResults.length > 0 && (
            <button
              onClick={exportAggregateCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition cursor-pointer shadow-xs"
            >
              <Download size={12} /> Export CSV
            </button>
          )}
          <button
            onClick={runAggregate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition cursor-pointer shadow-xs"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Computing...' : 'Recalculate'}
          </button>
        </div>
      </div>

      {/* Visualizations Grid */}
      {aggResults.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Main Bar Chart */}
          <div className="lg:col-span-2">
            <Card
              title={`${aggFunc.toUpperCase()} of ${aggCol} by ${groupByCol}`}
              subtitle={`Total: ${formatCompactNumber(totalVal)}`}
            >
              <div className="h-80 w-full pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={aggResults.slice(0, 15)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey={groupByCol} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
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
                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                      }}
                      formatter={(val: any) => [
                        typeof val === 'number' ? `$${val.toLocaleString()}` : val,
                        aggFunc.toUpperCase()
                      ]}
                    />
                    <Bar dataKey="value" fill="var(--chart-1)" radius={[4, 4, 0, 0]} name="Value" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Share Breakdown Donut */}
          <div>
            <Card
              title="Relative Share"
              subtitle="Proportional category allocation"
            >
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={aggResults.slice(0, 6)}
                      dataKey="value"
                      nameKey={groupByCol}
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      innerRadius={45}
                      paddingAngle={3}
                    >
                      {aggResults.slice(0, 6).map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-surface-elevated)',
                        borderColor: 'var(--border-default)',
                        borderRadius: '0.5rem',
                        fontSize: '11px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
                {aggResults.slice(0, 5).map((r, i) => {
                  const pct = totalVal > 0 ? ((Number(r.value) / totalVal) * 100).toFixed(1) : '0';
                  return (
                    <div key={i} className="flex justify-between items-center">
                      <span className="truncate flex items-center gap-2 text-[var(--text-secondary)]">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                        <span className="truncate">{String(r[groupByCol])}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                          {Number(r.value)?.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                        </span>
                        <span className="text-xs font-mono text-[var(--text-muted)] w-10 text-right">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Detailed Data Breakdown Table */}
          <div className="lg:col-span-3">
            <Card
              title="Segment Ledger Breakdown"
              subtitle={`Complete aggregated summary for all ${aggResults.length} segments`}
              noPadding
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-surface-subtle)]/50">
                      <th className="py-3 px-4 font-semibold">{groupByCol} Segment</th>
                      <th className="py-3 px-4 font-semibold text-right">{aggFunc.toUpperCase()} Value</th>
                      <th className="py-3 px-4 font-semibold text-right">Contribution %</th>
                      <th className="py-3 px-4 font-semibold text-right">Relative Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aggResults.map((r, idx) => {
                      const pct = totalVal > 0 ? (Number(r.value) / totalVal) * 100 : 0;
                      return (
                        <tr key={idx} className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)] transition">
                          <td className="py-2.5 px-4 font-semibold text-[var(--text-primary)] flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }} />
                            <span>{String(r[groupByCol])}</span>
                          </td>
                          <td className="py-2.5 px-4 font-mono text-right font-medium text-[var(--accent)]">
                            {Number(r.value)?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-right text-[var(--text-secondary)]">
                            {pct.toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <div className="w-24 bg-[var(--bg-surface-subtle)] rounded-full h-1.5 ml-auto overflow-hidden">
                              <div className="h-full bg-[var(--accent)] rounded-full" style={{ width: `${Math.min(100, pct)}%` }} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-default)] rounded-xl">
          {loading ? 'Executing aggregation engine...' : 'Select grouping and measure columns to compute aggregations.'}
        </div>
      )}
    </div>
  );
}
