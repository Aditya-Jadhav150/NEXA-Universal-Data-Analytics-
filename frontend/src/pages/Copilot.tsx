import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { copilotApi } from '../lib/api';
import {
  Send, Bot, User, Sparkles, BarChart3, TrendingUp,
  Cpu, CornerDownLeft, RefreshCw, Zap, ShieldCheck
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import Badge from '../components/ui/Badge';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  data?: any;
  vizType?: string;
  source?: string;
  timestamp: string;
}

const SUGGESTED_QUERIES = [
  'What are the key insights and trends in this dataset?',
  'What is the top performing category?',
  'Forecast the next 30 days of performance',
  'Find anomalous or unusual outlier records',
  'Compare current period vs previous period',
  'Show me descriptive summary statistics',
  'Are there any strong correlations?',
];

const formatCompactNumber = (v: any) => {
  const num = Number(v);
  if (isNaN(num)) return String(v ?? '');
  if (Math.abs(num) >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
  if (Math.abs(num) >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (Math.abs(num) >= 1e3) return `${(num / 1e3).toFixed(0)}k`;
  return String(num);
};

export default function Copilot() {
  const { currentDataset, datasets, setCurrentDataset, currentWorkspace } = useApp();
  const location = useLocation();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello! I am the **NEXA Analytics Copilot**. I am connected directly to your active dataset (**${currentDataset?.name || 'Dataset'}**). Every response I provide is computed in real-time from verified analytical calculations.\n\nAsk any question or click a suggested prompt below to begin.`,
      source: 'local_analytics',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initializedFromNav = useRef(false);

  useEffect(() => {
    const queryFromNav = (location.state as any)?.query;
    if (queryFromNav && !initializedFromNav.current) {
      initializedFromNav.current = true;
      handleSend(queryFromNav);
    }
  }, [location.state]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || !currentDataset?.id) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInput('');
    setLoading(true);

    try {
      const resp = await copilotApi.ask({
        question: textToSend,
        dataset_id: currentDataset.id
      });

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: resp.answer || 'Analysis complete.',
        data: resp.data,
        vizType: resp.viz_type,
        source: resp.source || 'local_analytics',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: `Error analyzing query: ${err.message || 'Dataset calculation failed'}.`,
          source: 'local_analytics',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderViz = (msg: Message) => {
    if (!msg.data || !msg.vizType) return null;

    if (msg.vizType === 'bar' && Array.isArray(msg.data)) {
      return (
        <div className="h-56 w-full mt-3 p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={msg.data.slice(0, 10)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
              <YAxis tickFormatter={formatCompactNumber} width={45} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-surface-elevated)',
                  borderColor: 'var(--border-default)',
                  borderRadius: '0.5rem',
                  fontSize: '11px'
                }}
              />
              <Bar dataKey="value" fill="var(--chart-indigo)" radius={[4, 4, 0, 0]} name="Calculated Value" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (msg.vizType === 'line' && Array.isArray(msg.data)) {
      return (
        <div className="h-56 w-full mt-3 p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={msg.data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
              <YAxis tickFormatter={formatCompactNumber} width={45} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-surface-elevated)',
                  borderColor: 'var(--border-default)',
                  borderRadius: '0.5rem',
                  fontSize: '11px'
                }}
              />
              <Line type="monotone" dataKey="value" stroke="var(--chart-emerald)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (msg.vizType === 'forecast' && msg.data?.forecast) {
      const combined = [
        ...msg.data.historical.slice(-15).map((d: any) => ({ ...d, type: 'Historical' })),
        ...msg.data.forecast.map((d: any) => ({ ...d, type: 'Forecast' }))
      ];
      return (
        <div className="h-60 w-full mt-3 p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
          <div className="text-xs font-bold uppercase tracking-wider mb-2 text-[var(--accent)] font-mono">
            ML Trend Forecast ({msg.data.periods} Horizon Periods)
          </div>
          <ResponsiveContainer width="100%" height="85%">
            <AreaChart data={combined} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
              <YAxis tickFormatter={formatCompactNumber} width={45} tick={{ fontSize: 9, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-surface-elevated)',
                  borderColor: 'var(--border-default)',
                  borderRadius: '0.5rem',
                  fontSize: '10px'
                }}
              />
              <Area type="monotone" dataKey="value" stroke="var(--chart-indigo)" fill="rgba(99, 102, 241, 0.15)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (msg.vizType === 'anomaly' && msg.data?.anomaly_records?.length > 0) {
      return (
        <div className="mt-3 p-3 rounded-xl overflow-x-auto max-h-48 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
          <div className="text-xs font-bold uppercase tracking-wider mb-2 text-[var(--status-danger)] font-mono">
            Detected Outlier Records ({msg.data.anomalies_found} total)
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                {Object.keys(msg.data.anomaly_records[0]).slice(0, 5).map(k => (
                  <th key={k} className="py-1 px-2 font-semibold">{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {msg.data.anomaly_records.slice(0, 4).map((r: any, idx: number) => (
                <tr key={idx} className="border-t border-[var(--border-subtle)]">
                  {Object.values(r).slice(0, 5).map((v: any, vi: number) => (
                    <td key={vi} className="py-1 px-2 font-mono text-[var(--text-primary)]">
                      {String(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)] space-y-4">
      {/* Header bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[var(--accent-foreground)] text-xs bg-[var(--accent)] shadow-xs">
              <Bot size={15} />
            </div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-[var(--text-primary)]">
              AI Analytics Copilot
            </h1>
            <Badge variant="accent">Grounded Data</Badge>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Deterministic mathematical answering engine &middot; Connected directly to active schema
          </p>
        </div>

        {/* Dataset selector */}
        {datasets.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Dataset:</span>
            <select
              value={currentDataset?.id || ''}
              onChange={e => {
                const found = datasets.find(d => d.id === e.target.value);
                if (found) setCurrentDataset(found);
              }}
              className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none cursor-pointer"
            >
              {datasets.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex gap-3 text-xs leading-relaxed ${
              msg.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.sender === 'assistant' && (
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--accent-foreground)] shrink-0 mt-0.5 bg-[var(--accent)] shadow-xs">
                <Bot size={14} />
              </div>
            )}

            <div
              className={`p-4 rounded-xl max-w-2xl space-y-2 shadow-xs ${
                msg.sender === 'user'
                  ? 'bg-[var(--accent)] text-[var(--accent-foreground)]'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {/* Message metadata */}
              <div
                className={`flex items-center justify-between text-xs pb-1.5 border-b ${
                  msg.sender === 'user' ? 'border-white/20 text-white/80' : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                }`}
              >
                <span className="font-semibold uppercase tracking-wider">
                  {msg.sender === 'user' ? 'You' : 'NEXA Copilot'}
                </span>
                <div className="flex items-center gap-2">
                  {msg.source && (
                    <span className="px-1.5 py-0.2 rounded text-xs font-mono bg-[var(--bg-surface-subtle)] text-[var(--accent)] border border-[var(--border-subtle)]">
                      {msg.source === 'local_analytics' ? 'Calculated Engine' : 'AI LLM API'}
                    </span>
                  )}
                  <span>{msg.timestamp}</span>
                </div>
              </div>

              {/* Text Body */}
              <div className="whitespace-pre-wrap leading-relaxed font-normal">
                {msg.text}
              </div>

              {/* Render dynamic chart / table if returned */}
              {renderViz(msg)}
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 mt-0.5 bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                <User size={14} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 text-xs">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--accent-foreground)] shrink-0 bg-[var(--accent)]">
              <Bot size={14} />
            </div>
            <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center gap-2.5">
              <div className="w-4 h-4 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
              <span className="text-[var(--text-secondary)]">Computing mathematical response...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompt Chips */}
      <div className="pt-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="font-semibold shrink-0 text-xs uppercase tracking-wider text-[var(--text-muted)]">
            Suggested:
          </span>
          {SUGGESTED_QUERIES.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="px-2.5 py-1 rounded-md whitespace-nowrap border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] hover:border-[var(--border-default)] text-[var(--text-secondary)] transition cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <div className="relative">
        <textarea
          rows={2}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask a question about trends, top categories, anomalies, predictions, or correlations..."
          className="w-full p-3 pr-12 rounded-xl text-xs bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none resize-none leading-relaxed focus:border-[var(--accent)]"
        />
        <button
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          className="absolute right-3 bottom-3 p-2 rounded-lg text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition disabled:opacity-40 cursor-pointer shadow-xs"
        >
          <Send size={14} />
        </button>
      </div>
    </div>
  );
}
