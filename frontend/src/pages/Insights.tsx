import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { insightApi } from '../lib/api';
import {
  Lightbulb, AlertTriangle, TrendingUp, TrendingDown,
  ShieldAlert, CheckCircle2, Filter, Search, ArrowRight,
  Zap, Info, Sparkles
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

export default function Insights() {
  const { currentWorkspace, currentDataset, datasets, setCurrentDataset } = useApp();
  const [insights, setInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    setLoading(true);
    insightApi.list(currentWorkspace.id, currentDataset?.id)
      .then(res => setInsights(Array.isArray(res) ? res : []))
      .catch(() => setInsights([]))
      .finally(() => setLoading(false));
  }, [currentWorkspace?.id, currentDataset?.id]);

  const filtered = insights.filter(ins => {
    const matchesSev = severityFilter === 'all' || ins.severity === severityFilter;
    const matchesSearch =
      ins.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ins.explanation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSev && matchesSearch;
  });

  const criticalCount = insights.filter(i => i.severity === 'critical').length;
  const warningCount = insights.filter(i => i.severity === 'warning').length;
  const infoCount = insights.filter(i => i.severity === 'info').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Automated Insights Engine
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Grounded diagnostic observations, statistical shifts, and strategic recommendations derived from verified calculations.
          </p>
        </div>

        {/* Dataset selector */}
        {datasets.length > 0 && (
          <select
            value={currentDataset?.id || ''}
            onChange={e => {
              const found = datasets.find(d => d.id === e.target.value);
              if (found) setCurrentDataset(found);
            }}
            className="h-9 px-3 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer"
          >
            {datasets.map(d => (
              <option key={d.id} value={d.id}>{d.name} ({d.row_count?.toLocaleString()} rows)</option>
            ))}
          </select>
        )}
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Total Insights
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
            {insights.length}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Traceable to statistics</span>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-danger)]">
            Critical Alerts
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--status-danger)] mt-1">
            {criticalCount}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Requires operational review</span>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-warning)]">
            Warning Signals
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--status-warning)] mt-1">
            {warningCount}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Outliers & shifts</span>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            Strategic Notes
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--accent)] mt-1">
            {infoCount}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Growth opportunities</span>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-72">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search observations or action..."
            className="w-full h-8 pl-8 pr-3 rounded-lg text-xs bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex items-center gap-1 text-xs">
          {['all', 'critical', 'warning', 'info'].map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1 rounded-md font-mono text-xs font-semibold uppercase transition ${
                severityFilter === sev
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent-border)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Insights Cards List */}
      <div className="space-y-3.5">
        {filtered.length > 0 ? (
          filtered.map(ins => {
            const isCrit = ins.severity === 'critical';
            const isWarn = ins.severity === 'warning';
            return (
              <div
                key={ins.id}
                className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg mt-0.5 shrink-0 ${
                        isCrit
                          ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                          : isWarn
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                      }`}
                    >
                      {isCrit ? <ShieldAlert size={16} /> : isWarn ? <AlertTriangle size={16} /> : <Zap size={16} />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant={isCrit ? 'danger' : isWarn ? 'warning' : 'accent'}>
                          {ins.severity}
                        </Badge>
                        <h3 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                          {ins.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                        {ins.explanation}
                      </p>
                    </div>
                  </div>

                  {ins.metric && (
                    <div className="text-right shrink-0">
                      <span className="text-xs uppercase font-semibold block text-[var(--text-muted)]">
                        {ins.metric}
                      </span>
                      <span className={`text-sm font-bold font-mono ${isCrit ? 'text-[var(--status-danger)]' : isWarn ? 'text-[var(--status-warning)]' : 'text-[var(--status-success)]'}`}>
                        {typeof ins.metric_value === 'number'
                          ? (ins.metric_value > 0 ? `+${ins.metric_value}%` : `${ins.metric_value}%`)
                          : ins.metric_value}
                      </span>
                    </div>
                  )}
                </div>

                {ins.action && (
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-start gap-2 text-xs">
                    <span className="font-semibold text-[var(--accent)] shrink-0">Strategic Action:</span>
                    <span className="text-[var(--text-secondary)] leading-relaxed">{ins.action}</span>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <EmptyState
            title="No Matching Insights Found"
            description="No automated observations match the selected severity filter or search query."
            icon={<Lightbulb size={24} />}
          />
        )}
      </div>
    </div>
  );
}
