import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  HelpCircle, X, Compass, Search, ChevronRight,
  Database, BarChart3, Layers, Bot, Radio, Cpu,
  FileText, ShieldCheck, Building2, Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HELP_TOPICS = [
  {
    id: 'what-is-nexa',
    title: 'What is NEXA Analytics?',
    icon: Sparkles,
    category: 'Getting Started',
    content: 'NEXA is a universal data analytics platform designed to adapt to any industry or data schema. Rather than forcing rigid formats, it automatically profiles datasets, calculates domain-relevant KPIs, generates diagnostic insights, trains machine learning models, and monitors real-time telemetry.'
  },
  {
    id: 'workspaces',
    title: 'Understanding Workspaces',
    icon: Building2,
    category: 'Architecture',
    content: 'Workspaces are isolated analytical environments. You can create different workspaces for each organization, department, or project. NEXA provides 8 pre-seeded enterprise demo profiles (SaaS, Healthcare, E-Commerce, Banking, Manufacturing, Academia, Logistics) and allows unlimited custom workspaces.'
  },
  {
    id: 'data-sources',
    title: 'Connecting Data Sources',
    icon: Database,
    category: 'Data Management',
    content: 'Import datasets via drag-and-drop file uploads (CSV, XLSX, XLS, JSON) or connect to relational database engines (PostgreSQL, MySQL, SQLite) and REST API endpoints. Every imported file is automatically profiled for nulls, distributions, and data quality.'
  },
  {
    id: 'analytics',
    title: 'Universal Analytics Engine',
    icon: BarChart3,
    category: 'Analytics',
    content: 'The analytics engine executes descriptive statistics (mean, median, variance, range), categorical aggregations, time-series frequency resampling, and period-over-period delta comparisons (+/- % change vs previous period).'
  },
  {
    id: 'dashboards',
    title: 'Building Custom Dashboards',
    icon: Layers,
    category: 'Visualization',
    content: 'Compose personalized dashboard layouts by adding widgets. Choose chart types (Area, Bar, Line, Pie, KPI, Table), assign dimensions and value metrics, and save your custom layout directly to your active workspace.'
  },
  {
    id: 'copilot',
    title: 'Using the AI Copilot',
    icon: Bot,
    category: 'Intelligence',
    content: 'Ask questions in plain English about your data. Unlike generic conversational bots, the NEXA Copilot is directly grounded in your active dataset: every response is powered by real calculations, aggregations, and embedded visual charts.'
  },
  {
    id: 'realtime',
    title: 'Real-Time Streaming & Alerts',
    icon: Radio,
    category: 'Operations',
    content: 'Simulate high-frequency operational telemetry across 5 industry streams (Manufacturing sensors, E-commerce checkouts, Environmental IoT, Financial risk, Website traffic). Configure guardrail thresholds to trigger real-time breach notifications.'
  },
  {
    id: 'ml',
    title: 'Forecasting & Machine Learning Lab',
    icon: Cpu,
    category: 'Intelligence',
    content: 'Train machine learning models directly in your browser: time-series trend forecasting with confidence intervals, Isolation Forest anomaly detection, K-Means cluster segmentation, Random Forest classifiers, and linear regressors.'
  },
  {
    id: 'reports',
    title: 'Reports & Export Center',
    icon: FileText,
    category: 'Reporting',
    content: 'Compile multi-section executive analytical dossiers in one click. Download audit summaries as formatted PDF reports, or export clean dataset copies as CSV, Excel, or JSON.'
  },
];

export default function HelpDrawer() {
  const { showHelpModal, setShowHelpModal, startTour } = useApp();
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const navigate = useNavigate();

  if (!showHelpModal) return null;

  const filteredTopics = HELP_TOPICS.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.content.toLowerCase().includes(search.toLowerCase()) ||
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  const activeTopic = HELP_TOPICS.find(t => t.id === selectedTopic);

  const handleRestartTour = () => {
    setShowHelpModal(false);
    navigate('/');
    setTimeout(() => {
      startTour(0);
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full bg-[var(--bg-surface-elevated)] border-l border-[var(--border-default)] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-surface)]">
          <div className="flex items-center gap-2">
            <HelpCircle size={16} className="text-[var(--accent)]" />
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Documentation & Assistance
            </h2>
          </div>
          <button
            onClick={() => setShowHelpModal(false)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition"
          >
            <X size={15} />
          </button>
        </div>

        {/* Tour CTA Banner */}
        <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <Compass size={14} className="text-[var(--accent)]" />
                Product Walkthrough
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Rerun the interactive spotlight walkthrough anytime.
              </p>
            </div>
            <button
              onClick={handleRestartTour}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shrink-0 shadow-xs"
            >
              Start Tour
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-[var(--border-subtle)]">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search guides, concepts, and features..."
              className="w-full h-8 pl-8 pr-3 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Topics List or Selected Topic View */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {activeTopic ? (
            <div className="space-y-4 animate-in fade-in duration-150">
              <button
                onClick={() => setSelectedTopic(null)}
                className="text-xs font-semibold text-[var(--accent)] hover:underline flex items-center gap-1"
              >
                &larr; Back to all topics
              </button>

              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center border border-[var(--accent-border)]">
                    <activeTopic.icon size={14} />
                  </div>
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                      {activeTopic.category}
                    </span>
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">
                      {activeTopic.title}
                    </h3>
                  </div>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-3">
                  {activeTopic.content}
                </p>
              </div>
            </div>
          ) : (
            filteredTopics.map(topic => {
              const Icon = topic.icon;
              return (
                <div
                  key={topic.id}
                  onClick={() => setSelectedTopic(topic.id)}
                  className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] hover:border-[var(--border-default)] transition cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:bg-[var(--accent-subtle)] flex items-center justify-center transition border border-[var(--border-subtle)] shrink-0">
                      <Icon size={14} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {topic.title}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {topic.category}
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={13} className="text-[var(--text-muted)] group-hover:text-[var(--accent)] transition shrink-0" />
                </div>
              );
            })
          )}

          {filteredTopics.length === 0 && (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              No matching help topics found.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center text-xs text-[var(--text-muted)]">
          NEXA Analytics Engine v1.0.0 &middot; Universal Data Platform
        </div>
      </div>
    </div>
  );
}
