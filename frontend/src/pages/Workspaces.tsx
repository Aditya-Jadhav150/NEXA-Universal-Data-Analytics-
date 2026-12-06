import React, { useState } from 'react';
import { useApp, Workspace } from '../context/AppContext';
import { workspaceApi } from '../lib/api';
import {
  Plus, Trash2, Building2, ChevronRight, Check,
  Layers, Sparkles, Filter, RefreshCw, X, Shield, Globe,
  CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

const INDUSTRY_PROFILES = [
  { id: 'tech_company', name: 'Technology & Software', demoId: 'demo-tech_company', company: 'NovaTech Solutions', represents: 'Website traffic, API telemetry, cloud nodes, subscriptions, and MRR', canExplore: 'Session volumes, bounce rates, latency percentiles, ARR cohorts, and churn', records: '45,000 records · 6 tables' },
  { id: 'enterprise_software', name: 'Enterprise Software', demoId: 'demo-enterprise_software', company: 'Nexus Enterprise', represents: 'B2B subscription licenses, usage telemetry, and support tickets', canExplore: 'License seat utilization, SLA breaches, renewal pipelines, and feature adoption', records: '37,000 records · 7 tables' },
  { id: 'ecommerce', name: 'Retail & E-commerce', demoId: 'demo-ecommerce', company: 'SwiftCart Global', represents: 'Orders, line items, customers, products, reviews, and returns', canExplore: 'Category revenue, shipping delays, discount margins, and repurchase cycles', records: '40,150 records · 9 tables' },
  { id: 'hospital', name: 'Healthcare', demoId: 'demo-hospital', company: 'MedCare Central Hospital', represents: 'Patient clinical admissions, ER triage, lab tests, and bed resources', canExplore: 'Length of stay, ICU bed occupancy, emergency wait times, and readmission risk', records: '34,008 records · 8 tables' },
  { id: 'banking', name: 'Banking & Finance', demoId: 'demo-banking', company: 'Atlas Financial Group', represents: 'Ledger transactions, loan applications, and customer portfolios', canExplore: 'Risk scores, flagged fraud attempts, loan delinquency, and credit limits', records: '36,000 records · 5 tables' },
  { id: 'manufacturing', name: 'Manufacturing & IoT', demoId: 'demo-manufacturing', company: 'Precision Manufacturing', represents: 'Factory machine telemetry, sensor streams, defect logs, and shifts', canExplore: 'Thermal thresholds, vibration spikes, scrap rates, and MTBF downtime', records: '37,500 records · 8 tables' },
  { id: 'university', name: 'Education & Academia', demoId: 'demo-university', company: 'Global Institute of Tech', represents: 'Student demographics, course enrollments, attendance, and exam grades', canExplore: 'Attendance trends, GPA distributions, course completion, and student retention', records: '32,758 records · 8 tables' },
  { id: 'logistics', name: 'Logistics & Transportation', demoId: 'demo-logistics', company: 'RapidMove Freight', represents: 'Freight shipments, tracking events, fleet vehicles, and fuel logs', canExplore: 'Transit delays, on-time delivery rates, driver safety, and route efficiency', records: '30,850 records · 8 tables' },
];

export default function Workspaces() {
  const { workspaces, currentWorkspace, setCurrentWorkspace, refreshWorkspaces } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'demo' | 'custom'>('all');
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [industry, setIndustry] = useState('Technology & Software');
  const [dept, setDept] = useState('');
  const [objectives, setObjectives] = useState<string[]>(['Analytics', 'Reporting']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    try {
      const created = await workspaceApi.create({
        name,
        organization: org || name,
        industry,
        department: dept || 'Analytics',
        objectives,
        theme: 'dark'
      });
      await refreshWorkspaces();
      setShowCreate(false);
      setName('');
      setOrg('');
      setDept('');
      if (created?.id) {
        navigate('/');
      }
    } catch (err) {
      console.error('Failed to create workspace:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this workspace and all associated datasets?')) return;
    await workspaceApi.delete(id);
    await refreshWorkspaces();
  };

  const handleSelectWorkspace = (ws: Workspace) => {
    setCurrentWorkspace(ws);
    navigate('/');
  };

  const demos = workspaces.filter(w => w.config?.demo);
  const customWorkspaces = workspaces.filter(w => !w.config?.demo);

  const displayedWorkspaces = filterType === 'demo' ? demos : filterType === 'custom' ? customWorkspaces : workspaces;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Workspace Directory
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Switch between pre-configured industry profiles or configure custom enterprise domains.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Pills */}
          <div className="flex items-center p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                filterType === 'all'
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All ({workspaces.length})
            </button>
            <button
              onClick={() => setFilterType('demo')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                filterType === 'demo'
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Demos ({demos.length})
            </button>
            <button
              onClick={() => setFilterType('custom')}
              className={`px-3 py-1 rounded-md font-medium transition ${
                filterType === 'custom'
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Custom ({customWorkspaces.length})
            </button>
          </div>

          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
          >
            <Plus size={14} /> Create Workspace
          </button>
        </div>
      </div>

      {/* Workspaces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {displayedWorkspaces.map(ws => {
          const isCurrent = ws.id === currentWorkspace?.id;
          const profile = INDUSTRY_PROFILES.find(p => ws.id.includes(p.id));
          const isDemo = ws.config?.demo;

          return (
            <div
              key={ws.id}
              onClick={() => handleSelectWorkspace(ws)}
              className={`p-5 rounded-xl border transition-all duration-150 flex flex-col justify-between cursor-pointer group ${
                isCurrent
                  ? 'border-[var(--accent)] bg-[var(--bg-surface-elevated)] ring-1 ring-[var(--accent)]/30'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] hover:bg-[var(--bg-surface-subtle)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Badge variant={isDemo ? 'accent' : 'success'} size="sm">
                    {ws.industry}
                  </Badge>

                  {isCurrent ? (
                    <span className="flex items-center gap-1 text-xs font-mono font-semibold text-[var(--status-success)]">
                      <CheckCircle2 size={12} /> Active
                    </span>
                  ) : !isDemo ? (
                    <button
                      onClick={e => handleDelete(ws.id, e)}
                      className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-bg)] transition opacity-0 group-hover:opacity-100"
                      title="Delete Workspace"
                    >
                      <Trash2 size={13} />
                    </button>
                  ) : null}
                </div>

                <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                  {ws.name}
                </h3>
                <div className="text-xs font-mono text-[var(--text-muted)] mt-0.5 truncate">
                  {ws.organization || 'Organization'}
                </div>

                {profile ? (
                  <div className="mt-2.5 space-y-1.5 text-xs">
                    <div>
                      <span className="text-[var(--text-muted)] font-medium">Represents: </span>
                      <span className="text-[var(--text-secondary)]">{profile.represents}</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] font-medium">Explore: </span>
                      <span className="text-[var(--text-secondary)]">{profile.canExplore}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
                    Custom workspace for proprietary schemas, custom models, and uploaded files.
                  </p>
                )}
              </div>

              <div className="pt-3 mt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-xs font-mono text-[var(--text-muted)]">
                  {profile?.records || (isDemo ? 'Verified Seed' : 'Custom Schema')}
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-[var(--accent)] group-hover:translate-x-0.5 transition-transform">
                  {isCurrent ? 'Current' : 'Select'}
                  <ChevronRight size={13} />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {displayedWorkspaces.length === 0 && (
        <EmptyState
          title="No Custom Workspaces"
          description="You have not created any custom workspaces yet. Click the button below to define an organizational profile."
          actionText="Create Custom Workspace"
          onAction={() => setShowCreate(true)}
          icon={<Building2 size={24} />}
        />
      )}

      {/* Creation Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  Create Enterprise Workspace
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Configure organization domain and schema defaults
                </p>
              </div>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Workspace / Team Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g., Global Analytics HQ"
                  className="w-full h-9 px-3 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Organization / Company
                </label>
                <input
                  type="text"
                  value={org}
                  onChange={e => setOrg(e.target.value)}
                  placeholder="e.g., Acme Corporation"
                  className="w-full h-9 px-3 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Industry Domain
                  </label>
                  <select
                    value={industry}
                    onChange={e => setIndustry(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                  >
                    {INDUSTRY_PROFILES.map(ind => (
                      <option key={ind.id} value={ind.name}>{ind.name}</option>
                    ))}
                    <option value="Agriculture & AgTech">Agriculture & AgTech</option>
                    <option value="Government & Public Services">Government & Public Services</option>
                    <option value="Marketing & Media">Marketing & Media</option>
                    <option value="Energy & Utilities">Energy & Utilities</option>
                    <option value="Custom Organization">Custom Organization</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={dept}
                    onChange={e => setDept(e.target.value)}
                    placeholder="e.g., Business Intelligence"
                    className="w-full h-9 px-3 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-lg font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !name.trim()}
                  className="px-4 py-2 rounded-lg font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition disabled:opacity-50 shadow-xs"
                >
                  {isSubmitting ? 'Creating...' : 'Initialize Workspace'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
