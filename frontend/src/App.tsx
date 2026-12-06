import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { useApp } from './context/AppContext';

const Overview = lazy(() => import('./pages/Overview'));
const Workspaces = lazy(() => import('./pages/Workspaces'));
const DataSources = lazy(() => import('./pages/DataSources'));
const Datasets = lazy(() => import('./pages/Datasets'));
const Analytics = lazy(() => import('./pages/Analytics'));
const AnalyticsAggregations = lazy(() => import('./pages/AnalyticsAggregations'));
const AnalyticsTrends = lazy(() => import('./pages/AnalyticsTrends'));
const AnalyticsComparison = lazy(() => import('./pages/AnalyticsComparison'));
const Dashboards = lazy(() => import('./pages/Dashboards'));
const Insights = lazy(() => import('./pages/Insights'));
const Copilot = lazy(() => import('./pages/Copilot'));
const RealTime = lazy(() => import('./pages/RealTime'));
const ML = lazy(() => import('./pages/ML'));
const MLAnomalies = lazy(() => import('./pages/MLAnomalies'));
const MLClustering = lazy(() => import('./pages/MLClustering'));
const MLPredictive = lazy(() => import('./pages/MLPredictive'));
const DatasetQuality = lazy(() => import('./pages/DatasetQuality'));
const DatasetCorrelations = lazy(() => import('./pages/DatasetCorrelations'));
const Reports = lazy(() => import('./pages/Reports'));
const Alerts = lazy(() => import('./pages/Alerts'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function Loading() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
    </div>
  );
}

export default function App() {
  const { loading } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-lg mx-auto mb-4"
            style={{ background: 'var(--accent)' }}>N</div>
          <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Loading NEXA Analytics...</div>
          <div className="mt-3 w-6 h-6 border-2 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="workspaces" element={<Workspaces />} />
          <Route path="data-sources" element={<DataSources />} />
          <Route path="datasets" element={<Datasets />} />
          <Route path="datasets/quality" element={<DatasetQuality />} />
          <Route path="datasets/correlations" element={<DatasetCorrelations />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="analytics/aggregations" element={<AnalyticsAggregations />} />
          <Route path="analytics/trends" element={<AnalyticsTrends />} />
          <Route path="analytics/comparison" element={<AnalyticsComparison />} />
          <Route path="dashboards" element={<Dashboards />} />
          <Route path="insights" element={<Insights />} />
          <Route path="copilot" element={<Copilot />} />
          <Route path="realtime" element={<RealTime />} />
          <Route path="ml" element={<ML />} />
          <Route path="ml/anomalies" element={<MLAnomalies />} />
          <Route path="ml/clustering" element={<MLClustering />} />
          <Route path="ml/predictive" element={<MLPredictive />} />
          <Route path="reports" element={<Reports />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
