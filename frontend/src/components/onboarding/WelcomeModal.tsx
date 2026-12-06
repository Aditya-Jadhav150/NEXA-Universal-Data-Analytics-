import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Building2, Upload, Compass, ChevronRight, X } from 'lucide-react';

export default function WelcomeModal() {
  const {
    showWelcomeModal, setShowWelcomeModal,
    workspaces, setCurrentWorkspace, startTour
  } = useApp();
  const [selectedOption, setSelectedOption] = useState<'demo' | 'connect' | 'tour'>('demo');
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const navigate = useNavigate();

  if (!showWelcomeModal) return null;

  const handleDismiss = () => {
    if (dontShowAgain) {
      localStorage.setItem('nexa_onboarding_dismissed', 'true');
    }
    setShowWelcomeModal(false);
  };

  const handleConfirm = () => {
    handleDismiss();
    if (selectedOption === 'demo') {
      const demoWs = workspaces.find(w => w.config?.demo) || workspaces[0];
      if (demoWs) setCurrentWorkspace(demoWs);
      navigate('/');
    } else if (selectedOption === 'connect') {
      navigate('/data-sources');
    } else if (selectedOption === 'tour') {
      navigate('/');
      setTimeout(() => {
        startTour(0, 'full');
      }, 250);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-[720px] rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] p-6 sm:p-8 shadow-2xl overflow-hidden flex flex-col">
        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-5 right-5 p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition"
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        {/* Header: One clear headline + one-line subtext */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Welcome to NEXA
          </h2>
          <p className="text-base text-[var(--text-secondary)] mt-1.5">
            Intelligent, customizable, real-time analytics for your organization and datasets.
          </p>
        </div>

        {/* 3 Stacked Option Cards */}
        <div className="space-y-3 mb-6">
          {/* Option 1: Explore Demo Workspace (Recommended) */}
          <div
            onClick={() => setSelectedOption('demo')}
            className={`p-4 rounded-lg border text-left cursor-pointer transition flex items-center justify-between gap-4 ${
              selectedOption === 'demo'
                ? 'border-[var(--accent)] bg-[var(--accent-subtle)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[var(--accent)] text-[var(--accent-foreground)] shrink-0">
                <Building2 size={20} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold text-[var(--text-primary)] truncate">
                    Explore a demo workspace
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[var(--accent)] text-[var(--accent-foreground)] shrink-0">
                    Recommended
                  </span>
                </div>
                <p className="text-base text-[var(--text-secondary)] mt-1 truncate">
                  Pre-configured data, verified benchmarks, and predictive models ready to inspect.
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-[var(--text-muted)] shrink-0" />
          </div>

          {/* Option 2: Connect your data */}
          <div
            onClick={() => setSelectedOption('connect')}
            className={`p-4.5 rounded-lg border text-left cursor-pointer transition flex items-center justify-between gap-4 ${
              selectedOption === 'connect'
                ? 'border-[var(--accent)] bg-[var(--accent-subtle)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] shrink-0">
                <Upload size={20} />
              </div>
              <div className="min-w-0">
                <span className="text-base font-semibold text-[var(--text-primary)] truncate block">
                  Connect your data
                </span>
                <p className="text-base text-[var(--text-secondary)] mt-1 truncate">
                  Import CSV, Excel, JSON files, or connect external SQL databases and APIs.
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-[var(--text-muted)] shrink-0" />
          </div>

          {/* Option 3: Take a 1-minute tour */}
          <div
            onClick={() => setSelectedOption('tour')}
            className={`p-4.5 rounded-lg border text-left cursor-pointer transition flex items-center justify-between gap-4 ${
              selectedOption === 'tour'
                ? 'border-[var(--accent)] bg-[var(--accent-subtle)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] shrink-0">
                <Compass size={20} />
              </div>
              <div className="min-w-0">
                <span className="text-base font-semibold text-[var(--text-primary)] truncate block">
                  Take a 1-minute tour
                </span>
                <p className="text-base text-[var(--text-secondary)] mt-1 truncate">
                  Quick interactive walkthrough of key features, queries, and analytics workflows.
                </p>
              </div>
            </div>
            <ChevronRight size={18} className="text-[var(--text-muted)] shrink-0" />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={e => setDontShowAgain(e.target.checked)}
              className="rounded border-[var(--border-default)] accent-[var(--accent)]"
            />
            <span>Don't show this welcome again</span>
          </label>

          <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
            <button
              onClick={handleDismiss}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
            >
              Skip for now
            </button>
            <button
              onClick={handleConfirm}
              className="px-5 py-2.5 rounded-md text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] shadow-xs transition"
            >
              {selectedOption === 'demo'
                ? 'Explore demo'
                : selectedOption === 'connect'
                ? 'Connect data'
                : 'Start tour'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
