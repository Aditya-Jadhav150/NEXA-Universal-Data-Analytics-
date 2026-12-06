import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { dashboardApi, analyticsApi, datasetApi } from '../lib/api';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from 'recharts';
import {
  Plus, LayoutDashboard, Trash2, Edit2, Save, X,
  Move, Filter, BarChart3, TrendingUp, Layers, Check,
  Sliders, Eye, Table as TableIcon, CheckCircle2
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

const CHART_PALETTE = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6', '#14b8a6', '#f97316'];

const formatCompactNumber = (v: any) => {
  const num = Number(v);
  if (isNaN(num)) return String(v ?? '');
  if (Math.abs(num) >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
  if (Math.abs(num) >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (Math.abs(num) >= 1e3) return `${(num / 1e3).toFixed(0)}k`;
  return String(num);
};

interface Widget {
  id: string;
  title: string;
  type: 'bar' | 'line' | 'area' | 'pie' | 'kpi' | 'table';
  xCol: string;
  yCol: string;
  aggFunc: string;
  width: 'half' | 'full';
  data?: any[];
}

export default function Dashboards() {
  const { currentWorkspace, currentDataset, datasets } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [dashboards, setDashboards] = useState<any[]>([]);
  const [activeDashboard, setActiveDashboard] = useState<any>(null);
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Widget creation form state
  const [widgetTitle, setWidgetTitle] = useState('');
  const [widgetType, setWidgetType] = useState<'bar' | 'line' | 'area' | 'pie' | 'kpi' | 'table'>('bar');
  const [widgetX, setWidgetX] = useState('');
  const [widgetY, setWidgetY] = useState('');
  const [widgetAgg, setWidgetAgg] = useState('sum');
  const [widgetWidth, setWidgetWidth] = useState<'half' | 'full'>('half');

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    dashboardApi.list(currentWorkspace.id).then(list => {
      setDashboards(list);
      if (list.length > 0) {
        setActiveDashboard(list[0]);
        if (list[0].layout && list[0].layout.length > 0) {
          loadWidgetData(list[0].layout);
        } else {
          buildDefaultWidgets();
        }
      } else {
        buildDefaultWidgets();
      }
    }).catch(() => buildDefaultWidgets());
  }, [currentWorkspace?.id]);

  useEffect(() => {
    if (!currentDataset?.id) return;
    datasetApi.profile(currentDataset.id).then(p => {
      setProfile(p);
      const cats = p.summary?.categorical_columns || [];
      const nums = p.summary?.numeric_columns || [];
      if (cats.length > 0) setWidgetX(cats[0]);
      if (nums.length > 0) setWidgetY(nums[0]);
    }).catch(() => {});
  }, [currentDataset?.id]);

  const buildDefaultWidgets = () => {
    if (!currentDataset) return;
    datasetApi.profile(currentDataset.id).then(p => {
      const cats = p.summary?.categorical_columns || [];
      const nums = p.summary?.numeric_columns || [];
      const dates = p.summary?.date_columns || [];
      const curr = p.summary?.currency_columns || [];

      const valCol = curr[0] || nums[0] || 'value';
      const catCol = cats[0] || 'category';
      const dateCol = dates[0] || '';

      const defaults: Widget[] = [
        {
          id: 'w1',
          title: `Total ${valCol.replace('_', ' ').toUpperCase()}`,
          type: 'kpi',
          xCol: catCol,
          yCol: valCol,
          aggFunc: 'sum',
          width: 'half',
        },
        {
          id: 'w2',
          title: `${valCol.replace('_', ' ').toUpperCase()} by ${catCol.replace('_', ' ').toUpperCase()}`,
          type: 'bar',
          xCol: catCol,
          yCol: valCol,
          aggFunc: 'sum',
          width: 'half',
        },
      ];

      if (dateCol) {
        defaults.push({
          id: 'w3',
          title: `Historical Trend of ${valCol.replace('_', ' ').toUpperCase()}`,
          type: 'area',
          xCol: dateCol,
          yCol: valCol,
          aggFunc: 'sum',
          width: 'full',
        });
      }

      loadWidgetData(defaults);
    }).catch(() => {});
  };

  const loadWidgetData = async (wList: Widget[]) => {
    if (!currentDataset?.id) {
      setWidgets(wList);
      return;
    }
    const populated = await Promise.all(
      wList.map(async w => {
        try {
          if (w.type === 'kpi') {
            const kpiData = await analyticsApi.run({
              dataset_id: currentDataset.id,
              operation: 'aggregate',
              params: { group_by: w.xCol, agg_column: w.yCol, agg_func: w.aggFunc }
            });
            const total = Array.isArray(kpiData) ? kpiData.reduce((acc, r) => acc + (r.value || 0), 0) : 0;
            return { ...w, data: [{ total }] };
          } else if (w.type === 'area' || w.type === 'line') {
            const trend = await analyticsApi.run({
              dataset_id: currentDataset.id,
              operation: 'trend',
              params: { date_col: w.xCol, value_col: w.yCol, freq: 'M' }
            });
            return { ...w, data: Array.isArray(trend) ? trend : [] };
          } else {
            const agg = await analyticsApi.run({
              dataset_id: currentDataset.id,
              operation: 'aggregate',
              params: { group_by: w.xCol, agg_column: w.yCol, agg_func: w.aggFunc }
            });
            return { ...w, data: Array.isArray(agg) ? agg.slice(0, 10) : [] };
          }
        } catch {
          return w;
        }
      })
    );
    setWidgets(populated);
  };

  const handleAddWidget = async (e: React.FormEvent) => {
    e.preventDefault();
    const newWidget: Widget = {
      id: `widget-${Date.now()}`,
      title: widgetTitle || `${widgetAgg.toUpperCase()} of ${widgetY} by ${widgetX}`,
      type: widgetType,
      xCol: widgetX,
      yCol: widgetY,
      aggFunc: widgetAgg,
      width: widgetWidth,
    };
    const updated = [...widgets, newWidget];
    setShowAddModal(false);
    setWidgetTitle('');
    await loadWidgetData(updated);
  };

  const handleRemoveWidget = (id: string) => {
    setWidgets(widgets.filter(w => w.id !== id));
  };

  const handleSaveDashboard = async () => {
    if (!currentWorkspace?.id) return;
    setSaving(true);
    try {
      const cleanLayout = widgets.map(({ id, title, type, xCol, yCol, aggFunc, width }) => ({
        id, title, type, xCol, yCol, aggFunc, width
      }));
      if (activeDashboard?.id) {
        await dashboardApi.update(activeDashboard.id, {
          name: activeDashboard.name || 'Custom Dashboard',
          layout: cleanLayout,
          filters: {}
        });
      } else {
        const created = await dashboardApi.create(currentWorkspace.id, {
          name: 'Custom Dashboard',
          layout: cleanLayout,
          filters: {}
        });
        setActiveDashboard(created);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const cats = profile?.summary?.categorical_columns || [];
  const nums = profile?.summary?.numeric_columns || [];
  const dates = profile?.summary?.date_columns || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Custom Dashboards
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Compose, rearrange, and customize your analytical views with dynamic multi-metric widgets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {saveSuccess && (
            <span className="flex items-center gap-1 text-xs font-mono font-semibold text-[var(--status-success)] animate-in fade-in">
              <CheckCircle2 size={14} /> Saved
            </span>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
          >
            <Plus size={14} /> Add Widget
          </button>
          <button
            onClick={handleSaveDashboard}
            disabled={saving}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] transition"
          >
            <Save size={13} /> {saving ? 'Saving...' : 'Save Layout'}
          </button>
        </div>
      </div>

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {widgets.map(w => (
          <div
            key={w.id}
            className={w.width === 'full' ? 'md:col-span-2' : ''}
          >
            <Card
              title={w.title}
              badge={
                <Badge variant="neutral">
                  {w.type.toUpperCase()}
                </Badge>
              }
              action={
                <button
                  onClick={() => handleRemoveWidget(w.id)}
                  className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] transition"
                  title="Remove Widget"
                >
                  <Trash2 size={13} />
                </button>
              }
            >
              <div className="h-60 w-full flex items-center justify-center">
                {w.type === 'kpi' ? (
                  <div className="text-center py-4">
                    <div className="text-4xl sm:text-5xl font-extrabold font-mono text-[var(--accent)] tracking-tight">
                      ${w.data?.[0]?.total ? (w.data[0].total >= 1_000_000 ? `${(w.data[0].total / 1_000_000).toFixed(2)}M` : w.data[0].total.toLocaleString()) : '0'}
                    </div>
                    <div className="text-xs mt-2 uppercase tracking-wide font-semibold text-[var(--text-muted)]">
                      Total aggregated {w.yCol}
                    </div>
                  </div>
                ) : w.type === 'bar' ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={w.data || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                      <XAxis dataKey={w.xCol} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
                      <YAxis tickFormatter={formatCompactNumber} width={45} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-surface-elevated)',
                          borderColor: 'var(--border-default)',
                          borderRadius: '0.5rem',
                          fontSize: '11px'
                        }}
                      />
                      <Bar dataKey="value" fill="var(--chart-indigo)" radius={[4, 4, 0, 0]} name={w.yCol} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : w.type === 'line' || w.type === 'area' ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={w.data || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id={`grad-${w.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--chart-emerald)" stopOpacity={0.35}/>
                          <stop offset="95%" stopColor="var(--chart-emerald)" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
                      <YAxis tickFormatter={formatCompactNumber} width={45} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-surface-elevated)',
                          borderColor: 'var(--border-default)',
                          borderRadius: '0.5rem',
                          fontSize: '11px'
                        }}
                      />
                      <Area type="monotone" dataKey="value" stroke="var(--chart-emerald)" strokeWidth={2} fillOpacity={1} fill={`url(#grad-${w.id})`} name={w.yCol} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : w.type === 'pie' ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={w.data || []} dataKey="value" nameKey={w.xCol} cx="50%" cy="50%" outerRadius={75} innerRadius={45} paddingAngle={3}>
                        {(w.data || []).map((_, i) => (
                          <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-surface-elevated)',
                          borderColor: 'var(--border-default)',
                          borderRadius: '0.5rem',
                          fontSize: '10px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-surface-subtle)]">
                          <th className="py-2 px-3 font-semibold">{w.xCol}</th>
                          <th className="py-2 px-3 font-semibold text-right">{w.yCol}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(w.data || []).map((row, i) => (
                          <tr key={i} className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)]">
                            <td className="py-2 px-3 font-medium text-[var(--text-primary)]">{String(row[w.xCol])}</td>
                            <td className="py-2 px-3 text-right font-mono text-[var(--accent)] font-semibold">{row.value?.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </Card>
          </div>
        ))}
      </div>

      {widgets.length === 0 && (
        <EmptyState
          title="Empty Dashboard Canvas"
          description="You have not added any visualization widgets to this dashboard yet. Click Add Widget to configure metrics."
          actionText="Add Widget"
          onAction={() => setShowAddModal(true)}
          icon={<Layers size={24} />}
        />
      )}

      {/* Add Widget Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Configure New Widget</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">Select chart archetype and feature mapping</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddWidget} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">Widget Title</label>
                <input
                  type="text"
                  value={widgetTitle}
                  onChange={e => setWidgetTitle(e.target.value)}
                  placeholder="e.g., Regional Performance Breakdown"
                  className="w-full h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">Visualization Type</label>
                  <select
                    value={widgetType}
                    onChange={e => setWidgetType(e.target.value as any)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer"
                  >
                    <option value="bar">Bar Chart</option>
                    <option value="line">Line Chart</option>
                    <option value="area">Area Chart</option>
                    <option value="pie">Donut Chart</option>
                    <option value="kpi">KPI Card</option>
                    <option value="table">Data Table</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">Grid Width</label>
                  <select
                    value={widgetWidth}
                    onChange={e => setWidgetWidth(e.target.value as any)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer"
                  >
                    <option value="half">Half Width (1 Column)</option>
                    <option value="full">Full Width (2 Columns)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                    {widgetType === 'area' || widgetType === 'line' ? 'Date Dimension' : 'Category / X-Axis'}
                  </label>
                  <select
                    value={widgetX}
                    onChange={e => setWidgetX(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer"
                  >
                    {(widgetType === 'area' || widgetType === 'line' ? dates : cats).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">Metric / Y-Axis</label>
                  <select
                    value={widgetY}
                    onChange={e => setWidgetY(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer"
                  >
                    {nums.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
                >
                  Add to Dashboard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
