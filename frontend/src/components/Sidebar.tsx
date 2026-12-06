import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard, Database, BarChart3, Layers,
  Radio, TrendingUp, FileText, Bell, Settings, ChevronDown,
  MessageSquare, PanelLeftClose,
  PanelLeft, Check, X,
  Building2, Table, ChevronRight, Calculator,
  ArrowUpDown, ShieldCheck, Activity, ShieldAlert, Users, Target,
  Upload
} from 'lucide-react';

interface NavItem {
  path: string;
  label: string;
  icon: any;
  tourId?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'MAIN',
    items: [
      { path: '/', label: 'Overview', icon: LayoutDashboard },
      { path: '/workspaces', label: 'Workspaces', icon: Building2 },
    ],
  },
  {
    title: 'ANALYTICS',
    items: [
      { path: '/analytics', label: 'Statistics', icon: Calculator },
      { path: '/analytics/aggregations', label: 'Aggregations', icon: Layers },
      { path: '/analytics/trends', label: 'Trends', icon: TrendingUp },
      { path: '/analytics/comparison', label: 'Comparison', icon: ArrowUpDown },
    ],
  },
  {
    title: 'DATA',
    items: [
      { path: '/datasets', label: 'Explorer', icon: Table },
      { path: '/datasets/quality', label: 'Quality Audit', icon: ShieldCheck },
      { path: '/datasets/correlations', label: 'Correlations', icon: Activity },
      { path: '/data-sources', label: 'Data Sources', icon: Upload },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { path: '/copilot', label: 'AI Copilot', icon: MessageSquare, tourId: 'nav-copilot' },
      { path: '/ml', label: 'Forecasting', icon: TrendingUp },
      { path: '/ml/anomalies', label: 'Anomalies', icon: ShieldAlert },
      { path: '/ml/clustering', label: 'Segmentation', icon: Users },
      { path: '/ml/predictive', label: 'Predictive', icon: Target },
    ],
  },
  {
    title: 'OPERATIONS',
    items: [
      { path: '/realtime', label: 'Live Streams', icon: Radio, tourId: 'nav-realtime' },
      { path: '/alerts', label: 'Alerts', icon: Bell },
      { path: '/dashboards', label: 'Dashboards', icon: Layers, tourId: 'nav-dashboards' },
      { path: '/reports', label: 'Reports', icon: FileText },
      { path: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const {
    currentWorkspace, workspaces, setCurrentWorkspace,
    sidebarCollapsed, setSidebarCollapsed,
    mobileMenuOpen, setMobileMenuOpen
  } = useApp();
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSelectWorkspace = (ws: any) => {
    setCurrentWorkspace(ws);
    setWorkspaceMenuOpen(false);
  };

  const content = (
    <div className="flex flex-col h-full bg-[var(--bg-surface-subtle)] border-r border-[var(--border-subtle)] select-none">
      {/* Brand Header */}
      <div className="h-14 shrink-0 px-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
        <div
          onClick={() => { navigate('/'); setMobileMenuOpen(false); }}
          className="flex items-center gap-2.5 cursor-pointer min-w-0"
        >
          <div className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-[var(--accent-foreground)] text-sm bg-[var(--accent)] shrink-0 shadow-xs">
            N
          </div>
          {!sidebarCollapsed && (
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="font-editorial font-medium text-lg text-[var(--text-primary)]">
                NEXA
              </span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Analytics
              </span>
            </div>
          )}
        </div>

        {/* Desktop collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden lg:flex p-1.5 rounded-md hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label="Toggle sidebar width"
        >
          {sidebarCollapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
        </button>

        {/* Mobile close button */}
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-md hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X size={18} />
        </button>
      </div>

      {/* Workspace Switcher */}
      <div className="px-3 pt-3 pb-2 relative">
        <button
          onClick={() => setWorkspaceMenuOpen(!workspaceMenuOpen)}
          className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left border transition ${
            workspaceMenuOpen
              ? 'border-[var(--accent)] bg-[var(--bg-surface-elevated)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)]'
          }`}
        >
          <div className="w-6 h-6 rounded-md flex items-center justify-center font-bold text-[10px] text-[var(--accent-foreground)] bg-[var(--accent)] shrink-0">
            {currentWorkspace?.name ? currentWorkspace.name.charAt(0) : 'W'}
          </div>

          {!sidebarCollapsed && (
            <div className="flex-1 min-w-0 pr-1">
              <div className="text-sm font-semibold text-[var(--text-primary)] truncate leading-tight">
                {currentWorkspace?.name || 'Select Workspace'}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] truncate">
                {currentWorkspace?.industry || 'Organization'}
              </div>
            </div>
          )}

          {!sidebarCollapsed && <ChevronDown size={13} className="text-[var(--text-muted)] shrink-0" />}
        </button>

        {/* Workspace Dropdown */}
        {workspaceMenuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setWorkspaceMenuOpen(false)} />
            <div className="absolute left-3 right-3 top-full mt-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] p-1.5 shadow-2xl z-50 text-sm">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider flex items-center justify-between">
                <span>Switch Workspace</span>
                <span className="text-[11px] text-[var(--accent)] font-semibold">
                  {workspaces.length}
                </span>
              </div>
              <div className="max-h-60 overflow-y-auto space-y-0.5">
                {workspaces.map(ws => (
                  <button
                    key={ws.id}
                    onClick={() => handleSelectWorkspace(ws)}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between transition ${
                      ws.id === currentWorkspace?.id
                        ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                        : 'hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-semibold text-sm truncate">{ws.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate">{ws.industry}</div>
                    </div>
                    {ws.id === currentWorkspace?.id && <Check size={14} className="text-[var(--accent)] shrink-0" />}
                  </button>
                ))}
              </div>
              <div className="pt-1.5 mt-1 border-t border-[var(--border-subtle)]">
                <button
                  onClick={() => {
                    setWorkspaceMenuOpen(false);
                    navigate('/workspaces');
                  }}
                  className="w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-subtle)] transition flex items-center justify-between"
                >
                  <span>Manage Workspaces</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Navigation Groups List — clean, minimal, well-spaced */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {!sidebarCollapsed && (
              <div className="px-2 mb-2 text-[11px] font-semibold text-[var(--text-disabled)] uppercase tracking-widest">
                {group.title}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  data-tour={item.tourId}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-[13px] transition-all duration-150 ${
                      isActive
                        ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                    } ${sidebarCollapsed ? 'justify-center px-0' : ''}`
                  }
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <item.icon size={16} className="shrink-0" strokeWidth={1.75} />
                  {!sidebarCollapsed && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-[var(--border-subtle)] shrink-0">
        {!sidebarCollapsed ? (
          <div className="flex items-center justify-between text-[11px] text-[var(--text-disabled)] px-1">
            <span>NEXA v2.4</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-success)]" />
              <span>Online</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="w-2 h-2 rounded-full bg-[var(--status-success)]" title="Online" />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 h-full transition-[width] duration-200 z-20 ${
          sidebarCollapsed ? 'w-14' : 'w-[220px]'
        }`}
      >
        {content}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[220px] h-full z-10 shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
