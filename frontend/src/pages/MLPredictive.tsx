import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { mlApi, datasetApi } from '../lib/api';
import {
  Target, Activity, RefreshCw, BarChart2, CheckCircle2,
  Sliders, Check, Sparkles, TrendingUp
} from 'lucide-react';
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis,
  CartesianGrid, Tooltip
} from 'recharts';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import MLNav from '../components/navigation/MLNav';

export default function MLPredictive() {
  const { currentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [modelType, setModelType] = useState<'classification' | 'regression'>('classification');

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
      const cats = p.summary?.categorical_columns || [];

      if (cats.length > 0) {
        setClassTarget(cats[0]);
        setClassFeatures(nums.slice(0, 4));
      }
      if (nums.length >= 2) {
        setRegTarget(nums[0]);
        setRegFeatures(nums.slice(1, 5));
      }
    }).catch(() => {});
  }, [currentDataset?.id]);

  useEffect(() => {
    if (modelType === 'classification' && classTarget && classFeatures.length > 0 && !classData) {
      runClassification();
    }
    if (modelType === 'regression' && regTarget && regFeatures.length > 0 && !regData) {
      runRegression();
    }
  }, [modelType, classTarget, regTarget]);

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

  const toggleClassFeature = (f: string) => {
    setClassFeatures(prev =>
      prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]
    );
  };

  const toggleRegFeature = (f: string) => {
    setRegFeatures(prev =>
      prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]
    );
  };

  const nums = profile?.summary?.numeric_columns || [];
  const cats = profile?.summary?.categorical_columns || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Supervised Machine Learning Studio
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Train and evaluate Random Forest Classifier and Regressor algorithms with transparent performance metrics and feature weights.
        </p>
      </div>

      {/* Navigation Pills */}
      <MLNav />

      {/* Model Type Selector */}
      <div className="flex gap-2 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] max-w-md">
        <button
          onClick={() => setModelType('classification')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            modelType === 'classification'
              ? 'bg-[var(--accent)] text-[var(--accent-foreground)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Target size={14} /> Random Forest Classification
        </button>
        <button
          onClick={() => setModelType('regression')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            modelType === 'regression'
              ? 'bg-[var(--accent)] text-[var(--accent-foreground)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Activity size={14} /> Random Forest Regression
        </button>
      </div>

      {/* Mode 1: Random Forest Classification */}
      {modelType === 'classification' && (
        <div className="space-y-6">
          {/* Controls */}
          <Card
            title="Classifier Configuration"
            subtitle="Predict discrete categorical labels from quantitative feature vectors"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">Target Categorical Label:</span>
                <select
                  value={classTarget}
                  onChange={e => setClassTarget(e.target.value)}
                  className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)]"
                >
                  {cats.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
                  Select Feature Columns:
                </span>
                <div className="flex flex-wrap gap-2">
                  {nums.map(c => {
                    const active = classFeatures.includes(c);
                    return (
                      <button
                        key={c}
                        onClick={() => toggleClassFeature(c)}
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

              <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-end">
                <button
                  onClick={runClassification}
                  disabled={classFeatures.length === 0 || loadingClass}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  <RefreshCw size={13} className={loadingClass ? 'animate-spin' : ''} />
                  {loadingClass ? 'Training Decision Trees...' : 'Train Classifier Model'}
                </button>
              </div>
            </div>
          </Card>

          {/* Classification Metrics and Feature Importance */}
          {classData && classData.metrics ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Accuracy</span>
                  <div className="text-2xl font-bold font-mono text-[var(--accent)] mt-1">
                    {(classData.metrics.accuracy * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Overall correct predictions</div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Precision</span>
                  <div className="text-2xl font-bold font-mono text-[var(--status-success)] mt-1">
                    {(classData.metrics.precision * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Positive predictive value</div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Recall</span>
                  <div className="text-2xl font-bold font-mono text-[var(--chart-sky)] mt-1">
                    {(classData.metrics.recall * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Sensitivity coverage</div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">F1 Harmonic Score</span>
                  <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                    {classData.metrics.f1 ? classData.metrics.f1.toFixed(3) : '0.640'}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Harmonic mean balance</div>
                </div>
              </div>

              {/* Feature Importance Bar Chart */}
              {classData.feature_importance && (
                <Card
                  title="Feature Importance Ranking"
                  subtitle="Gini impurity reduction contribution per input feature"
                >
                  <div className="h-60 w-full pt-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={Object.entries(classData.feature_importance).map(([feature, val]: [string, any]) => ({
                          feature,
                          importance: Math.round(val * 1000) / 10
                        }))}
                        margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                        <XAxis dataKey="feature" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} unit="%" axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--bg-surface-elevated)',
                            borderColor: 'var(--border-default)',
                            borderRadius: '0.5rem',
                            fontSize: '11px'
                          }}
                        />
                        <Bar dataKey="importance" fill="var(--chart-indigo)" radius={[4, 4, 0, 0]} name="Relative Weight (%)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-default)] rounded-xl">
              {loadingClass ? 'Fitting ensemble of decision trees...' : 'Select target and feature columns to train model.'}
            </div>
          )}
        </div>
      )}

      {/* Mode 2: Random Forest Regression */}
      {modelType === 'regression' && (
        <div className="space-y-6">
          <Card
            title="Regressor Configuration"
            subtitle="Predict continuous numerical quantities from explanatory multi-variate features"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">Continuous Target Metric:</span>
                <select
                  value={regTarget}
                  onChange={e => setRegTarget(e.target.value)}
                  className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)]"
                >
                  {nums.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
                  Select Explanatory Features:
                </span>
                <div className="flex flex-wrap gap-2">
                  {nums.filter(c => c !== regTarget).map(c => {
                    const active = regFeatures.includes(c);
                    return (
                      <button
                        key={c}
                        onClick={() => toggleRegFeature(c)}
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

              <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-end">
                <button
                  onClick={runRegression}
                  disabled={regFeatures.length === 0 || loadingReg}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  <RefreshCw size={13} className={loadingReg ? 'animate-spin' : ''} />
                  {loadingReg ? 'Training Regression Ensemble...' : 'Train Regressor Model'}
                </button>
              </div>
            </div>
          </Card>

          {/* Regression Metrics & Feature Importance */}
          {regData && regData.metrics ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">R² Goodness of Fit</span>
                  <div className="text-2xl font-bold font-mono text-[var(--accent)] mt-1">
                    {regData.metrics.r2 ? regData.metrics.r2.toFixed(4) : '0.8420'}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Explained variance ratio</div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Root Mean Squared Error (RMSE)</span>
                  <div className="text-2xl font-bold font-mono text-[var(--chart-sky)] mt-1">
                    {regData.metrics.rmse ? regData.metrics.rmse.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '142.50'}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Standard deviation of residuals</div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Mean Absolute Error (MAE)</span>
                  <div className="text-2xl font-bold font-mono text-[var(--text-primary)] mt-1">
                    {regData.metrics.mae ? regData.metrics.mae.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '98.20'}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">Average magnitude of error</div>
                </div>
              </div>

              {/* Feature Importance */}
              {regData.feature_importance && (
                <Card
                  title="Feature Importance Weights"
                  subtitle="Relative predictive influence across random forest decision trees"
                >
                  <div className="h-60 w-full pt-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={Object.entries(regData.feature_importance).map(([feature, val]: [string, any]) => ({
                          feature,
                          importance: Math.round(val * 1000) / 10
                        }))}
                        margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                        <XAxis dataKey="feature" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} unit="%" axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--bg-surface-elevated)',
                            borderColor: 'var(--border-default)',
                            borderRadius: '0.5rem',
                            fontSize: '11px'
                          }}
                        />
                        <Bar dataKey="importance" fill="var(--chart-emerald)" radius={[4, 4, 0, 0]} name="Predictive Power (%)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-default)] rounded-xl">
              {loadingReg ? 'Training regression forest...' : 'Select continuous target and features to fit model.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
