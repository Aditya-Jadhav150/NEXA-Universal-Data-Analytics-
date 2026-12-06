import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search, Bell, Sun, Moon, Calendar, ChevronDown,
  Menu, HelpCircle, Compass, FileText, Keyboard, Check,
  Sparkles, ArrowRight, X
} from 'lucide-react';

const DATE_RANGES = [
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last Quarter' },
  { id: '1y', label: 'Last 12 Months' },
  { id: 'all', label: 'All History' },
];

export default function Header() {
  const {
    currentWorkspace, theme, setTheme, setMobileMenuOpen,
    dateRange, setDateRange, unreadAlertsCount, startTour
  } = useApp();
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [helpDropdownOpen, setHelpDropdownOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  // Listen for Cmd+K or Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(open => !open);
      }
      if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen]);

  // Derive page name cleanly from route
  const getPageTitle = () => {
    const p = location.pathname;
    const titles: Record<string, string> = {
      '/': 'Overview',
      '/workspaces': 'Workspaces',
      '/analytics': 'Statistics',
      '/analytics/aggregations': 'Aggregations',
      '/analytics/trends': 'Trends',
      '/analytics/comparison': 'Comparison',
      '/datasets': 'Explorer',
      '/datasets/quality': 'Quality Audit',
      '/datasets/correlations': 'Correlations',
      '/data-sources': 'Data Sources',
      '/copilot': 'AI Copilot',
      '/ml': 'Forecasting',
      '/ml/anomalies': 'Anomalies',
      '/ml/clustering': 'Segmentation',
      '/ml/predictive': 'Predictive',
      '/realtime': 'Live Streams',
      '/alerts': 'Alerts',
      '/dashboards': 'Dashboards',
      '/reports': 'Reports',
      '/settings': 'Settings',
    };
    if (titles[p]) return titles[p];
    const clean = p.replace('/', '').replace(/-/g, ' ');
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  };

  const handleCommandSelect = (path: string, queryParam?: string) => {
    setCommandPaletteOpen(false);
    setSearchQuery('');
    if (queryParam) {
      navigate(path, { state: { query: queryParam } });
    } else {
      navigate(path);
    }
  };

  const activeDateLabel = DATE_RANGES.find(d => d.id === dateRange)?.label || 'Last 30 Days';

  return (
    <>
      {/* Single clean header row — no second tab bar */}
      <header className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-sm z-30 select-none">
        <div className="h-14 flex items-center justify-between px-4 sm:px-6">
          {/* Left: Mobile Toggle & Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="truncate max-w-[160px] sm:max-w-[220px] font-medium text-[var(--text-muted)]">
                {currentWorkspace?.name || 'Workspace'}
              </span>
              <span className="text-[var(--text-disabled)]">/</span>
              <span className="font-semibold text-[var(--text-primary)] truncate">
                {getPageTitle()}
              </span>
            </div>
          </div>

          {/* Right: Search, Date, Notifications, Theme, Avatar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Cmd+K Search Pill */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-2 h-8 px-2.5 rounded-lg text-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
              title="Search and jump across pages (⌘K)"
            >
              <Search size={14} />
              <span className="hidden md:inline text-xs text-[var(--text-muted)]">Search...</span>
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-disabled)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded">
                ⌘K
              </kbd>
            </button>

            {/* Date Range Picker */}
            <div className="relative">
              <button
                onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
                className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] transition"
              >
                <Calendar size={14} />
                <span className="hidden lg:inline text-xs">{activeDateLabel}</span>
                <ChevronDown size={12} className="text-[var(--text-disabled)]" />
              </button>

              {dateDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setDateDropdownOpen(false)} />
                  <div className="absolute right-0 top-full mt-1.5 w-48 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] p-1.5 shadow-xl z-50 text-sm">
                    {DATE_RANGES.map(range => (
                      <button
                        key={range.id}
                        onClick={() => {
                          setDateRange(range.id);
                          setDateDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-md flex items-center justify-between transition ${
                          dateRange === range.id
                            ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                            : 'hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{range.label}</span>
                        {dateRange === range.id && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Notifications Bell */}
            <button
              onClick={() => navigate('/alerts')}
              className="p-1.5 h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition relative"
              title="Alerts"
            >
              <Bell size={16} />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--status-danger)]" />
              )}
            </button>

            {/* Help */}
            <div className="relative">
              <button
                onClick={() => setHelpDropdownOpen(!helpDropdownOpen)}
                className="p-1.5 h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition"
                title="Help"
              >
                <HelpCircle size={16} />
              </button>

              {helpDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setHelpDropdownOpen(false)} />
                  <div className="absolute right-0 top-full mt-1.5 w-56 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] p-1.5 shadow-xl z-50 text-sm">
                    <button
                      onClick={() => { setHelpDropdownOpen(false); startTour(0, 'full'); }}
                      className="w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition"
                    >
                      <Compass size={15} className="text-[var(--accent)]" />
                      <span>Interactive Tour</span>
                    </button>
                    <button
                      onClick={() => { setHelpDropdownOpen(false); navigate('/reports'); }}
                      className="w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition"
                    >
                      <FileText size={15} className="text-[var(--text-muted)]" />
                      <span>Documentation</span>
                    </button>
                    <button
                      onClick={() => { setHelpDropdownOpen(false); setCommandPaletteOpen(true); }}
                      className="w-full text-left px-3 py-2 rounded-md flex items-center gap-2.5 hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition"
                    >
                      <Keyboard size={15} className="text-[var(--text-muted)]" />
                      <span>Shortcuts</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] transition cursor-pointer"
              title={`Switch to ${theme === 'dark' ? 'Warm Cream Light' : 'Espresso Dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={14} className="text-[var(--accent)]" /> : <Moon size={14} className="text-[var(--accent)]" />}
              <span className="hidden xl:inline text-xs font-medium">{theme === 'dark' ? 'Dark' : 'Warm'}</span>
            </button>

            {/* User Avatar */}
            <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-[11px] font-bold text-[var(--accent-foreground)] shrink-0 ml-0.5 shadow-xs">
              AJ
            </div>
          </div>
        </div>
      </header>

      {/* Global Command Palette Modal (Cmd+K) */}
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="fixed inset-0" onClick={() => setCommandPaletteOpen(false)} />
          <div className="relative w-full max-w-lg rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] shadow-2xl overflow-hidden z-10">
            {/* Input Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
              <Search size={16} className="text-[var(--text-muted)] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Type a command, page name, or ask Copilot..."
                autoFocus
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-hidden"
              />
              <button
                onClick={() => setCommandPaletteOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Actions List */}
            <div className="p-2 max-h-96 overflow-y-auto space-y-1 text-sm">
              {searchQuery && (
                <button
                  onClick={() => handleCommandSelect('/copilot', searchQuery)}
                  className="w-full text-left px-3.5 py-2.5 rounded-lg flex items-center gap-2.5 hover:bg-[var(--accent-subtle)] text-[var(--accent)] font-medium transition"
                >
                  <Sparkles size={16} className="shrink-0" />
                  <span className="truncate">Ask Copilot: &ldquo;{searchQuery}&rdquo;</span>
                </button>
              )}

              <div className="px-3.5 pt-2 pb-1 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                Pages & Navigation
              </div>
              {[
                { name: 'Executive Overview', path: '/' },
                { name: 'Workspaces Directory', path: '/workspaces' },
                { name: 'Summary & Descriptive Statistics', path: '/analytics' },
                { name: 'Categorical Aggregations & Slicing', path: '/analytics/aggregations' },
                { name: 'Time-Series Trends & Velocity', path: '/analytics/trends' },
                { name: 'Period-over-Period Performance', path: '/analytics/comparison' },
                { name: 'Record Explorer & Data Grid', path: '/datasets' },
                { name: 'Data Quality & Health Audit', path: '/datasets/quality' },
                { name: 'Pearson Correlation Matrix', path: '/datasets/correlations' },
                { name: 'Data Ingestion & Connectors', path: '/data-sources' },
                { name: 'AI Copilot Studio', path: '/copilot' },
                { name: 'Time-Series Forecasting Lab', path: '/ml' },
                { name: 'Isolation Forest Anomaly Detection', path: '/ml/anomalies' },
                { name: 'K-Means Entity & Customer Segmentation', path: '/ml/clustering' },
                { name: 'Supervised Predictive Modeling', path: '/ml/predictive' },
                { name: 'Real-Time Telemetry & Streams', path: '/realtime' },
                { name: 'Alerts & Incident Center', path: '/alerts' },
                { name: 'Custom Dashboards Studio', path: '/dashboards' },
                { name: 'Executive Reports & Exports', path: '/reports' },
                { name: 'Platform Settings & Preferences', path: '/settings' },
              ]
                .filter(p => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(p => (
                  <button
                    key={p.path}
                    onClick={() => handleCommandSelect(p.path)}
                    className="w-full text-left px-3.5 py-2.5 rounded-lg flex items-center justify-between hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition"
                  >
                    <span className="font-medium">{p.name}</span>
                    <ArrowRight size={14} className="text-[var(--text-muted)]" />
                  </button>
                ))}
            </div>

            <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)] bg-[var(--bg-surface)]">
              <span>Navigate with arrow keys</span>
              <span>ESC to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
