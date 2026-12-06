import React from 'react';
import { NavLink } from 'react-router-dom';
import { Table, ShieldCheck, Activity, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function DatasetNav() {
  const { currentDataset, datasets, setCurrentDataset } = useApp();

  const links = [
    { path: '/datasets', label: 'Record Explorer', icon: Table, desc: 'Interactive data grid' },
    { path: '/datasets/quality', label: 'Data Quality & Health', icon: ShieldCheck, desc: 'Quality audit & profiling' },
    { path: '/datasets/correlations', label: 'Correlation Matrix', icon: Activity, desc: 'Pearson relationships' },
    { path: '/data-sources', label: 'Ingest Data', icon: Upload, desc: 'Files & connectors' },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto py-0.5 scrollbar-none">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/datasets'}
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
