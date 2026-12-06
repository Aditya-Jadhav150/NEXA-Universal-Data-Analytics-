import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { workspaceApi, datasetApi, alertApi } from '../lib/api';

export interface Workspace {
  id: string;
  name: string;
  organization: string;
  industry: string;
  department: string;
  theme: string;
  config: any;
  created_at?: string;
  datasets?: any[];
  dashboards?: any[];
}

export interface TourStepConfig {
  target: string;
  title: string;
  description: string;
  placement?: 'bottom' | 'top' | 'left' | 'right' | 'center';
}

export const FULL_TOUR_STEPS: TourStepConfig[] = [
  {
    target: 'workspace-identity',
    title: 'Workspace Identity & Context',
    description: 'Your workspace is your dedicated analytics domain. Organize data, dashboards, and automated insights by company, industry, or project.',
    placement: 'bottom',
  },
  {
    target: 'sidebar-nav',
    title: 'Grouped Navigation Hierarchy',
    description: 'Explore categorized modules: Workspace, Explore, Data, Intelligence, Operations, and Management. Collapse the sidebar anytime for focused work.',
    placement: 'right',
  },
  {
    target: 'dataset-selector',
    title: 'Multi-Source Dataset Selector',
    description: 'Switch between uploaded datasets or database tables instantly without leaving your active analytical workspace.',
    placement: 'bottom',
  },
  {
    target: 'kpi-grid',
    title: 'Domain-Aware Key Performance Indicators',
    description: 'Monitor your critical business metrics at a glance, calculated with period-over-period delta comparisons and verified units.',
    placement: 'bottom',
  },
  {
    target: 'main-chart',
    title: 'Temporal Trend Trajectory & Analysis',
    description: 'Explore historical timelines, moving averages, and pattern shifts across any selected numerical dimension.',
    placement: 'top',
  },
  {
    target: 'data-quality',
    title: 'Transparent Data Quality Audit',
    description: 'Audit completeness, uniqueness, consistency, and format validity before making high-stakes decisions.',
    placement: 'left',
  },
  {
    target: 'insights-section',
    title: 'Automated Diagnostic Insights',
    description: 'NEXA continuously analyzes your data to detect statistical shifts, category leaders, anomalies, and prescriptive strategic actions.',
    placement: 'top',
  },
  {
    target: 'nav-copilot',
    title: 'Grounded AI Copilot Assistant',
    description: 'Ask questions in plain English. Responses are dynamically computed and backed by deterministic calculations and visualizations.',
    placement: 'right',
  },
  {
    target: 'nav-realtime',
    title: 'Real-Time Telemetry & Guardrail Alerts',
    description: 'Monitor high-frequency live sensor streams, operational latencies, and custom threshold breach notifications.',
    placement: 'right',
  },
  {
    target: 'nav-dashboards',
    title: 'Dynamic Dashboard Canvas',
    description: 'Compose custom multi-chart dashboards with dimension aggregations, reordering, and instant configuration persistence.',
    placement: 'right',
  },
  {
    target: 'tour-completion',
    title: "You're Ready to Explore NEXA",
    description: 'Start exploring active data, switch to another industry profile, or upload your own files whenever you are ready.',
    placement: 'center',
  },
];

export const QUICK_TOUR_STEPS: TourStepConfig[] = [
  FULL_TOUR_STEPS[0], // Workspace Identity
  FULL_TOUR_STEPS[2], // Dataset Selector
  FULL_TOUR_STEPS[3], // KPI Grid
  FULL_TOUR_STEPS[4], // Main Chart
  FULL_TOUR_STEPS[7], // AI Copilot
  FULL_TOUR_STEPS[10], // Completion
];

export const TOUR_STEPS = FULL_TOUR_STEPS;

interface AppState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  currentDataset: any | null;
  datasets: any[];
  theme: string;
  loading: boolean;
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  dateRange: string;
  unreadAlertsCount: number;
  showWelcomeModal: boolean;
  showTour: boolean;
  tourStep: number;
  tourMode: 'quick' | 'full';
  showHelpModal: boolean;
  activeTourSteps: TourStepConfig[];
  setCurrentWorkspace: (ws: Workspace | null) => void;
  setCurrentDataset: (ds: any | null) => void;
  setTheme: (t: string) => void;
  setSidebarCollapsed: (c: boolean) => void;
  setMobileMenuOpen: (o: boolean) => void;
  setDateRange: (r: string) => void;
  setShowWelcomeModal: (s: boolean) => void;
  setShowHelpModal: (s: boolean) => void;
  setTourMode: (mode: 'quick' | 'full') => void;
  startTour: (step?: number, mode?: 'quick' | 'full') => void;
  skipTour: () => void;
  nextTourStep: () => void;
  prevTourStep: () => void;
  finishTour: () => void;
  setTourStep: (step: number) => void;
  refreshWorkspaces: () => Promise<void>;
  refreshDatasets: () => Promise<void>;
  refreshAlertsCount: () => Promise<void>;
}

const AppContext = createContext<AppState>({} as AppState);

export function AppProvider({ children }: { children: ReactNode }) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
  const [currentDataset, setCurrentDataset] = useState<any | null>(null);
  const [datasets, setDatasets] = useState<any[]>([]);
  const [theme, setThemeState] = useState(localStorage.getItem('nexa-theme-v2') || 'light');
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(localStorage.getItem('nexa-sidebar-collapsed') === 'true');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dateRange, setDateRange] = useState('30d');
  const [unreadAlertsCount, setUnreadAlertsCount] = useState(0);

  // Onboarding & Tour State
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourMode, setTourMode] = useState<'quick' | 'full'>('full');
  const [showHelpModal, setShowHelpModal] = useState(false);

  const activeTourSteps = tourMode === 'quick' ? QUICK_TOUR_STEPS : FULL_TOUR_STEPS;

  const setSidebarCollapsed = (val: boolean) => {
    setSidebarCollapsedState(val);
    localStorage.setItem('nexa-sidebar-collapsed', String(val));
  };

  const setTheme = (t: string) => {
    setThemeState(t);
    localStorage.setItem('nexa-theme-v2', t);
    document.documentElement.setAttribute('data-theme', t);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // First time check for Welcome Modal
  useEffect(() => {
    const hasDismissed = localStorage.getItem('nexa_onboarding_dismissed');
    if (!hasDismissed) {
      const timer = setTimeout(() => {
        setShowWelcomeModal(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const startTour = (step = 0, mode?: 'quick' | 'full') => {
    setShowWelcomeModal(false);
    setShowHelpModal(false);
    if (mode) setTourMode(mode);
    setTourStep(step);
    setShowTour(true);
  };

  const skipTour = () => {
    setShowTour(false);
    localStorage.setItem('nexa_tour_completed', 'true');
  };

  const nextTourStep = () => {
    if (tourStep < activeTourSteps.length - 1) {
      setTourStep(prev => prev + 1);
    } else {
      finishTour();
    }
  };

  const prevTourStep = () => {
    if (tourStep > 0) {
      setTourStep(prev => prev - 1);
    }
  };

  const finishTour = () => {
    setShowTour(false);
    localStorage.setItem('nexa_tour_completed', 'true');
  };

  const refreshAlertsCount = async () => {
    if (!currentWorkspace?.id) return;
    try {
      const alerts = await alertApi.list(currentWorkspace.id);
      const unread = alerts.filter((a: any) => !a.is_read).length;
      setUnreadAlertsCount(unread);
    } catch {
      // ignore
    }
  };

  const refreshWorkspaces = async () => {
    try {
      const ws = await workspaceApi.list();
      setWorkspaces(ws);
      if (!currentWorkspace && ws.length > 0) {
        const saved = localStorage.getItem('nexa-workspace');
        const found = saved ? ws.find((w: Workspace) => w.id === saved) : null;
        handleSetWorkspace(found || ws[0]);
      }
    } catch (e) {
      console.error('Failed to load workspaces:', e);
    } finally {
      setLoading(false);
    }
  };

  const refreshDatasets = async () => {
    if (!currentWorkspace) return;
    try {
      const ds = await datasetApi.list(currentWorkspace.id);
      setDatasets(ds);
      if (!currentDataset && ds.length > 0) {
        setCurrentDataset(ds[0]);
      }
    } catch (e) {
      console.error('Failed to load datasets:', e);
    }
  };

  const handleSetWorkspace = async (ws: Workspace | null) => {
    setCurrentWorkspace(ws);
    setCurrentDataset(null);
    setDatasets([]);
    if (ws) {
      localStorage.setItem('nexa-workspace', ws.id);
      try {
        const [ds, alerts] = await Promise.all([
          datasetApi.list(ws.id),
          alertApi.list(ws.id).catch(() => [])
        ]);
        setDatasets(ds);
        if (ds.length > 0) setCurrentDataset(ds[0]);
        setUnreadAlertsCount(alerts.filter((a: any) => !a.is_read).length);
      } catch (e) {
        console.error(e);
      }
    }
  };

  useEffect(() => {
    refreshWorkspaces();
  }, []);

  return (
    <AppContext.Provider value={{
      workspaces, currentWorkspace, currentDataset, datasets, theme, loading,
      sidebarCollapsed, mobileMenuOpen, dateRange, unreadAlertsCount,
      showWelcomeModal, showTour, tourStep, tourMode, showHelpModal, activeTourSteps,
      setCurrentWorkspace: handleSetWorkspace, setCurrentDataset, setTheme,
      setSidebarCollapsed, setMobileMenuOpen, setDateRange,
      setShowWelcomeModal, setShowHelpModal, setTourMode, startTour, skipTour,
      nextTourStep, prevTourStep, finishTour, setTourStep,
      refreshWorkspaces, refreshDatasets, refreshAlertsCount
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
