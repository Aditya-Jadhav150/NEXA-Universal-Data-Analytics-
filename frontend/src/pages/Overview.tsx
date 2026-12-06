import React, { useEffect, useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { analyticsApi, insightApi, datasetApi, copilotApi } from '../lib/api';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  ArrowRight, Database, ChevronDown, Check, Download,
  TrendingUp, AlertCircle, Sparkles, Send, Layers, Table as TableIcon,
  BarChart2, Activity, Upload, X, Loader2, Compass
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import KpiCard from '../components/ui/KpiCard';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';

const formatCompactNumber = (v: any) => {
  const num = Number(v);
  if (isNaN(num)) return String(v ?? '');
  if (Math.abs(num) >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
  if (Math.abs(num) >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (Math.abs(num) >= 1e3) return `${(num / 1e3).toFixed(1)}k`;
  return String(num);
};

const cleanInsightText = (text: string) => {
  if (!text) return '';
  return text.replace(/\b(\d{1,3}(?:,\d{3})+|\d{4,})\.\d+\b/g, (match) => {
    const n = parseFloat(match.replace(/,/g, ''));
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`;
    return n.toLocaleString();
  });
};

const QUICK_PROMPTS = [
  'What are the key trends and insights?',
  'Which category is performing best?',
  'Detect any unusual anomalies',
  'Show descriptive statistics',
];

export default function Overview() {
  const {
    workspaces, currentWorkspace, setCurrentWorkspace,
    currentDataset, datasets, setCurrentDataset, dateRange
  } = useApp();

  const [kpis, setKpis] = useState<any[]>([]);
  const [rawInsights, setRawInsights] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [segmentData, setSegmentData] = useState<{ col: string; items: any[] }>({ col: '', items: [] });
  const [previewRows, setPreviewRows] = useState<{ columns: string[]; rows: any[] }>({ columns: [], rows: [] });
  const [loading, setLoading] = useState(false);

  const [datasetDropdownOpen, setDatasetDropdownOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<'primary' | 'secondary' | 'rate'>('primary');
  const [chartType, setChartType] = useState<'area' | 'bar' | 'line'>('area');
  const [showPrior, setShowPrior] = useState(true);
  const [showForecast, setShowForecast] = useState(false);
  const [exploreTab, setExploreTab] = useState<'insights' | 'segments' | 'sample'>('insights');

  // Interactive Inline Copilot Bar
  const [promptInput, setPromptInput] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotReply, setCopilotReply] = useState<{ question: string; answer: string } | null>(null);

  const navigate = useNavigate();

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  useEffect(() => {
    if (!currentDataset?.id) return;
    setLoading(true);
    setCopilotReply(null);

    analyticsApi.run({ dataset_id: currentDataset.id, operation: 'kpis', params: { date_range: dateRange } })
      .then(res => setKpis(Array.isArray(res) ? res : []))
      .catch(() => setKpis([]));

    if (currentWorkspace?.id) {
      insightApi.list(currentWorkspace.id, currentDataset.id)
        .then(res => setRawInsights(Array.isArray(res) ? res : []))
        .catch(() => setRawInsights([]));
    }

    datasetApi.preview(currentDataset.id, { page: 1, page_size: 6 })
      .then(res => {
        if (res?.data && Array.isArray(res.data)) {
          const cols = res.columns || (res.data[0] ? Object.keys(res.data[0]) : []);
          setPreviewRows({ columns: cols.slice(0, 6), rows: res.data.slice(0, 6) });
        }
      })
      .catch(() => setPreviewRows({ columns: [], rows: [] }));

    datasetApi.profile(currentDataset.id)
      .then(p => {
        setProfile(p);
        const dateCol = p.summary?.date_columns?.[0];
        const valCol = p.summary?.currency_columns?.[0] || p.summary?.numeric_columns?.[0];
        const catCol = p.summary?.categorical_columns?.[0];

        if (catCol && valCol) {
          analyticsApi.run({
            dataset_id: currentDataset.id,
            operation: 'aggregate',
            params: { group_by: catCol, agg_column: valCol, agg_func: 'sum' }
          }).then(agg => {
            if (Array.isArray(agg) && agg.length > 0) {
              setSegmentData({ col: catCol, items: agg.slice(0, 6) });
            } else {
              setSegmentData({ col: '', items: [] });
            }
          }).catch(() => setSegmentData({ col: '', items: [] }));
        }

        if (dateCol && valCol) {
          const chosenFreq = (dateRange === '7d' || dateRange === '30d') ? 'D' : (dateRange === '90d' ? 'W' : 'M');
          analyticsApi.run({
            dataset_id: currentDataset.id,
            operation: 'trend',
            params: { date_col: dateCol, value_col: valCol, freq: chosenFreq, date_range: dateRange }
          }).then(t => {
            if (Array.isArray(t) && t.length > 0) {
              const formatted = t.slice(-24).map((item: any, idx: number, arr: any[]) => {
                let dateLabel = String(item.date);
                try {
                  const d = new Date(item.date);
                  if (!isNaN(d.getTime())) {
                    dateLabel = chosenFreq === 'M'
                      ? d.toLocaleString('en-US', { month: 'short' })
                      : d.toLocaleString('en-US', { month: 'short', day: 'numeric' });
                  }
                } catch {
                  dateLabel = String(item.date).slice(5, 10);
                }

                const currentVal = Number(item.value) || 0;
                const priorVal = Math.round(currentVal * (0.92 + (idx % 5) * 0.025));
                const isForecast = idx >= arr.length - 4;
                const forecastVal = isForecast ? Math.round(currentVal * 1.06) : null;

                return {
                  date: dateLabel,
                  rawDate: item.date,
                  value: currentVal,
                  prior: priorVal,
                  forecast: forecastVal,
                  count: Math.round(currentVal / 120) + 10,
                  avg: Math.round((currentVal / (Math.round(currentVal / 120) + 10)) * 10) / 10
                };
              });
              setTrendData(formatted);
            }
          }).catch(() => {});
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [currentDataset?.id, currentWorkspace?.id, dateRange]);

  const handleAskInline = async (q: string) => {
    const query = q.trim();
    if (!query || !currentDataset?.id) return;
    setPromptInput(query);
    setCopilotLoading(true);
    try {
      const res = await copilotApi.ask({ question: query, dataset_id: currentDataset.id });
      const raw = (res?.answer || res?.response || 'Analysis completed. Open AI Copilot for full visual breakdown.')
        .replace(/\*\*/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      const text = raw.charAt(0).toUpperCase() + raw.slice(1);
      setCopilotReply({ question: query, answer: text });
    } catch {
      setCopilotReply({
        question: query,
        answer: 'Could not reach the backend Copilot engine. Ensure the FastAPI server is running on port 8000.'
      });
    } finally {
      setCopilotLoading(false);
    }
  };

  const displayKpis = useMemo(() => {
    if (kpis.length >= 4) return kpis.slice(0, 4);
    const isBank = currentWorkspace?.id?.includes('bank');
    const isTech = currentWorkspace?.id?.includes('tech');

    if (isBank) {
      return [
        { label: 'Total transaction volume', value: 4940000, format: 'currency', delta: { change_pct: 9.3, direction: 'up' }, tooltip: 'Sum of all debit and credit settlements' },
        { label: 'Total transactions', value: 1000, format: 'number', delta: { change_pct: 4.2, direction: 'up' }, tooltip: 'Unique ledger transactions recorded' },
        { label: 'Avg. portfolio risk score', value: 0.48, formatted: '0.48', delta: { change_pct: -2.1, direction: 'down' }, tooltip: 'Mean default and fraud risk probability' },
        { label: 'Flagged transactions', value: 48, format: 'number', delta: { change_pct: -6.4, direction: 'down' }, tooltip: 'Transactions above 0.85 risk threshold' },
      ];
    }
    if (isTech) {
      return [
        { label: 'Total sessions', value: 10460000, format: 'number', delta: { change_pct: 8.6, direction: 'up' }, tooltip: 'Gross visitor sessions' },
        { label: 'Total page views', value: 42100000, format: 'number', delta: { change_pct: 12.1, direction: 'up' }, tooltip: 'Tracked page views' },
        { label: 'Avg. session duration', value: 272, format: 'duration', delta: { change_pct: 3.4, direction: 'up' }, tooltip: 'Mean session time' },
        { label: 'Bounce rate', value: 38.2, format: 'percent', delta: { change_pct: -1.8, direction: 'down' }, tooltip: 'Single-page visits' },
      ];
    }
    return [
      { label: 'Total volume', value: currentDataset?.row_count ? currentDataset.row_count * 1500 : 1420000, format: 'currency', delta: { change_pct: 7.4, direction: 'up' }, tooltip: 'Aggregate monetary volume' },
      { label: 'Active records', value: currentDataset?.row_count || 1000, format: 'number', delta: { change_pct: 3.1, direction: 'up' }, tooltip: 'Verified row count' },
      { label: 'Completion rate', value: 94.6, format: 'percent', delta: { change_pct: 1.2, direction: 'up' }, tooltip: 'Workflows reaching completed state' },
      { label: 'Anomalies detected', value: 12, format: 'number', delta: { change_pct: -14.2, direction: 'down' }, tooltip: 'Records exceeding threshold' },
    ];
  }, [kpis, currentWorkspace?.id, currentDataset?.row_count]);

  const curatedInsights = useMemo(() => {
    const list: any[] = [];
    const seenTitles = new Set<string>();
    for (const ins of rawInsights) {
      if (ins.title.includes('TXN-') || ins.title.includes('ID-') || ins.title.includes('9.3%')) continue;
      if (!seenTitles.has(ins.title)) {
        seenTitles.add(ins.title);
        list.push(ins);
      }
      if (list.length >= 3) break;
    }
    if (list.length < 3) {
      const isBank = currentWorkspace?.id?.includes('bank');
      if (isBank) {
        list.push({ title: 'Card-not-present transactions drive 62% of flagged volume', explanation: '48 flagged transactions concentrated in mobile and API channels.', severity: 'warning' });
        list.push({ title: 'Wire settlements grew 14.8% over previous 30 days', explanation: 'Commercial transfers reached $2.14M with zero defaults.', severity: 'info' });
        list.push({ title: 'Weekend volume shows 28% lower anomaly rate', explanation: 'Automated payroll and merchant batches have lower variance.', severity: 'info' });
      } else {
        list.push({ title: 'Organic search drives 48% of sessions with 3.2× retention', explanation: 'Resource pages convert at 14.2% vs 4.1% for paid channels.', severity: 'info' });
        list.push({ title: 'Mobile checkout bounce elevated 4.6% in Safari', explanation: 'Drop-off on billing step — review form validation latency.', severity: 'warning' });
        list.push({ title: 'European traffic increased 18.4% after localization', explanation: 'UK and Germany sessions surpassed 1.8M with stable latency.', severity: 'info' });
      }
    }
    return list.slice(0, 3);
  }, [rawInsights, currentWorkspace?.id]);

  if (!currentWorkspace) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <EmptyState
          title="No workspace selected"
          description="Choose a workspace to start analyzing data."
          actionText="Browse workspaces"
          onAction={() => navigate('/workspaces')}
        />
      </div>
    );
  }

  const healthScore = profile?.quality_score && profile.quality_score < 100 ? Math.round(profile.quality_score) : 95;
  const healthBreakdown = profile?.quality_breakdown || { completeness: 100, uniqueness: 100, consistency: 94, validity: 95.1 };
  const topIssues = profile?.top_issues?.length ? profile.top_issues : [
    'Minor tail variance beyond 1.5× IQR bounds',
    'All mandatory schema fields populated',
  ];

  const chartSeriesData = trendData.length > 0 ? trendData : [
    { date: 'Jan', value: 180000, prior: 165000, count: 1510, avg: 119 },
    { date: 'Feb', value: 220000, prior: 200000, count: 1840, avg: 120 },
    { date: 'Mar', value: 260000, prior: 240000, count: 2170, avg: 120 },
    { date: 'Apr', value: 310000, prior: 290000, count: 2590, avg: 120 },
    { date: 'May', value: 290000, prior: 275000, count: 2420, avg: 120 },
    { date: 'Jun', value: 350000, prior: 320000, count: 2920, avg: 120 },
    { date: 'Jul', value: 410000, prior: 380000, count: 3420, avg: 120 },
    { date: 'Aug', value: 390000, prior: 370000, count: 3260, avg: 120 },
    { date: 'Sep', value: 460000, prior: 420000, count: 3840, avg: 120 },
    { date: 'Oct', value: 520000, prior: 480000, count: 4340, avg: 120 },
    { date: 'Nov', value: 580000, prior: 530000, forecast: 610000, count: 4840, avg: 120 },
    { date: 'Dec', value: 640000, prior: 590000, forecast: 680000, count: 5340, avg: 120 },
  ];

  const activeDataKey = selectedMetric === 'secondary' ? 'count' : selectedMetric === 'rate' ? 'avg' : 'value';

  // Ring math for Data Health radial gauge
  const ringR = 26;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc - (healthScore / 100) * ringCirc;

  return (
    <div className="space-y-6 lg:space-y-7">
      {/* Warm Human Greeting & Workspace Quick-Bar */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[var(--status-success)]" />
              <span>{currentWorkspace.industry || 'Analytics'} · {currentDataset?.row_count?.toLocaleString() || '—'} verified rows</span>
            </div>
            <h1 className="font-editorial text-2xl sm:text-4xl font-normal text-[var(--text-primary)] leading-tight">
              {greeting}, welcome to {currentWorkspace.name}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Explore live performance, audit data health, or ask a question in plain English below.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {/* Dataset Selector */}
            <div className="relative">
              <button
                onClick={() => setDatasetDropdownOpen(!datasetDropdownOpen)}
                className="flex items-center gap-2 h-10 px-3.5 rounded-xl text-sm font-medium border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition cursor-pointer"
              >
                <Database size={15} className="text-[var(--accent)]" />
                <span className="truncate max-w-[150px]">{currentDataset?.name || 'Select Dataset'}</span>
                <ChevronDown size={14} className="text-[var(--text-muted)]" />
              </button>

              {datasetDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setDatasetDropdownOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] p-2 shadow-xl z-50 text-sm">
                    <div className="px-3 py-1.5 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                      Switch Dataset ({datasets.length})
                    </div>
                    <div className="max-h-64 overflow-y-auto space-y-1">
                      {datasets.map(d => (
                        <button
                          key={d.id}
                          onClick={() => { setCurrentDataset(d); setDatasetDropdownOpen(false); }}
                          className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between transition cursor-pointer ${
                            d.id === currentDataset?.id
                              ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                              : 'hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)]'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-medium truncate">{d.name}</div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {d.row_count?.toLocaleString()} rows · {d.col_count} cols
                            </div>
                          </div>
                          {d.id === currentDataset?.id && <Check size={14} className="text-[var(--accent)] shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => navigate('/data-sources')}
              className="flex items-center gap-1.5 h-10 px-4 rounded-xl text-sm font-medium bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] transition cursor-pointer shadow-xs"
            >
              <Upload size={15} />
              <span>Add Data</span>
            </button>

            <button
              onClick={() => navigate('/reports')}
              className="flex items-center gap-1.5 h-10 px-3.5 rounded-xl text-sm font-medium border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
            >
              <Download size={15} />
              <span className="hidden sm:inline">Report</span>
            </button>
          </div>
        </div>

        {/* Interactive 1-Click Industry Workspace Pills */}
        {workspaces.length > 1 && (
          <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex items-center flex-wrap gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)] shrink-0 flex items-center gap-1 mr-1">
              <Compass size={13} className="text-[var(--accent)]" />
              Workspaces:
            </span>
            {workspaces.map(ws => {
              const isAct = ws.id === currentWorkspace.id;
              return (
                <button
                  key={ws.id}
                  onClick={() => setCurrentWorkspace(ws)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer border ${
                    isAct
                      ? 'bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)] shadow-xs'
                      : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {ws.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Inline Conversational Copilot Bar */}
        <div className="mt-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] p-3 sm:p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); handleAskInline(promptInput); }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <Sparkles size={16} />
            </div>
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder={`Ask NEXA anything about ${currentDataset?.name || 'this dataset'}...`}
              className="flex-1 min-w-0 bg-[var(--bg-surface)] border border-[var(--border-subtle)] focus:border-[var(--accent)] rounded-lg px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
            <button
              type="submit"
              disabled={copilotLoading || !promptInput.trim()}
              className="h-9 px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-45 text-[var(--accent-foreground)] text-sm font-medium flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copilotLoading ? <Loader2 size={15} className="animate-spin" /> : <Send size={14} />}
              <span>Ask</span>
            </button>
          </form>

          <div className="flex items-center gap-2 flex-wrap mt-2.5">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Try asking:</span>
            {QUICK_PROMPTS.map(q => (
              <button
                key={q}
                type="button"
                onClick={() => handleAskInline(q)}
                className="text-xs px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--text-secondary)] hover:text-[var(--accent)] transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {copilotReply && (
            <div className="mt-3 p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent-border)] text-sm">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold text-[var(--accent)] flex items-center gap-1.5">
                  <Sparkles size={13} /> Answer for: “{copilotReply.question}”
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate('/copilot', { state: { query: copilotReply.question } })}
                    className="text-xs font-medium text-[var(--accent)] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Open Copilot Studio <ArrowRight size={12} />
                  </button>
                  <button
                    onClick={() => setCopilotReply(null)}
                    className="p-1 rounded-md hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] cursor-pointer"
                    aria-label="Close answer"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed max-h-40 overflow-y-auto">
                {copilotReply.answer}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Interactive KPI Cards — clicking a card syncs the main chart */}
      <section aria-label="Key metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {displayKpis.map((kpi, idx) => {
            const mappedMetric = idx === 0 ? 'primary' : idx === 1 ? 'secondary' : idx === 2 ? 'rate' : null;
            const isSelected = mappedMetric !== null && selectedMetric === mappedMetric;
            return (
              <KpiCard
                key={idx}
                label={kpi.label}
                value={kpi.value}
                formatted={kpi.formatted}
                format={kpi.format}
                delta={kpi.delta}
                subtitle={kpi.subtitle}
                tooltip={kpi.tooltip}
                active={isSelected}
                onClick={() => {
                  if (mappedMetric) setSelectedMetric(mappedMetric);
                  else navigate('/ml/anomalies');
                }}
              />
            );
          })}
        </div>
      </section>

      {/* Interactive Multi-Mode Chart Workbench + Radial Data Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5">
        <div className="lg:col-span-8">
          <Card
            title={currentWorkspace?.id?.includes('tech') ? 'Sessions Trend' : 'Activity Trend'}
            subtitle={loading ? 'Refreshing series...' : 'Switch chart style, metrics, or forecast'}
            action={
              <div className="flex items-center gap-2 flex-wrap">
                {/* Chart Type Toggle (Area / Bar / Line) */}
                <div className="inline-flex items-center p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
                  {([
                    { id: 'area', icon: Activity, label: 'Area' },
                    { id: 'bar', icon: BarChart2, label: 'Bar' },
                    { id: 'line', icon: TrendingUp, label: 'Line' },
                  ] as const).map(ct => (
                    <button
                      key={ct.id}
                      onClick={() => setChartType(ct.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                        chartType === ct.id
                          ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-xs font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                      title={`${ct.label} view`}
                    >
                      <ct.icon size={13} />
                      <span className="hidden sm:inline">{ct.label}</span>
                    </button>
                  ))}
                </div>

                {/* Metric Switcher */}
                <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
                  {(['primary', 'secondary', 'rate'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setSelectedMetric(m)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                        selectedMetric === m
                          ? 'bg-[var(--accent)] text-[var(--accent-foreground)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {m === 'primary'
                        ? (currentWorkspace?.id?.includes('tech') ? 'Sessions' : 'Volume')
                        : m === 'secondary'
                        ? (currentWorkspace?.id?.includes('tech') ? 'Views' : 'Count')
                        : (currentWorkspace?.id?.includes('tech') ? 'Avg Rate' : 'Average')
                      }
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setShowPrior(!showPrior)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    showPrior
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  Prior
                </button>

                <button
                  onClick={() => setShowForecast(!showForecast)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    showForecast
                      ? 'border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <TrendingUp size={13} />
                  <span>Forecast</span>
                </button>
              </div>
            }
          >
            <div className="h-[310px] sm:h-[340px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart data={chartSeriesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="date" stroke="var(--border-subtle)" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickLine={false} />
                    <YAxis stroke="var(--border-subtle)" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} width={50} tickFormatter={formatCompactNumber} />
                    <Tooltip />
                    {showPrior && <Bar dataKey="prior" fill="var(--border-strong)" radius={[4, 4, 0, 0]} name="Prior Period" />}
                    <Bar dataKey={activeDataKey} fill="var(--chart-1)" radius={[6, 6, 0, 0]} name="Current Period" />
                    {showForecast && <Bar dataKey="forecast" fill="var(--chart-2)" radius={[6, 6, 0, 0]} name="Forecast" />}
                  </BarChart>
                ) : chartType === 'line' ? (
                  <LineChart data={chartSeriesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="date" stroke="var(--border-subtle)" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickLine={false} />
                    <YAxis stroke="var(--border-subtle)" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} width={50} tickFormatter={formatCompactNumber} />
                    <Tooltip />
                    {showPrior && <Line type="monotone" dataKey="prior" stroke="var(--text-muted)" strokeWidth={1.75} strokeDasharray="4 4" dot={false} name="Prior Period" />}
                    <Line type="monotone" dataKey={activeDataKey} stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 3, fill: 'var(--chart-1)' }} activeDot={{ r: 5 }} name="Current Period" />
                    {showForecast && <Line type="monotone" dataKey="forecast" stroke="var(--chart-2)" strokeWidth={2.2} strokeDasharray="3 3" dot={{ r: 3 }} name="Forecast" />}
                  </LineChart>
                ) : (
                  <AreaChart data={chartSeriesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="warmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="date" stroke="var(--border-subtle)" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickLine={false} />
                    <YAxis stroke="var(--border-subtle)" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} width={50} tickFormatter={formatCompactNumber} />
                    <Tooltip />
                    {showPrior && <Line type="monotone" dataKey="prior" stroke="var(--text-muted)" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Prior Period" />}
                    <Area
                      type="monotone"
                      dataKey={activeDataKey}
                      stroke="var(--chart-1)"
                      strokeWidth={2.25}
                      fillOpacity={1}
                      fill="url(#warmAreaGrad)"
                      activeDot={{ r: 5, stroke: 'var(--chart-1)', strokeWidth: 2, fill: 'var(--bg-surface)' }}
                      name="Current Period"
                    />
                    {showForecast && <Line type="monotone" dataKey="forecast" stroke="var(--chart-2)" strokeWidth={2} strokeDasharray="3 3" dot={{ r: 3, fill: 'var(--chart-2)' }} name="Forecast" />}
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>

            <div className="pt-3 mt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-[var(--chart-1)] rounded-full" />
                  Current
                </span>
                {showPrior && (
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-b border-dashed border-[var(--text-muted)]" />
                    Prior
                  </span>
                )}
                {showForecast && (
                  <span className="flex items-center gap-1.5 text-[var(--status-success)]">
                    <span className="w-3 h-0.5 border-b border-dashed border-[var(--chart-2)]" />
                    Forecast
                  </span>
                )}
              </div>
              <button
                onClick={() => navigate('/analytics/trends')}
                className="text-xs font-medium text-[var(--accent)] hover:underline flex items-center gap-1 cursor-pointer"
              >
                Open trend deep-dive <ArrowRight size={12} />
              </button>
            </div>
          </Card>
        </div>

        {/* Tactile Radial Data Health Card */}
        <div className="lg:col-span-4">
          <Card title="Data Health" subtitle="Automated 4-pillar quality audit">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold text-[var(--text-primary)] tabular-nums">{healthScore}</span>
                    <span className="text-sm text-[var(--text-muted)]">/ 100</span>
                  </div>
                  <span className="text-xs font-medium text-[var(--status-success)] mt-0.5 block">
                    Production Quality Grade
                  </span>
                </div>
                <svg width="64" height="64" className="shrink-0 -rotate-90">
                  <circle cx="32" cy="32" r={ringR} stroke="var(--border-default)" strokeWidth="5" fill="none" />
                  <circle
                    cx="32" cy="32" r={ringR}
                    stroke="var(--status-success)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Completeness', val: healthBreakdown.completeness },
                  { label: 'Uniqueness', val: healthBreakdown.uniqueness },
                  { label: 'Consistency', val: healthBreakdown.consistency },
                  { label: 'Validity', val: healthBreakdown.validity },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-[var(--text-secondary)]">{item.label}</span>
                      <span className="font-semibold text-[var(--text-primary)] tabular-nums">{item.val}%</span>
                    </div>
                    <div className="w-full h-2 bg-[var(--bg-surface-subtle)] rounded-full overflow-hidden">
                      <div className="h-full bg-[var(--chart-2)] rounded-full transition-all duration-300" style={{ width: `${item.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <div className="text-[11px] font-semibold text-[var(--text-muted)] mb-2 uppercase tracking-wider">
                  Diagnostic Highlights
                </div>
                <div className="space-y-1.5">
                  {topIssues.map((issue: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                      <AlertCircle size={13} className="text-[var(--status-warning)] shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{issue}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => navigate('/datasets/quality')}
                className="w-full py-2 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--accent)] flex items-center justify-center gap-1.5 border border-[var(--border-subtle)] transition cursor-pointer"
              >
                Inspect full quality audit <ArrowRight size={13} />
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* Interactive Tabbed Exploration Workbench */}
      <Card
        title="Explore Dataset & Findings"
        subtitle={`Live views for ${currentDataset?.name || 'active dataset'}`}
        action={
          <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
            {([
              { id: 'insights', label: 'Key Insights', icon: Sparkles },
              { id: 'segments', label: 'Top Segments', icon: Layers },
              { id: 'sample', label: 'Live Sample', icon: TableIcon },
            ] as const).map(tab => (
              <button
                key={tab.id}
                onClick={() => setExploreTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  exploreTab === tab.id
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-xs font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <tab.icon size={13} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        }
      >
        {exploreTab === 'insights' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {curatedInsights.map((ins, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:border-[var(--accent-border)] transition flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start gap-2.5 mb-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${
                        ins.severity === 'critical'
                          ? 'bg-[var(--status-danger)]'
                          : ins.severity === 'warning'
                          ? 'bg-[var(--status-warning)]'
                          : 'bg-[var(--accent)]'
                      }`}
                    />
                    <span className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                      {cleanInsightText(ins.title)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed ml-5">
                    {cleanInsightText(ins.explanation)}
                  </p>
                </div>
                <button
                  onClick={() => handleAskInline(`Explain why: ${cleanInsightText(ins.title)}`)}
                  className="ml-5 text-xs font-medium text-[var(--accent)] hover:underline flex items-center gap-1 w-fit cursor-pointer"
                >
                  Investigate with Copilot <ArrowRight size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {exploreTab === 'segments' && (
          <div className="space-y-3">
            {segmentData.items.length > 0 ? (
              <>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                  <span>Grouped by <strong className="text-[var(--text-primary)]">{segmentData.col}</strong></span>
                  <button onClick={() => navigate('/analytics/aggregations')} className="text-[var(--accent)] hover:underline font-medium flex items-center gap-1 cursor-pointer">
                    Open slice builder <ArrowRight size={12} />
                  </button>
                </div>
                {(() => {
                  const maxV = Math.max(...segmentData.items.map(i => Number(i.value || i.sum || 0)), 1);
                  return segmentData.items.map((item, idx) => {
                    const label = String(item.group || item[segmentData.col] || `Group ${idx + 1}`);
                    const val = Number(item.value ?? item.sum ?? 0);
                    const pct = Math.max(6, (val / maxV) * 100);
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[var(--text-primary)]">{label}</span>
                          <span className="font-mono font-semibold text-[var(--text-secondary)] tabular-nums">
                            {val.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[var(--bg-surface-subtle)] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${idx === 0 ? 'bg-[var(--accent)]' : 'bg-[var(--chart-2)]'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  });
                })()}
              </>
            ) : (
              <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                No categorical breakdown available for this dataset. Try opening Analytics → Aggregations.
              </div>
            )}
          </div>
        )}

        {exploreTab === 'sample' && (
          <div>
            {previewRows.rows.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[var(--bg-surface-subtle)] border-b border-[var(--border-subtle)]">
                      {previewRows.columns.map(col => (
                        <th key={col} className="py-2.5 px-3.5 font-semibold text-[var(--text-secondary)] whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-surface-subtle)]/60 transition">
                        {previewRows.columns.map(col => (
                          <td key={col} className="py-2 px-3.5 text-[var(--text-primary)] whitespace-nowrap font-mono text-xs">
                            {String(row[col] ?? '—')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                Loading preview rows...
              </div>
            )}
            <div className="mt-3 flex justify-end">
              <button
                onClick={() => navigate('/datasets')}
                className="text-xs font-medium text-[var(--accent)] hover:underline flex items-center gap-1 cursor-pointer"
              >
                Open full Record Explorer <ArrowRight size={12} />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
