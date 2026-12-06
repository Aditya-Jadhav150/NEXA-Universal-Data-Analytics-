import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { datasetApi, reportApi, insightApi } from '../lib/api';
import {
  FileText, Download, FileSpreadsheet, FileJson, CheckCircle2,
  Printer, Calendar, ShieldCheck, Database, Layers, ArrowRight
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

export default function Reports() {
  const { currentWorkspace, currentDataset, datasets, setCurrentDataset } = useApp();
  const [profile, setProfile] = useState<any>(null);
  const [insights, setInsights] = useState<any[]>([]);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    if (!currentDataset?.id) return;
    datasetApi.profile(currentDataset.id).then(setProfile).catch(() => {});
    if (currentWorkspace?.id) {
      insightApi.list(currentWorkspace.id, currentDataset.id).then(setInsights).catch(() => {});
    }
  }, [currentDataset?.id, currentWorkspace?.id]);

  const handleDownloadPdf = async () => {
    if (!currentWorkspace?.id || !currentDataset?.id) return;
    setGeneratingPdf(true);
    try {
      const response = await reportApi.generate(currentWorkspace.id, currentDataset.id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NEXA_Executive_Report_${currentDataset.name}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PDF generation error:', err);
      window.open(`/api/reports/generate?workspace_id=${currentWorkspace.id}&dataset_id=${currentDataset.id}`, '_blank');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleExport = (format: string) => {
    if (!currentDataset?.id) return;
    window.open(`/api/datasets/${currentDataset.id}/export/${format}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Executive Reports
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Export executive briefs, data summaries, and raw records in PDF, CSV, and JSON.
          </p>
        </div>

        {/* Dataset selector */}
        {datasets.length > 0 && (
          <select
            value={currentDataset?.id || ''}
            onChange={e => {
              const found = datasets.find(d => d.id === e.target.value);
              if (found) setCurrentDataset(found);
            }}
            className="h-9 px-3 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer"
          >
            {datasets.map(d => (
              <option key={d.id} value={d.id}>{d.name} ({d.row_count?.toLocaleString()} rows)</option>
            ))}
          </select>
        )}
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-indigo-500/10 text-[var(--accent)] border border-indigo-500/20">
              <FileText size={18} />
            </div>
            <h3 className="text-xs font-bold text-[var(--text-primary)]">Executive PDF Dossier</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              Rendered server-side with ReportLab: workspace KPIs, statistical table & strategic insights.
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-[var(--border-subtle)]">
            <button
              onClick={handleDownloadPdf}
              disabled={generatingPdf}
              className="w-full py-2 rounded-lg text-xs font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition disabled:opacity-50 shadow-xs cursor-pointer"
            >
              {generatingPdf ? 'Rendering PDF...' : 'Download PDF Dossier'}
            </button>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <Download size={18} />
            </div>
            <h3 className="text-xs font-bold text-[var(--text-primary)]">Raw CSV Dataset</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              Export complete structured records with comma delimiters and UTF-8 encoding.
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-[var(--border-subtle)]">
            <button
              onClick={() => handleExport('csv')}
              className="w-full py-2 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition cursor-pointer"
            >
              Export CSV File
            </button>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-sky-500/10 text-sky-500 border border-sky-500/20">
              <FileSpreadsheet size={18} />
            </div>
            <h3 className="text-xs font-bold text-[var(--text-primary)]">Excel Workbook (.xlsx)</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              Formatted OpenXML spreadsheet ready for Microsoft Excel or Google Sheets.
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-[var(--border-subtle)]">
            <button
              onClick={() => handleExport('xlsx')}
              className="w-full py-2 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition cursor-pointer"
            >
              Export Excel File
            </button>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <FileJson size={18} />
            </div>
            <h3 className="text-xs font-bold text-[var(--text-primary)]">REST JSON Stream</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              Standard JSON object array for automated data lake or microservice ingestion.
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-[var(--border-subtle)]">
            <button
              onClick={() => handleExport('json')}
              className="w-full py-2 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] transition cursor-pointer"
            >
              Open JSON Stream
            </button>
          </div>
        </div>
      </div>

      {/* Live Dossier Preview */}
      <Card
        title="Live Executive Dossier Preview"
        subtitle="Formatted analytical overview generated from live calculations"
        badge={<Badge variant="accent">Executive Summary</Badge>}
      >
        <div className="space-y-6 pt-2">
          {/* Header block */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[var(--border-subtle)] gap-2">
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                NEXA Analytics Executive Briefing
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                {currentWorkspace?.name || 'Workspace Report'} &middot; {currentWorkspace?.industry}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Organization: {currentWorkspace?.organization || 'Enterprise'} &middot; Generated {new Date().toLocaleDateString()}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs font-mono uppercase font-semibold text-[var(--text-muted)] block">Dataset Target</span>
              <span className="text-xs font-bold text-[var(--accent)]">{currentDataset?.name || 'Dataset'}</span>
              <span className="text-xs text-[var(--text-muted)] block">{currentDataset?.row_count?.toLocaleString()} records</span>
            </div>
          </div>

          {/* Data Quality and Health Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
              <span className="text-xs uppercase font-semibold text-[var(--text-muted)]">Data Quality Score</span>
              <div className="text-xl font-bold font-mono text-[var(--status-success)] mt-1">
                {profile?.quality_score ?? 98} / 100
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
              <span className="text-xs uppercase font-semibold text-[var(--text-muted)]">Total Features</span>
              <div className="text-xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {profile?.col_count ?? currentDataset?.col_count ?? 0} cols
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
              <span className="text-xs uppercase font-semibold text-[var(--text-muted)]">Duplicate Records</span>
              <div className="text-xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {profile?.duplicates ?? 0}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
              <span className="text-xs uppercase font-semibold text-[var(--text-muted)]">Total Missing Cells</span>
              <div className="text-xl font-bold font-mono text-[var(--text-primary)] mt-1">
                {profile?.summary?.total_missing ?? 0}
              </div>
            </div>
          </div>

          {/* Key Strategic Observations in this dataset */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] mb-3">
              Key Strategic Insights & Findings ({insights.length})
            </h3>
            <div className="space-y-2.5">
              {insights.slice(0, 4).map((ins, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] flex items-start gap-3 text-xs"
                >
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    ins.severity === 'critical' ? 'bg-[var(--status-danger)]' : ins.severity === 'warning' ? 'bg-[var(--status-warning)]' : 'bg-[var(--status-info)]'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[var(--text-primary)]">{ins.title}</div>
                    <div className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{ins.explanation}</div>
                    {ins.action && (
                      <div className="text-xs text-[var(--accent)] mt-1 font-semibold">
                        Action: {ins.action}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
