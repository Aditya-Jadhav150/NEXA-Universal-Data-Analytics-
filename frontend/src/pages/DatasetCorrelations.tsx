import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { datasetApi, analyticsApi } from '../lib/api';
import {
  Activity, ArrowUpRight, ArrowDownRight, Layers,
  RefreshCw, Info, Sparkles, CheckCircle2
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import DatasetNav from '../components/navigation/DatasetNav';

export default function DatasetCorrelations() {
  const { currentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.id) return;
    setLoading(true);
    datasetApi.profile(currentDataset.id)
      .then(p => setProfile(p))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [currentDataset?.id]);

  const corrMatrix = profile?.correlations?.matrix || profile?.correlations || {};
  const corrCols = Object.keys(corrMatrix).filter(k => k !== 'matrix' && k !== 'strong_pairs');

  // Extract top correlated feature pairs
  const topPairs: { colA: string; colB: string; val: number }[] = [];
  corrCols.forEach((colA, i) => {
    corrCols.forEach((colB, j) => {
      if (i < j && corrMatrix[colA]?.[colB] !== undefined) {
        topPairs.push({ colA, colB, val: corrMatrix[colA][colB] });
      }
    });
  });
  topPairs.sort((a, b) => Math.abs(b.val) - Math.abs(a.val));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Pearson Correlation Matrix & Key Drivers
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Pairwise linear dependency coefficients (-1.00 to +1.00) revealing multi-collinearity and statistical drivers.
        </p>
      </div>

      {/* Navigation Pills */}
      <DatasetNav />

      {/* Highlights Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Correlated Numeric Pairs
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
            {topPairs.length}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Evaluated variable intersections</div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Strongest Positive Pair
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--status-success)] mt-1">
            {topPairs.length > 0 && Math.max(...topPairs.map(p => p.val)) > 0
              ? `+${Math.max(...topPairs.map(p => p.val)).toFixed(2)}`
              : 'N/A'}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1 truncate">
            {topPairs.filter(p => p.val > 0)[0] ? `${topPairs.filter(p => p.val > 0)[0].colA} & ${topPairs.filter(p => p.val > 0)[0].colB}` : 'None'}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Strongest Negative Pair
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--status-danger)] mt-1">
            {topPairs.length > 0 && Math.min(...topPairs.map(p => p.val)) < 0
              ? `${Math.min(...topPairs.map(p => p.val)).toFixed(2)}`
              : 'N/A'}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1 truncate">
            {topPairs.filter(p => p.val < 0)[0] ? `${topPairs.filter(p => p.val < 0)[0].colA} & ${topPairs.filter(p => p.val < 0)[0].colB}` : 'None'}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Independence Index
          </span>
          <div className="text-2xl font-bold font-mono text-[var(--accent)] mt-1">
            {topPairs.filter(p => Math.abs(p.val) < 0.2).length}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">Orthogonal / uncorrelated pairs</div>
        </div>
      </div>

      {/* Main Matrix and Ranked Pairs Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols: Correlation Heatmap Matrix */}
        <div className="lg:col-span-2">
          <Card
            title="Pearson Correlation Heatmap"
            subtitle="Normalized scale: +1.00 (perfect correlation) to -1.00 (inverse relationship)"
            noPadding
          >
            {corrCols.length > 0 ? (
              <div className="overflow-x-auto p-4">
                <table className="w-full text-center text-xs">
                  <thead>
                    <tr>
                      <th className="py-2 px-3 text-left font-semibold text-[var(--text-muted)]">Feature</th>
                      {corrCols.map(col => (
                        <th key={col} className="py-2 px-2.5 font-mono text-xs text-[var(--text-muted)] max-w-[80px] truncate" title={col}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {corrCols.map(rowCol => (
                      <tr key={rowCol} className="border-t border-[var(--border-subtle)]">
                        <td className="py-2 px-3 text-left font-semibold text-[var(--text-primary)] font-mono text-xs truncate max-w-[130px]" title={rowCol}>
                          {rowCol}
                        </td>
                        {corrCols.map(col => {
                          const val = corrMatrix[rowCol]?.[col];
                          if (val === undefined) return <td key={col} className="p-2">—</td>;
                          const isSelf = rowCol === col;
                          const bg = isSelf
                            ? 'bg-slate-500/20 text-[var(--text-muted)]'
                            : val > 0.6
                            ? 'bg-emerald-500/25 text-emerald-400 font-bold'
                            : val > 0.2
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : val < -0.5
                            ? 'bg-rose-500/25 text-rose-400 font-bold'
                            : val < -0.2
                            ? 'bg-rose-500/10 text-rose-500'
                            : 'text-[var(--text-muted)]';

                          return (
                            <td key={col} className="p-1.5">
                              <div className={`py-1.5 px-2 rounded font-mono text-xs transition-colors ${bg}`}>
                                {val.toFixed(2)}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center text-xs text-[var(--text-muted)]">
                {loading ? 'Evaluating pairwise Pearson matrix...' : 'Requires at least 2 numeric columns in dataset.'}
              </div>
            )}
          </Card>
        </div>

        {/* Right Col: Ranked Correlation Pairs */}
        <div>
          <Card
            title="Ranked Statistical Drivers"
            subtitle="Top absolute relationship pairs"
          >
            {topPairs.length > 0 ? (
              <div className="space-y-3">
                {topPairs.slice(0, 8).map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-semibold text-[var(--text-primary)] truncate">{p.colA} &amp; {p.colB}</div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {p.val > 0.6 ? 'Strong Positive Coupling' : p.val < -0.5 ? 'Inverse Divergence' : 'Moderate Relationship'}
                      </div>
                    </div>
                    <span
                      className={`font-mono font-bold text-sm shrink-0 px-2 py-0.5 rounded ${
                        p.val > 0.5
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : p.val < -0.4
                          ? 'bg-rose-500/10 text-rose-500'
                          : 'bg-slate-500/10 text-[var(--text-secondary)]'
                      }`}
                    >
                      {p.val > 0 ? '+' : ''}{p.val.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                No pairwise relationships computed yet.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
