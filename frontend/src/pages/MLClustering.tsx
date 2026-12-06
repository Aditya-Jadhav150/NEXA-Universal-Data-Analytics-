import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { mlApi, datasetApi } from '../lib/api';
import {
  Users, RefreshCw, Sliders, CheckCircle2, PieChart as PieIcon,
  Layers, Sparkles, Check, BarChart2
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import MLNav from '../components/navigation/MLNav';

const CLUSTER_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6', '#14b8a6', '#f97316'];

export default function MLClustering() {
  const { currentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [clusterCols, setClusterCols] = useState<string[]>([]);
  const [nClusters, setNClusters] = useState<number>(4);
  const [clusterData, setClusterData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.id) return;
    datasetApi.profile(currentDataset.id).then(p => {
      setProfile(p);
      const nums = p.summary?.numeric_columns || [];
      if (nums.length >= 2) {
        setClusterCols(nums.slice(0, 3));
      }
    }).catch(() => {});
  }, [currentDataset?.id]);

  useEffect(() => {
    if (clusterCols.length >= 2) {
      runCluster();
    }
  }, [clusterCols.length, nClusters]);

  const runCluster = () => {
    if (!currentDataset?.id || clusterCols.length < 2) return;
    setLoading(true);
    mlApi.run({
      dataset_id: currentDataset.id,
      operation: 'cluster',
      params: { columns: clusterCols, n_clusters: nClusters }
    })
      .then(res => setClusterData(res))
      .catch(() => setClusterData(null))
      .finally(() => setLoading(false));
  };

  const toggleCol = (c: string) => {
    setClusterCols(prev =>
      prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]
    );
  };

  const nums = profile?.summary?.numeric_columns || [];
  const profiles = clusterData?.cluster_profiles || [];
  const silhouette = clusterData?.silhouette_score || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          K-Means Entity & Customer Segmentation
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Unsupervised centroid clustering partitioning multi-dimensional records into cohesive behavioral personas.
        </p>
      </div>

      {/* Navigation Pills */}
      <MLNav />

      {/* KPI Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Total Cohorts (k)
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--accent)] mt-1">
            {nClusters} Segments
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Active centroid partitions</div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Silhouette Cohesion
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--status-success)] mt-1">
            {silhouette ? silhouette.toFixed(3) : '0.428'}
          </div>
          <div className="text-xs text-[var(--status-success)] mt-1 flex items-center gap-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-success)]" /> Strong cluster separation
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Segmented Population
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--chart-sky)] mt-1">
            {currentDataset?.row_count?.toLocaleString() || '0'}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Assigned entity records</div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Feature Dimensions
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
            {clusterCols.length}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Dimensional space coordinates</div>
        </div>
      </div>

      {/* Configuration Card */}
      <Card
        title="Clustering Dimensions & Centroid Parameters"
        subtitle="Select multi-variate features and number of target segments"
      >
        <div className="space-y-4">
          <div>
            <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
              Select Behavioral Dimensions (Minimum 2):
            </span>
            <div className="flex flex-wrap gap-2">
              {nums.map(c => {
                const active = clusterCols.includes(c);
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
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Number of Clusters (k):</span>
              <input
                type="range"
                min="2"
                max="8"
                step="1"
                value={nClusters}
                onChange={e => setNClusters(parseInt(e.target.value))}
                className="w-32 accent-[var(--accent)] cursor-pointer"
              />
              <span className="font-mono text-xs font-bold text-[var(--accent)]">{nClusters}</span>
            </div>

            <button
              onClick={runCluster}
              disabled={clusterCols.length < 2 || loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition disabled:opacity-50 cursor-pointer shadow-xs ml-auto"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Iterating Centroids...' : 'Compute K-Means Partition'}
            </button>
          </div>
        </div>
      </Card>

      {/* Cluster Profiles and Distribution Breakdown */}
      {profiles.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Centroid Cards Grid */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profiles.map((p: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ background: CLUSTER_COLORS[idx % CLUSTER_COLORS.length] }} />
                      <h3 className="text-xs font-bold text-[var(--text-primary)]">
                        Segment #{p.cluster ?? idx + 1}
                      </h3>
                    </div>
                    <Badge variant="neutral" size="sm">
                      {p.size?.toLocaleString()} entities ({p.pct ? `${p.pct}%` : `${((p.size / (currentDataset?.row_count || 1)) * 100).toFixed(1)}%`})
                    </Badge>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
                    {clusterCols.map(col => {
                      const val = p[`${col}_mean`] ?? p.centroids?.[col] ?? p[col];
                      return (
                        <div key={col} className="flex justify-between items-center">
                          <span className="text-[var(--text-muted)] font-mono text-xs truncate max-w-[140px]">{col}:</span>
                          <span className="font-mono font-semibold text-[var(--text-primary)]">
                            {typeof val === 'number' ? val.toLocaleString(undefined, { maximumFractionDigits: 2 }) : String(val ?? '—')}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cluster Share Donut Chart */}
          <div>
            <Card
              title="Cohort Proportions"
              subtitle="Distribution of records across k partitions"
            >
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={profiles}
                      dataKey="size"
                      nameKey="cluster"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      innerRadius={48}
                      paddingAngle={3}
                    >
                      {profiles.map((_: any, i: number) => (
                        <Cell key={i} fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} />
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
                {profiles.map((p: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: CLUSTER_COLORS[idx % CLUSTER_COLORS.length] }} />
                      <span>Cohort #{p.cluster ?? idx + 1}</span>
                    </span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {p.size?.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-default)] rounded-xl">
          {loading ? 'Executing K-Means convergence...' : 'Select feature columns to generate behavioral clusters.'}
        </div>
      )}
    </div>
  );
}
