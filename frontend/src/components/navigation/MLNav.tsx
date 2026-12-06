import React from 'react';
import { NavLink } from 'react-router-dom';
import { TrendingUp, ShieldAlert, Users, Target, MessageSquare } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function MLNav() {
  const { currentDataset, datasets, setCurrentDataset } = useApp();

  const links = [
    { path: '/ml', label: 'Time-Series Forecast', icon: TrendingUp, desc: 'Holt-Winters projection' },
    { path: '/ml/anomalies', label: 'Anomaly Detection', icon: ShieldAlert, desc: 'Isolation forest' },
    { path: '/ml/clustering', label: 'Entity Segmentation', icon: Users, desc: 'K-means clusters' },
    { path: '/ml/predictive', label: 'Predictive Modeling', icon: Target, desc: 'Random forest models' },
    { path: '/copilot', label: 'AI Copilot Studio', icon: MessageSquare, desc: 'Natural language QA' },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto py-0.5 scrollbar-none">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/ml'}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                isActive
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold border border-[var(--accent-border)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
              }`
            }
          >
            <link.icon size={14} className="shrink-0" />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </div>

      {/* Dataset Selector */}
      {datasets.length > 0 && (
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-[var(--text-muted)] hidden md:inline">
            Dataset:
          </span>
          <select
            value={currentDataset?.id || ''}
            onChange={(e) => {
              const found = datasets.find((d) => d.id === e.target.value);
              if (found) setCurrentDataset(found);
            }}
            className="h-8 px-2.5 rounded-lg text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none cursor-pointer focus:border-[var(--accent)] transition"
          >
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.row_count?.toLocaleString()} rows)
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
