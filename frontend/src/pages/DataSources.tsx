import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { datasetApi } from '../lib/api';
import {
  Upload, Database, Globe, Radio, Check, AlertCircle, X,
  FileSpreadsheet, FileText, RefreshCw, Eye, ArrowRight,
  Sliders, Link2, Server, Table, ShieldAlert, Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

export default function DataSources() {
  const { currentWorkspace, datasets, refreshDatasets, setCurrentDataset } = useApp();
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Simulated Database Connector Modal State
  const [activeConnector, setActiveConnector] = useState<string | null>(null);
  const [connHost, setConnHost] = useState('db.us-east-1.internal.cloud');
  const [connPort, setConnPort] = useState('5432');
  const [connDatabase, setConnDatabase] = useState('analytics_prod');
  const [connTable, setConnTable] = useState('customer_transactions');
  const [connStatus, setConnStatus] = useState<string | null>(null);

  // REST API Connector State
  const [apiUrl, setApiUrl] = useState('https://api.internal.company.com/v1/metrics');
  const [apiMethod, setApiMethod] = useState('GET');
  const [apiStatus, setApiStatus] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    if (!currentWorkspace) {
      setError('Please select or create a workspace first.');
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx', 'xls', 'json'].includes(ext || '')) {
      setError('Supported formats: CSV, XLSX, XLS, and JSON.');
      return;
    }

    setUploading(true);
    setError('');
    setUploadResult(null);

    try {
      const result = await datasetApi.upload(currentWorkspace.id, file);
      setUploadResult(result);
      await refreshDatasets();
      if (result?.id) {
        setCurrentDataset({
          id: result.id,
          name: result.name,
          row_count: result.row_count,
          col_count: result.col_count,
          quality_score: result.quality_score,
          profile: result.profile
        });
      }
    } catch (e: any) {
      setError(e.response?.data?.detail || e.message || 'Data ingestion failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const handleTestDatabaseConnection = () => {
    setConnStatus('testing');
    setTimeout(() => {
      setConnStatus('success');
    }, 1200);
  };

  const handleTestApiConnection = () => {
    setApiStatus('testing');
    setTimeout(() => {
      setApiStatus('success');
    }, 1000);
  };

  const databaseConnectors = [
    { id: 'postgres', name: 'PostgreSQL', port: '5432', icon: Database, badge: 'Simulated Engine', desc: 'Query relational tables and view schemas via connection pool.' },
    { id: 'mysql', name: 'MySQL', port: '3306', icon: Database, badge: 'Simulated Engine', desc: 'Connect to standard or Aurora-compatible MySQL database clusters.' },
    { id: 'sqlite', name: 'SQLite DB', port: 'N/A', icon: Table, badge: 'Simulated Engine', desc: 'Mount local or embedded SQLite transactional databases.' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Data Ingestion Engine
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Universal ingestion pipeline supporting multi-format files, SQL databases, REST APIs, and telemetry streams.
          </p>
        </div>
      </div>

      {!currentWorkspace && (
        <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-500 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            <span>Select or create a workspace before uploading or importing datasets.</span>
          </div>
          <button
            onClick={() => navigate('/workspaces')}
            className="px-3.5 py-1.5 rounded-lg font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
          >
            Go to Workspaces
          </button>
        </div>
      )}

      {/* Primary Section: File Drag & Drop */}
      <Card
        title="Universal File Ingestion (CSV, XLSX, XLS, JSON)"
        subtitle="Automatic parsing, schema profiling, null evaluation, and data quality scoring on upload"
        badge={<Badge variant="neutral">Max 100MB</Badge>}
      >
        <div className="space-y-4">
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`p-10 rounded-xl text-center cursor-pointer transition-all duration-200 border-2 border-dashed ${
              dragOver
                ? 'border-[var(--accent)] bg-[var(--accent-subtle)]'
                : 'border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] hover:border-[var(--border-strong)]'
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.xlsx,.xls,.json"
              className="hidden"
              onChange={e => { if (e.target.files?.[0]) handleUpload(e.target.files[0]); }}
            />

            {uploading ? (
              <div className="py-4 space-y-3">
                <div className="w-10 h-10 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Ingesting, profiling, and computing statistics...
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Discovering schema, evaluating missing values, auditing distributions
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto text-[var(--accent)] bg-[var(--accent-subtle)] border border-[var(--accent-border)]">
                  <Upload size={22} />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                    Click to browse or drag & drop dataset file
                  </span>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-md mx-auto">
                    Accepts comma/tab/semicolon delimited CSV, Excel multi-sheet workbooks (.xlsx, .xls), and structured JSON arrays.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Upload Success Card */}
          {uploadResult && (
            <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                  <CheckCircle2 size={16} />
                  <span>Dataset Ingested & Profiled Successfully</span>
                </div>
                <button
                  onClick={() => setUploadResult(null)}
                  className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-1">
                <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  <span className="text-xs uppercase font-semibold text-[var(--text-muted)]">Dataset Name</span>
                  <div className="font-bold text-[var(--text-primary)] truncate mt-0.5">{uploadResult.name}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  <span className="text-xs uppercase font-semibold text-[var(--text-muted)]">Rows Ingested</span>
                  <div className="font-bold text-[var(--text-primary)] font-mono mt-0.5">{uploadResult.row_count?.toLocaleString()}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  <span className="text-xs uppercase font-semibold text-[var(--text-muted)]">Columns Identified</span>
                  <div className="font-bold text-[var(--text-primary)] font-mono mt-0.5">{uploadResult.col_count} columns</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  <span className="text-xs uppercase font-semibold text-[var(--text-muted)]">Quality Score</span>
                  <div className="font-bold text-[var(--status-success)] font-mono mt-0.5">{uploadResult.quality_score} / 100</div>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => navigate('/datasets')}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
                >
                  Inspect Data Profile & Schema
                </button>
                <button
                  onClick={() => navigate('/analytics')}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] transition"
                >
                  Run Analytics Engine
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-500 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
              <button onClick={() => setError('')} className="p-1"><X size={14} /></button>
            </div>
          )}
        </div>
      </Card>

      {/* Database Connectors (Simulated with honest labeling) */}
      <div>
        <div className="mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Database Connectors (Relational & Analytical)
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Structured database integration drivers. (Simulated connectivity for prototype).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {databaseConnectors.map(c => (
            <div
              key={c.id}
              className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--bg-surface-subtle)] text-[var(--accent)] border border-[var(--border-subtle)]">
                    <c.icon size={16} />
                  </div>
                  <Badge variant="warning">{c.badge}</Badge>
                </div>

                <h3 className="text-xs font-bold text-[var(--text-primary)]">{c.name}</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  {c.desc}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[var(--border-subtle)]">
                <button
                  onClick={() => setActiveConnector(c.id)}
                  className="w-full py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition"
                >
                  Configure Connection
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* REST API & Live Stream Connectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* REST API */}
        <Card
          title="REST API Integration"
          subtitle="Extract JSON payloads from remote endpoints"
          badge={<Badge variant="warning">Simulated</Badge>}
        >
          <div className="space-y-3 text-xs pt-1">
            <div className="flex gap-2">
              <select
                value={apiMethod}
                onChange={e => setApiMethod(e.target.value)}
                className="w-24 h-9 px-2 rounded-lg font-semibold bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
              >
                <option>GET</option>
                <option>POST</option>
              </select>
              <input
                type="text"
                value={apiUrl}
                onChange={e => setApiUrl(e.target.value)}
                placeholder="https://api.domain.com/v1/data"
                className="flex-1 h-9 px-3 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-mono text-[var(--text-muted)]">
                Headers: Bearer ••••••••
              </span>
              <button
                onClick={handleTestApiConnection}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
              >
                {apiStatus === 'testing' ? 'Pinging Endpoint...' : apiStatus === 'success' ? '✓ Schema Validated' : 'Test Endpoint'}
              </button>
            </div>
          </div>
        </Card>

        {/* Real-Time Stream Connector Launch */}
        <Card
          title="Real-Time Streaming Engine"
          subtitle="Continuous high-frequency telemetry feeds"
          badge={<Badge variant="success">Active Feed</Badge>}
        >
          <div className="space-y-4 pt-1 flex flex-col justify-between h-[calc(100%-20px)]">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Real-time telemetry generation for manufacturing equipment, e-commerce orders, environmental IoT sensors, financial risk, and website traffic with configurable threshold alerts.
            </p>
            <button
              onClick={() => navigate('/realtime')}
              className="w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
            >
              <Radio size={14} /> Open Live Stream Monitor <ArrowRight size={13} />
            </button>
          </div>
        </Card>
      </div>

      {/* Database Config Modal */}
      {activeConnector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase">
                  Configure {activeConnector.toUpperCase()} Connection
                </h3>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 inline-block mt-1">
                  Simulated Connector
                </span>
              </div>
              <button
                onClick={() => { setActiveConnector(null); setConnStatus(null); }}
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">Host</label>
                <input
                  type="text"
                  value={connHost}
                  onChange={e => setConnHost(e.target.value)}
                  className="w-full h-8 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">Port</label>
                  <input
                    type="text"
                    value={connPort}
                    onChange={e => setConnPort(e.target.value)}
                    className="w-full h-8 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">Database Name</label>
                  <input
                    type="text"
                    value={connDatabase}
                    onChange={e => setConnDatabase(e.target.value)}
                    className="w-full h-8 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">Table to Extract</label>
                <input
                  type="text"
                  value={connTable}
                  onChange={e => setConnTable(e.target.value)}
                  className="w-full h-8 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                />
              </div>

              {connStatus === 'success' && (
                <div className="p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 flex items-center gap-2 text-xs">
                  <Check size={14} /> Connection handshake verified! Schema discovered: 14 columns, 50,000 estimated rows.
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
              <button
                onClick={() => { setActiveConnector(null); setConnStatus(null); }}
                className="px-4 py-2 rounded-lg font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] transition"
              >
                Close
              </button>
              <button
                onClick={handleTestDatabaseConnection}
                className="px-4 py-2 rounded-lg font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition shadow-xs"
              >
                {connStatus === 'testing' ? 'Connecting...' : 'Test Connection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
