import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { mlApi, datasetApi } from '../lib/api';
import {
  ShieldAlert, RefreshCw, Sliders, AlertTriangle, CheckCircle2,
  Download, Eye, Filter, Sparkles, Check
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import MLNav from '../components/navigation/MLNav';

export default function MLAnomalies() {
  const { currentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [anomalyCols, setAnomalyCols] = useState<string[]>([]);
  const [contamination, setContamination] = useState<number>(0.05);
  const [anomalyData, setAnomalyData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.id) return;
    datasetApi.profile(currentDataset.id).then(p => {
      setProfile(p);
      const nums = p.summary?.numeric_columns || [];
      if (nums.length >= 2) {
        setAnomalyCols(nums.slice(0, 4));
      }
    }).catch(() => {});
  }, [currentDataset?.id]);

  useEffect(() => {
    if (anomalyCols.length >= 2) {
      runAnomaly();
    }
  }, [anomalyCols.length, contamination]);

  const runAnomaly = () => {
    if (!currentDataset?.id || anomalyCols.length === 0) return;
    setLoading(true);
    mlApi.run({
      dataset_id: currentDataset.id,
      operation: 'anomaly',
      params: { columns: anomalyCols, contamination }
    })
      .then(res => setAnomalyData(res))
      .catch(() => setAnomalyData(null))
      .finally(() => setLoading(false));
  };

  const toggleCol = (c: string) => {
    setAnomalyCols(prev =>
      prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]
    );
  };

  const nums = profile?.summary?.numeric_columns || [];
  const anomaliesFound = anomalyData?.anomalies_found || 0;
  const totalAnalyzed = anomalyData?.total_analyzed || currentDataset?.row_count || 0;
  const normalInliers = Math.max(0, totalAnalyzed - anomaliesFound);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Isolation Forest Anomaly & Outlier Detection
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Unsupervised tree-based partitioning isolating abnormal multivariate observations across high-dimensional feature spaces.
        </p>
      </div>

      {/* Navigation Pills */}
      <MLNav />

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Total Analyzed Inliers
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
            {normalInliers.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Normal baseline population</div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-danger)]">
            Flagged Outliers
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--status-danger)] mt-1">
            {anomaliesFound.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--status-danger)] mt-1 font-medium">
            Extreme multi-variate deviations
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Contamination Threshold
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--accent)] mt-1">
            {(contamination * 100).toFixed(1)}%
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Expected outlier proportion</div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Selected Features
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--chart-sky)] mt-1">
            {anomalyCols.length}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Active dimensional axes</div>
        </div>
      </div>

      {/* Control Panel */}
      <Card
        title="Model Hyperparameters & Feature Selection"
        subtitle="Select dimensions to evaluate for anomalous behavior"
      >
        <div className="space-y-4">
          <div>
            <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
              Select Evaluated Feature Columns (Minimum 2):
            </span>
            <div className="flex flex-wrap gap-2">
              {nums.map(c => {
                const active = anomalyCols.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggleCol(c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer border flex items-center gap-1.5 ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                        : 'border-[var(--border-default)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {active && <Check size={13} />}
                    <span>{c}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Contamination Sensitivity:</span>
              <input
                type="range"
                min="0.01"
                max="0.15"
                step="0.01"
                value={contamination}
                onChange={e => setContamination(parseFloat(e.target.value))}
                className="w-32 accent-[var(--accent)] cursor-pointer"
              />
              <span className="font-mono text-xs font-bold text-[var(--accent)]">
                {(contamination * 100).toFixed(0)}%
              </span>
            </div>

            <button
              onClick={runAnomaly}
              disabled={anomalyCols.length < 2 || loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition disabled:opacity-50 cursor-pointer shadow-xs ml-auto"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Detecting Anomalies...' : 'Execute Isolation Forest'}
            </button>
          </div>
        </div>
      </Card>

      {/* Outlier Records Table Card */}
      {anomalyData?.anomaly_records?.length > 0 ? (
        <Card
          title={`Identified Outlier Records (${anomaliesFound.toLocaleString()} total detected)`}
          subtitle="Showing top isolated anomalous records sorted by severity"
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-surface-subtle)]/50">
                  <th className="py-3 px-4 font-semibold">Row Index</th>
                  {Object.keys(anomalyData.anomaly_records[0]).slice(0, 8).map(k => (
                    <th key={k} className="py-3 px-4 font-semibold font-mono text-xs">{k}</th>
                  ))}
                  <th className="py-3 px-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {anomalyData.anomaly_records.slice(0, 20).map((r: any, idx: number) => (
                  <tr key={idx} className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)] transition">
                    <td className="py-2.5 px-4 font-mono text-[var(--text-muted)]">#{idx + 1}</td>
                    {Object.values(r).slice(0, 8).map((v: any, vi: number) => (
                      <td key={vi} className="py-2.5 px-4 font-mono text-[var(--text-primary)]">
                        {typeof v === 'number' ? v.toLocaleString(undefined, { maximumFractionDigits: 2 }) : String(v)}
                      </td>
                    ))}
                    <td className="py-2.5 px-4 text-right">
                      <Badge variant="danger" size="sm">Outlier</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="p-12 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-default)] rounded-xl">
          {loading ? 'Partitioning feature space...' : 'Configure parameters and execute anomaly detection.'}
        </div>
      )}
    </div>
  );
}
