import React, { useState, useEffect, useRef } from 'react';
import {
  Radio, Play, Pause, Square, AlertTriangle, ShieldCheck,
  Activity, Sliders, Bell, ArrowUpRight, Cpu, Zap, Factory,
  ShoppingCart, Globe, DollarSign, CheckCircle2
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

interface StreamType {
  id: string;
  name: string;
  icon: any;
  desc: string;
  defaultMetric: string;
}

const STREAM_OPTIONS: StreamType[] = [
  { id: 'manufacturing', name: 'Manufacturing Sensors', icon: Factory, desc: 'Vibration, temperature, and hydraulic pressure across industrial machines.', defaultMetric: 'temperature_c' },
  { id: 'ecommerce', name: 'E-Commerce Checkouts', icon: ShoppingCart, desc: 'Live customer checkout volume, cart additions, and order values.', defaultMetric: 'order_value' },
  { id: 'iot', name: 'IoT Environmental Feed', icon: Cpu, desc: 'Ambient temp, relative humidity, sound dB, and CO2 monitoring.', defaultMetric: 'temperature' },
  { id: 'financial', name: 'Financial Risk Stream', icon: DollarSign, desc: 'High-frequency transaction values and real-time fraud risk score.', defaultMetric: 'transaction_amount' },
  { id: 'website', name: 'Website Traffic & Ops', icon: Globe, desc: 'Active sessions, latency in ms, and API requests per second.', defaultMetric: 'latency_ms' },
];

export default function RealTime() {
  const [selectedStream, setSelectedStream] = useState<string>('manufacturing');
  const [isConnected, setIsConnected] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [readings, setReadings] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [latestReading, setLatestReading] = useState<any>(null);

  // Threshold controls
  const [thresholdMetric, setThresholdMetric] = useState('temperature_c');
  const [thresholdValue, setThresholdValue] = useState<number>(85);

  const wsRef = useRef<WebSocket | null>(null);

  const startStream = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/stream/${selectedStream}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setIsConnected(true);
      setIsPaused(false);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'status') return;

        setLatestReading(data);
        setReadings(prev => {
          const updated = [...prev, {
            time: new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            ...data
          }];
          return updated.slice(-25); // Keep rolling window of 25 points
        });

        // Check custom threshold violation
        if (data[thresholdMetric] !== undefined && data[thresholdMetric] > thresholdValue) {
          const alertObj = {
            id: `alert-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString(),
            metric: thresholdMetric,
            val: data[thresholdMetric],
            threshold: thresholdValue,
            message: `Threshold breach! ${thresholdMetric} reached ${data[thresholdMetric]} (limit: ${thresholdValue})`,
            severity: 'critical'
          };
          setAlerts(prev => [alertObj, ...prev.slice(0, 15)]);
        }

        // Built-in alerts from engine
        if (data.alerts && data.alerts.length > 0) {
          data.alerts.forEach((a: any) => {
            setAlerts(prev => [
              {
                id: `alert-${Date.now()}-${Math.random()}`,
                timestamp: new Date().toLocaleTimeString(),
                metric: a.metric,
                val: a.value,
                threshold: a.threshold,
                message: `Automated alert: ${a.metric} crossed ${a.threshold} threshold`,
                severity: a.severity || 'warning'
              },
              ...prev.slice(0, 15)
            ]);
          });
        }
      } catch (e) {
        console.error('Stream parse error:', e);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      setIsPaused(false);
    };

    ws.onerror = () => {
      setIsConnected(false);
    };

    wsRef.current = ws;
  };

  const pauseStream = () => {
    if (wsRef.current && isConnected) {
      if (isPaused) {
        wsRef.current.send(JSON.stringify({ action: 'resume' }));
        setIsPaused(false);
      } else {
        wsRef.current.send(JSON.stringify({ action: 'pause' }));
        setIsPaused(true);
      }
    }
  };

  const stopStream = () => {
    if (wsRef.current) {
      wsRef.current.send(JSON.stringify({ action: 'stop' }));
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsPaused(false);
  };

  useEffect(() => {
    startStream();
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [selectedStream]);

  // Adjust default threshold metric when stream changes
  useEffect(() => {
    const s = STREAM_OPTIONS.find(opt => opt.id === selectedStream);
    if (s) {
      setThresholdMetric(s.defaultMetric);
      if (s.id === 'manufacturing') setThresholdValue(85);
      else if (s.id === 'ecommerce') setThresholdValue(1500);
      else if (s.id === 'iot') setThresholdValue(35);
      else if (s.id === 'financial') setThresholdValue(5000);
      else if (s.id === 'website') setThresholdValue(250);
    }
  }, [selectedStream]);

  const activeOption = STREAM_OPTIONS.find(s => s.id === selectedStream);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isConnected && !isPaused ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isConnected && !isPaused ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Real-Time Streaming & Sensor Telemetry
            </h1>
            <Badge variant={isConnected && !isPaused ? 'success' : 'warning'}>
              {isConnected && !isPaused ? 'Connected' : isPaused ? 'Paused' : 'Offline'}
            </Badge>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Live WebSocket data ingestion engine delivering dynamic event streams and millisecond violation checks.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {!isConnected ? (
            <button
              onClick={startStream}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[var(--status-success)] hover:opacity-90 transition shadow-xs"
            >
              <Play size={13} fill="white" /> Connect Stream
            </button>
          ) : (
            <>
              <button
                onClick={pauseStream}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)] transition"
              >
                {isPaused ? <Play size={13} fill="currentColor" /> : <Pause size={13} />}
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={stopStream}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-rose-500/20 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition"
              >
                <Square size={13} fill="currentColor" /> Stop
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stream Type Selectors */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {STREAM_OPTIONS.map(opt => {
          const isSelected = selectedStream === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setSelectedStream(opt.id)}
              className={`p-3.5 rounded-xl text-left transition flex flex-col justify-between cursor-pointer border ${
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--bg-surface-elevated)] ring-1 ring-[var(--accent)]/30'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] hover:bg-[var(--bg-surface-subtle)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <opt.icon size={16} className={isSelected ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'} />
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-[var(--status-success)]" />
                )}
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)]">{opt.name}</div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-1">{opt.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Metrics Cards */}
      {latestReading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {Object.entries(latestReading)
            .filter(([k]) => !['timestamp', 'stream_type', 'alerts', 'status', 'page'].includes(k))
            .slice(0, 5)
            .map(([k, val]: [string, any]) => (
              <div key={k} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <span className="text-xs font-bold uppercase tracking-wider block text-[var(--text-muted)] truncate">
                  {k.replace('_', ' ')}
                </span>
                <div className="text-xl sm:text-2xl font-extrabold mt-1 font-mono tracking-tight text-[var(--text-primary)]">
                  {typeof val === 'number' ? val.toLocaleString() : String(val)}
                </div>
                <div className="text-xs mt-1 flex items-center gap-1 text-[var(--status-success)]">
                  <Activity size={10} /> Live metric
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Main Real-Time Chart & Threshold Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Real-time Line Chart */}
        <div className="lg:col-span-2">
          <Card
            title={`Live Continuous Trend: ${thresholdMetric}`}
            subtitle="Rolling window (last 25 points received over WebSocket)"
            badge={
              <div className="flex items-center gap-1.5 text-xs text-[var(--status-success)] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-success)] animate-pulse" />
                <span>Live Feed</span>
              </div>
            }
          >
            <div className="h-72 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={readings} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} axisLine={{ stroke: 'var(--border-subtle)' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface-elevated)',
                      borderColor: 'var(--border-default)',
                      borderRadius: '0.5rem',
                      fontSize: '11px'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey={thresholdMetric}
                    stroke="var(--chart-indigo)"
                    strokeWidth={2}
                    dot={{ r: 2, fill: 'var(--chart-indigo)' }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Threshold Violation Controller */}
        <div>
          <Card
            title="Violation Guardrails"
            subtitle="Real-time alert threshold configuration"
          >
            <div className="space-y-4 pt-1">
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                    Monitored Dimension
                  </label>
                  <input
                    type="text"
                    value={thresholdMetric}
                    onChange={e => setThresholdMetric(e.target.value)}
                    className="w-full h-8 px-3 rounded-lg font-mono bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-semibold text-[var(--text-secondary)] mb-1">
                    <span>Violation Threshold</span>
                    <span className="font-mono text-[var(--accent)]">{thresholdValue}</span>
                  </div>
                  <input
                    type="number"
                    value={thresholdValue}
                    onChange={e => setThresholdValue(Number(e.target.value))}
                    className="w-full h-8 px-3 rounded-lg font-mono bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] text-[var(--text-primary)] outline-none"
                  />
                </div>

                <div className="p-3 rounded-lg text-xs bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-muted)] leading-relaxed">
                  Any reading where <span className="font-semibold text-[var(--text-primary)]">{thresholdMetric}</span> exceeds <span className="font-semibold text-[var(--text-primary)]">{thresholdValue}</span> instantly fires an anomaly notification into the live alert feed.
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Packets Ingested</span>
                <span className="font-mono font-bold text-[var(--text-primary)]">{readings.length} frames</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Live Activity & Alerts Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Threshold Violations Feed */}
        <Card
          title={`Active Guardrail Violations (${alerts.length})`}
          subtitle="Real-time violation trigger log"
          action={
            alerts.length > 0 && (
              <button
                onClick={() => setAlerts([])}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
              >
                Clear Log
              </button>
            )
          }
        >
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {alerts.length > 0 ? (
              alerts.map(a => (
                <div
                  key={a.id}
                  className="p-3 rounded-lg border border-rose-500/20 bg-rose-500/10 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AlertTriangle size={14} className="text-rose-500 shrink-0" />
                    <span className="font-medium text-[var(--text-primary)] truncate">{a.message}</span>
                  </div>
                  <span className="text-xs font-mono shrink-0 ml-2 text-rose-500">{a.timestamp}</span>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                No threshold violations reported. All incoming telemetry within normal parameters.
              </div>
            )}
          </div>
        </Card>

        {/* Raw Ingestion Event Feed */}
        <Card
          title="Raw Ingestion Event Log"
          subtitle="Real-time WebSocket packet stream"
        >
          <div className="space-y-1.5 max-h-56 overflow-y-auto font-mono text-xs">
            {readings.slice(-6).reverse().map((r, i) => (
              <div
                key={i}
                className="p-2 rounded bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-between text-[var(--text-secondary)]"
              >
                <span className="text-xs text-[var(--text-muted)]">[{r.time}]</span>
                <span className="truncate max-w-xs">{JSON.stringify(r).slice(0, 75)}...</span>
                <span className="text-xs text-[var(--status-success)]">200 OK</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
