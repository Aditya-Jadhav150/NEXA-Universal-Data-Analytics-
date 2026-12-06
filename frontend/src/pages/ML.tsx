import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { mlApi, datasetApi } from '../lib/api';
import {
  TrendingUp, ShieldAlert, Users, Target, Activity,
  Cpu, RefreshCw, BarChart2, Layers, CheckCircle2, Sliders,
  Check
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import MLNav from '../components/navigation/MLNav';

const CLUSTER_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6'];

export default function ML() {
  const { currentDataset, datasets, setCurrentDataset } = useApp();
  const location = useLocation();
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'forecast' | 'anomaly' | 'cluster' | 'classification' | 'regression'>('forecast');

  useEffect(() => {
    const tabFromNav = (location.state as any)?.tab;
    if (tabFromNav) {
      if (tabFromNav === 'anomalies') setActiveTab('anomaly');
      else if (['forecast', 'anomaly', 'cluster', 'classification', 'regression'].includes(tabFromNav)) {
        setActiveTab(tabFromNav);
      }
    }
  }, [location.state]);

  // Forecasting state
  const [forecastDateCol, setForecastDateCol] = useState('');
  const [forecastValCol, setForecastValCol] = useState('');
  const [forecastPeriods, setForecastPeriods] = useState<number>(30);
  const [forecastData, setForecastData] = useState<any>(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  // Anomaly state
  const [anomalyCols, setAnomalyCols] = useState<string[]>([]);
  const [contamination, setContamination] = useState<number>(0.05);
  const [anomalyData, setAnomalyData] = useState<any>(null);
  const [loadingAnomaly, setLoadingAnomaly] = useState(false);

  // Clustering state
  const [clusterCols, setClusterCols] = useState<string[]>([]);
  const [nClusters, setNClusters] = useState<number>(4);
  const [clusterData, setClusterData] = useState<any>(null);
  const [loadingCluster, setLoadingCluster] = useState(false);

  // Classification state
  const [classTarget, setClassTarget] = useState('');
  const [classFeatures, setClassFeatures] = useState<string[]>([]);
  const [classData, setClassData] = useState<any>(null);
  const [loadingClass, setLoadingClass] = useState(false);

  // Regression state
  const [regTarget, setRegTarget] = useState('');
  const [regFeatures, setRegFeatures] = useState<string[]>([]);
  const [regData, setRegData] = useState<any>(null);
  const [loadingReg, setLoadingReg] = useState(false);

  useEffect(() => {
    if (!currentDataset?.id) return;
    datasetApi.profile(currentDataset.id).then(p => {
      setProfile(p);
      const nums = p.summary?.numeric_columns || [];
      const dates = p.summary?.date_columns || [];
      const cats = p.summary?.categorical_columns || [];
      const curr = p.summary?.currency_columns || [];

      if (dates.length > 0) setForecastDateCol(dates[0]);
      if (curr.length > 0) setForecastValCol(curr[0]);
      else if (nums.length > 0) setForecastValCol(nums[0]);

      if (nums.length >= 2) {
        setAnomalyCols(nums.slice(0, 4));
        setClusterCols(nums.slice(0, 3));
        setRegFeatures(nums.slice(1, 4));
        setRegTarget(nums[0]);
      }
      if (cats.length > 0) {
        setClassTarget(cats[0]);
        setClassFeatures(nums.slice(0, 4));
      }
    }).catch(() => {});
  }, [currentDataset?.id]);

  const runForecast = () => {
    if (!currentDataset?.id || !forecastDateCol || !forecastValCol) return;
    setLoadingForecast(true);
    mlApi.run({
      dataset_id: currentDataset.id,
      operation: 'forecast',
      params: { date_col: forecastDateCol, value_col: forecastValCol, periods: forecastPeriods }
    })
      .then(res => setForecastData(res))
      .catch(() => setForecastData(null))
      .finally(() => setLoadingForecast(false));
  };

  const runAnomaly = () => {
    if (!currentDataset?.id || anomalyCols.length === 0) return;
    setLoadingAnomaly(true);
    mlApi.run({
      dataset_id: currentDataset.id,
      operation: 'anomaly',
      params: { columns: anomalyCols, contamination }
    })
      .then(res => setAnomalyData(res))
      .catch(() => setAnomalyData(null))
      .finally(() => setLoadingAnomaly(false));
  };

  const runCluster = () => {
    if (!currentDataset?.id || clusterCols.length < 2) return;
    setLoadingCluster(true);
    mlApi.run({
      dataset_id: currentDataset.id,
      operation: 'cluster',
      params: { columns: clusterCols, n_clusters: nClusters }
    })
      .then(res => setClusterData(res))
      .catch(() => setClusterData(null))
      .finally(() => setLoadingCluster(false));
  };

  const runClassification = () => {
    if (!currentDataset?.id || !classTarget || classFeatures.length === 0) return;
    setLoadingClass(true);
    mlApi.run({
      dataset_id: currentDataset.id,
      operation: 'classify',
      params: { target: classTarget, features: classFeatures }
    })
      .then(res => setClassData(res))
      .catch(() => setClassData(null))
      .finally(() => setLoadingClass(false));
  };

  const runRegression = () => {
    if (!currentDataset?.id || !regTarget || regFeatures.length === 0) return;
    setLoadingReg(true);
    mlApi.run({
      dataset_id: currentDataset.id,
      operation: 'regression',
      params: { target: regTarget, features: regFeatures }
    })
      .then(res => setRegData(res))
      .catch(() => setRegData(null))
      .finally(() => setLoadingReg(false));
  };

  useEffect(() => {
    if (activeTab === 'forecast' && forecastDateCol && forecastValCol && !forecastData) runForecast();
    if (activeTab === 'anomaly' && anomalyCols.length > 0 && !anomalyData) runAnomaly();
    if (activeTab === 'cluster' && clusterCols.length >= 2 && !clusterData) runCluster();
  }, [activeTab, forecastDateCol, forecastValCol, anomalyCols, clusterCols]);

  const nums = profile?.summary?.numeric_columns || [];
  const dates = profile?.summary?.date_columns || [];
  const cats = profile?.summary?.categorical_columns || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Forecasting & Machine Learning Lab
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Supervised & unsupervised algorithms with transparent evaluation metrics and feature importance.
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

      <MLNav />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-subtle)]">
        {[
          { id: 'forecast', label: 'Time-Series Forecasting', icon: TrendingUp },
          { id: 'anomaly', label: 'Isolation Forest Anomaly Detection', icon: ShieldAlert },
          { id: 'cluster', label: 'K-Means Customer Segmentation', icon: Users },
          { id: 'classification', label: 'Random Forest Classification', icon: Target },
          { id: 'regression', label: 'Random Forest Regression', icon: Activity },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition ${
              activeTab === tab.id
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Time Series Forecasting */}
      {activeTab === 'forecast' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Date Col:</span>
              <select
                value={forecastDateCol}
                onChange={e => setForecastDateCol(e.target.value)}
                className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
              >
                {dates.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Target Value:</span>
              <select
                value={forecastValCol}
                onChange={e => setForecastValCol(e.target.value)}
                className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
              >
                {nums.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Horizon:</span>
              <select
                value={forecastPeriods}
                onChange={e => setForecastPeriods(Number(e.target.value))}
                className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
              >
                <option value={7}>Next 7 Days</option>
                <option value={14}>Next 14 Days</option>
                <option value={30}>Next 30 Days</option>
                <option value={60}>Next 60 Days</option>
              </select>
            </div>

            <button
              onClick={runForecast}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs ml-auto"
            >
              {loadingForecast ? 'Training...' : 'Fit Model & Forecast'}
            </button>
          </div>

          {forecastData && !forecastData.error ? (
            <div className="space-y-4">
              {/* Metrics Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Algorithm</span>
                  <div className="text-sm font-bold text-[var(--text-primary)] mt-1">{forecastData.model}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">R² Fit Score</span>
                  <div className="text-sm font-bold font-mono text-[var(--accent)] mt-1">{forecastData.metrics?.r2}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">RMSE</span>
                  <div className="text-sm font-bold font-mono text-[var(--text-primary)] mt-1">{forecastData.metrics?.rmse?.toLocaleString()}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Trajectory</span>
                  <div className="text-sm font-bold capitalize text-[var(--status-success)] mt-1">{forecastData.trend}</div>
                </div>
              </div>

              {/* Forecast Area Chart */}
              <Card
                title={`Historical Trajectory & ${forecastPeriods}-Day Forecast`}
                subtitle="Calculated moving average projection with regression bounds"
              >
                <div className="h-80 w-full pt-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={[
                        ...forecastData.historical.slice(-20).map((h: any) => ({ date: h.date, actual: h.value })),
                        ...forecastData.forecast.map((f: any) => ({ date: f.date, forecast: f.value }))
                      ]}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
                      <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-surface-elevated)',
                          borderColor: 'var(--border-default)',
                          borderRadius: '0.5rem',
                          fontSize: '11px'
                        }}
                      />
                      <Area type="monotone" dataKey="actual" stroke="var(--chart-emerald)" fill="rgba(16, 185, 129, 0.15)" strokeWidth={2} name="Actual" />
                      <Area type="monotone" dataKey="forecast" stroke="var(--chart-indigo)" fill="rgba(99, 102, 241, 0.2)" strokeWidth={2.5} strokeDasharray="4 4" name="ML Prediction" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              {loadingForecast ? 'Executing time-series regression...' : 'Select date and metric to fit model.'}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Isolation Forest Anomaly Detection */}
      {activeTab === 'anomaly' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Contamination Rate:</span>
              <select
                value={contamination}
                onChange={e => setContamination(Number(e.target.value))}
                className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
              >
                <option value={0.02}>2% Contamination</option>
                <option value={0.05}>5% Contamination (Recommended)</option>
                <option value={0.10}>10% Contamination</option>
              </select>
            </div>

            <button
              onClick={runAnomaly}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs ml-auto"
            >
              {loadingAnomaly ? 'Detecting...' : 'Run Isolation Forest'}
            </button>
          </div>

          {anomalyData && !anomalyData.error ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Model</span>
                  <div className="text-sm font-bold text-[var(--text-primary)] mt-1">{anomalyData.model}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Records Tested</span>
                  <div className="text-sm font-bold font-mono text-[var(--text-primary)] mt-1">{anomalyData.total_records?.toLocaleString()}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--status-danger)]">Anomalies Detected</span>
                  <div className="text-sm font-bold font-mono text-[var(--status-danger)] mt-1">{anomalyData.anomalies_found}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Anomaly Ratio</span>
                  <div className="text-sm font-bold font-mono text-[var(--text-primary)] mt-1">{anomalyData.anomaly_pct}%</div>
                </div>
              </div>

              {anomalyData.anomaly_records?.length > 0 && (
                <Card
                  title="Identified Outlier Records"
                  subtitle="Sample records exhibiting extreme multi-dimensional deviations"
                  noPadding
                >
                  <div className="overflow-x-auto max-h-64">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-surface-subtle)]">
                          {Object.keys(anomalyData.anomaly_records[0]).map(k => (
                            <th key={k} className="py-2.5 px-3 font-semibold whitespace-nowrap">{k}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {anomalyData.anomaly_records.slice(0, 10).map((r: any, idx: number) => (
                          <tr key={idx} className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)]">
                            {Object.values(r).map((v: any, vi: number) => (
                              <td key={vi} className="py-2 px-3 font-mono whitespace-nowrap text-[var(--text-primary)]">
                                {typeof v === 'number' ? v.toLocaleString() : String(v)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              {loadingAnomaly ? 'Running Isolation Forest clustering...' : 'Click Run Isolation Forest to identify outliers.'}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: K-Means Customer Segmentation */}
      {activeTab === 'cluster' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Number of Clusters (K):</span>
              <select
                value={nClusters}
                onChange={e => setNClusters(Number(e.target.value))}
                className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
              >
                {[2, 3, 4, 5, 6].map(k => <option key={k} value={k}>{k} Clusters</option>)}
              </select>
            </div>

            <button
              onClick={runCluster}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs ml-auto"
            >
              {loadingCluster ? 'Clustering...' : 'Fit K-Means'}
            </button>
          </div>

          {clusterData && !clusterData.error ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Algorithm</span>
                  <div className="text-sm font-bold text-[var(--text-primary)] mt-1">{clusterData.model}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Silhouette Score</span>
                  <div className="text-sm font-bold font-mono text-[var(--accent)] mt-1">{clusterData.silhouette_score}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Inertia</span>
                  <div className="text-sm font-bold font-mono text-[var(--text-primary)] mt-1">{clusterData.inertia?.toLocaleString()}</div>
                </div>
              </div>

              {clusterData.cluster_profiles && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {clusterData.cluster_profiles.map((cp: any, i: number) => (
                    <div key={i} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="accent">Cluster {i + 1}</Badge>
                        <span className="text-xs font-mono font-semibold text-[var(--text-primary)]">{cp.size} records</span>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] space-y-1 pt-1">
                        {Object.entries(cp.means || {}).slice(0, 3).map(([col, mean]: [string, any]) => (
                          <div key={col} className="flex justify-between">
                            <span className="truncate max-w-[100px] text-[var(--text-muted)]">{col}:</span>
                            <span className="font-mono text-[var(--text-primary)]">{typeof mean === 'number' ? mean.toFixed(1) : mean}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              {loadingCluster ? 'Executing K-Means clustering...' : 'Select parameters and click Fit K-Means.'}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Random Forest Classification */}
      {activeTab === 'classification' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Target Label:</span>
              <select
                value={classTarget}
                onChange={e => setClassTarget(e.target.value)}
                className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
              >
                {cats.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <button
              onClick={runClassification}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs ml-auto"
            >
              {loadingClass ? 'Fitting Classifier...' : 'Train Random Forest'}
            </button>
          </div>

          {classData && !classData.error ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Classifier Model</span>
                  <div className="text-sm font-bold text-[var(--text-primary)] mt-1">{classData.model}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Accuracy</span>
                  <div className="text-sm font-bold font-mono text-[var(--status-success)] mt-1">{classData.accuracy}%</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Classes</span>
                  <div className="text-sm font-bold font-mono text-[var(--text-primary)] mt-1">{classData.classes?.length || 2} distinct</div>
                </div>
              </div>

              {classData.feature_importance && (
                <Card
                  title="Feature Importance Ranking"
                  subtitle="Relative Gini impurity contribution of predictor features"
                >
                  <div className="space-y-2 pt-1">
                    {Object.entries(classData.feature_importance).map(([feat, score]: [string, any]) => (
                      <div key={feat} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-[var(--text-primary)]">{feat}</span>
                          <span className="font-mono text-[var(--accent)]">{(score * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full overflow-hidden bg-[var(--bg-surface-subtle)]">
                          <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${score * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              {loadingClass ? 'Training random forest classifier...' : 'Select a target category and train model.'}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Random Forest Regression */}
      {activeTab === 'regression' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Target Metric:</span>
              <select
                value={regTarget}
                onChange={e => setRegTarget(e.target.value)}
                className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
              >
                {nums.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <button
              onClick={runRegression}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs ml-auto"
            >
              {loadingReg ? 'Fitting Regressor...' : 'Train Regression Model'}
            </button>
          </div>

          {regData && !regData.error ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">Model</span>
                  <div className="text-sm font-bold text-[var(--text-primary)] mt-1">{regData.model}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">R² Score</span>
                  <div className="text-sm font-bold font-mono text-[var(--accent)] mt-1">{regData.r2}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">RMSE</span>
                  <div className="text-sm font-bold font-mono text-[var(--text-primary)] mt-1">{regData.rmse?.toLocaleString()}</div>
                </div>
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs uppercase font-bold text-[var(--text-muted)]">MAE</span>
                  <div className="text-sm font-bold font-mono text-[var(--text-primary)] mt-1">{regData.mae?.toLocaleString()}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              {loadingReg ? 'Fitting regression models...' : 'Select a target metric and click Train Regression Model.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
