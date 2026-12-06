import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { alertApi } from '../lib/api';
import {
  Bell, AlertTriangle, ShieldAlert, CheckCircle, Info,
  Plus, Check, Filter, X, Sliders, Trash2, CheckCircle2
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

export default function Alerts() {
  const { currentWorkspace, refreshAlertsCount } = useApp();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterType, setFilterType] = useState('all');

  // New alert form
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newSeverity, setNewSeverity] = useState('warning');
  const [newMetric, setNewMetric] = useState('');
  const [newThreshold, setNewThreshold] = useState<number>(0);

  const loadAlerts = () => {
    if (!currentWorkspace?.id) return;
    setLoading(true);
    alertApi.list(currentWorkspace.id)
      .then(res => setAlerts(Array.isArray(res) ? res : []))
      .catch(() => setAlerts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAlerts();
  }, [currentWorkspace?.id]);

  const handleMarkRead = async (id: string) => {
    await alertApi.markRead(id);
    setAlerts(alerts.map(a => a.id === id ? { ...a, is_read: true } : a));
    refreshAlertsCount();
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace?.id || !newTitle.trim()) return;
    await alertApi.create(currentWorkspace.id, {
      title: newTitle,
      message: newMessage,
      severity: newSeverity,
      metric_name: newMetric,
      threshold: newThreshold,
      type: 'threshold'
    });
    setShowCreateModal(false);
    setNewTitle('');
    setNewMessage('');
    loadAlerts();
    refreshAlertsCount();
  };

  const filtered = alerts.filter(a => {
    if (filterType === 'unread') return !a.is_read;
    if (filterType === 'critical') return a.severity === 'critical';
    if (filterType === 'warning') return a.severity === 'warning';
    return true;
  });

  const unreadCount = alerts.filter(a => !a.is_read).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Alerts & Notification Center
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Continuous monitor tracking threshold violations, data quality warnings, and detected anomalies.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
        >
          <Plus size={14} /> New Alert Rule
        </button>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Total Notifications
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
            {alerts.length}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-warning)]">
            Unread Notifications
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--status-warning)] mt-1">
            {unreadCount}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-danger)]">
            Critical Breaches
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--status-danger)] mt-1">
            {alerts.filter(a => a.severity === 'critical').length}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-success)]">
            Health Status
          </span>
          <div className="text-sm font-bold text-[var(--status-success)] mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-success)] animate-pulse" />
            Automated Audit Active
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs">
          {['all', 'unread', 'critical', 'warning'].map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1 rounded-md font-mono text-xs font-semibold uppercase transition ${
                filterType === t
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent-border)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-[var(--text-muted)]">
          Showing {filtered.length} alerts
        </span>
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filtered.length > 0 ? (
          filtered.map(a => {
            const isCrit = a.severity === 'critical';
            const isWarn = a.severity === 'warning';
            return (
              <div
                key={a.id}
                className={`p-4 rounded-xl border flex items-start justify-between gap-4 transition ${
                  !a.is_read
                    ? 'border-[var(--accent)]/40 bg-[var(--bg-surface-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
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
                    {isCrit ? <ShieldAlert size={16} /> : isWarn ? <AlertTriangle size={16} /> : <Info size={16} />}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant={isCrit ? 'danger' : isWarn ? 'warning' : 'accent'}>
                        {a.severity}
                      </Badge>
                      <h3 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                        {a.title}
                      </h3>
                      {!a.is_read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {a.message || 'Threshold parameter or quality check violation.'}
                    </p>
                    <span className="text-xs font-mono text-[var(--text-muted)] mt-2 block">
                      {new Date(a.created_at || Date.now()).toLocaleString()}
                    </span>
                  </div>
                </div>

                {!a.is_read && (
                  <button
                    onClick={() => handleMarkRead(a.id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition shrink-0 cursor-pointer"
                  >
                    <Check size={12} /> Mark Read
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <EmptyState
            title="No Notifications"
            description="No notifications match the active filter. All monitored parameters are healthy."
            icon={<Bell size={24} />}
          />
        )}
      </div>

      {/* Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Create Custom Alert Rule</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">Set guardrails for metric deviations</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">Rule Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Critical Latency Spike"
                  className="w-full h-8 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">Alert Description</label>
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Triggered when latency exceeds threshold"
                  className="w-full h-8 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">Target Metric</label>
                  <input
                    type="text"
                    value={newMetric}
                    onChange={e => setNewMetric(e.target.value)}
                    placeholder="e.g. latency_ms"
                    className="w-full h-8 px-3 rounded-lg font-mono bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">Threshold Limit</label>
                  <input
                    type="number"
                    value={newThreshold}
                    onChange={e => setNewThreshold(Number(e.target.value))}
                    className="w-full h-8 px-3 rounded-lg font-mono bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">Severity Level</label>
                <select
                  value={newSeverity}
                  onChange={e => setNewSeverity(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                >
                  <option value="info">Informational Note</option>
                  <option value="warning">Warning Signal</option>
                  <option value="critical">Critical Anomaly</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
                >
                  Activate Guardrail
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
