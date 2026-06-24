import React, { useState, useMemo } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from 'recharts';
import { ShieldAlert, Search, Eye, CheckCircle, AlertTriangle, XCircle, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge, getFraudBadge, getStatusBadge } from '../components/ui/Badge';
import { FRAUD_TREND_DATA, TRANSACTIONS } from '../data/mockData';
import type { FraudAlert } from '../types';

const ISOLATION_FOREST_STEPS = [
  { step: 1, label: 'Data Ingestion',       desc: 'Real-time transaction stream ingested at 10K TPS',            status: 'complete' },
  { step: 2, label: 'Feature Extraction',   desc: 'Amount, velocity, location, device, time-of-day features',    status: 'complete' },
  { step: 3, label: 'Isolation Forest',     desc: 'Anomaly score computed via n_estimators=200 trees',           status: 'active'   },
  { step: 4, label: 'Threshold Decision',   desc: 'Score > 75 → High Risk; Score 40–75 → Suspicious',           status: 'pending'  },
  { step: 5, label: 'Alert Generation',     desc: 'Fraud alerts dispatched to risk queue within 42ms',           status: 'pending'  },
];

const TOOLTIP_STYLE = {
  backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px', fontSize: '12px', color: '#e5e7eb',
};

export const FraudPage: React.FC = () => {
  const { fraudAlerts, updateFraudStatus, setNotification } = useStore();
  const [search, setSearch] = useState('');
  const [labelFilter, setLabelFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selected, setSelected] = useState<FraudAlert | null>(null);
  const [view, setView] = useState<'table' | 'scatter' | 'pipeline'>('table');

  const filtered = useMemo(() => {
    return fraudAlerts.filter(a => {
      const q = search.toLowerCase();
      const matchQ = !q || a.customerName.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || a.transactionId.toLowerCase().includes(q);
      const matchLabel = labelFilter === 'All' || a.label === labelFilter;
      const matchStatus = statusFilter === 'All' || a.status === statusFilter;
      return matchQ && matchLabel && matchStatus;
    });
  }, [fraudAlerts, search, labelFilter, statusFilter]);

  const kpis = useMemo(() => ({
    total: fraudAlerts.length,
    highRisk: fraudAlerts.filter(a => a.label === 'High Fraud Risk').length,
    suspicious: fraudAlerts.filter(a => a.label === 'Suspicious').length,
    open: fraudAlerts.filter(a => a.status === 'Open').length,
    resolved: fraudAlerts.filter(a => a.status === 'Resolved').length,
    avgScore: Math.round(fraudAlerts.reduce((s, a) => s + a.fraudScore, 0) / fraudAlerts.length),
  }), [fraudAlerts]);

  const scatterData = TRANSACTIONS.map(t => ({
    x: t.amount,
    y: t.fraudScore,
    id: t.id,
    anomalous: t.isAnomalous,
  }));

  const handleStatusUpdate = (id: string, status: FraudAlert['status']) => {
    updateFraudStatus(id, status);
    setNotification({ message: `Alert ${id} status updated to ${status}`, type: status === 'Resolved' ? 'success' : 'info' });
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Total Alerts', value: kpis.total, color: 'text-blue-400', bg: 'bg-blue-500/10', icon: '🔔' },
          { label: 'High Fraud Risk', value: kpis.highRisk, color: 'text-red-400', bg: 'bg-red-500/10', icon: '🚨' },
          { label: 'Suspicious', value: kpis.suspicious, color: 'text-amber-400', bg: 'bg-amber-500/10', icon: '⚠️' },
          { label: 'Open', value: kpis.open, color: 'text-red-400', bg: 'bg-red-500/10', icon: '🔓' },
          { label: 'Resolved', value: kpis.resolved, color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: '✅' },
          { label: 'Avg Fraud Score', value: kpis.avgScore, color: 'text-purple-400', bg: 'bg-purple-500/10', icon: '📊' },
        ].map(k => (
          <Card key={k.label} className={`p-4 ${k.bg} border`}>
            <p className="text-2xl font-bold text-white">{k.value}</p>
            <p className="text-xs text-gray-400 mt-1">{k.label}</p>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Fraud trend */}
        <Card>
          <CardHeader title="Fraud Detection Trend" subtitle="Monthly detection and resolution metrics" icon={<ShieldAlert size={14} />} />
          <div className="p-5 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={FRAUD_TREND_DATA} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                <defs>
                  <linearGradient id="gDetect" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gResolve" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="alerts" name="Detected" stroke="#ef4444" fill="url(#gDetect)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10b981" fill="url(#gResolve)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Isolation Forest scatter */}
        <Card>
          <CardHeader title="Isolation Forest — Anomaly Scatter" subtitle="Transaction amount vs fraud score (red = anomalous)" icon={<Zap size={14} />} />
          <div className="p-5 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis type="number" dataKey="x" name="Amount ($)" tick={{ fill: '#6b7280', fontSize: 9 }} tickFormatter={v => `$${v.toLocaleString()}`} />
                <YAxis type="number" dataKey="y" name="Fraud Score" tick={{ fill: '#6b7280', fontSize: 9 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(v, name) => [name === 'Amount ($)' ? `$${Number(v).toLocaleString()}` : v, name]}
                />
                <Scatter data={scatterData} name="Transactions">
                  {scatterData.map((d, i) => (
                    <Cell key={i} fill={d.anomalous ? '#ef4444' : '#3b82f6'} opacity={d.anomalous ? 0.8 : 0.4} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="px-5 pb-4 flex items-center gap-6 text-xs text-gray-400">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500 opacity-80" />Anomalous ({scatterData.filter(d => d.anomalous).length})</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500 opacity-60" />Normal ({scatterData.filter(d => !d.anomalous).length})</span>
          </div>
        </Card>
      </div>

      {/* View toggle + filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex bg-gray-900 border border-white/10 rounded-xl p-1 gap-1">
          {[
            { id: 'table', label: '📋 Alerts Table' },
            { id: 'pipeline', label: '⚙️ ML Pipeline' },
          ].map(v => (
            <button key={v.id} onClick={() => setView(v.id as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === v.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {v.label}
            </button>
          ))}
        </div>

        {view === 'table' && (
          <>
            <div className="relative flex-1 max-w-xs">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search alerts..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50" />
            </div>
            <select value={labelFilter} onChange={e => setLabelFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-blue-500/50">
              <option value="All" className="bg-gray-900">All Labels</option>
              <option value="High Fraud Risk" className="bg-gray-900">High Fraud Risk</option>
              <option value="Suspicious" className="bg-gray-900">Suspicious</option>
              <option value="Normal" className="bg-gray-900">Normal</option>
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-blue-500/50">
              <option value="All" className="bg-gray-900">All Statuses</option>
              <option value="Open" className="bg-gray-900">Open</option>
              <option value="Investigating" className="bg-gray-900">Investigating</option>
              <option value="Resolved" className="bg-gray-900">Resolved</option>
              <option value="False Positive" className="bg-gray-900">False Positive</option>
            </select>
            <span className="text-xs text-gray-500">{filtered.length} of {fraudAlerts.length} alerts</span>
          </>
        )}
      </div>

      {view === 'table' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Table */}
          <Card className="xl:col-span-2">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    {['Alert ID','Customer','Amount','Fraud Score','Label','Location','Status','Actions'].map(h => (
                      <th key={h} className="px-3 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.slice(0, 20).map(alert => (
                    <tr key={alert.id}
                      className={`hover:bg-white/5 transition-colors cursor-pointer ${selected?.id === alert.id ? 'bg-blue-500/10' : ''}`}
                      onClick={() => setSelected(alert)}>
                      <td className="px-3 py-3 text-xs font-mono text-red-400 whitespace-nowrap">{alert.id}</td>
                      <td className="px-3 py-3 text-xs text-white font-medium whitespace-nowrap">{alert.customerName}</td>
                      <td className="px-3 py-3 text-xs font-bold text-white whitespace-nowrap">${alert.amount.toLocaleString()}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-gray-800 rounded-full h-1.5">
                            <div className={`h-1.5 rounded-full ${alert.fraudScore >= 75 ? 'bg-red-500' : alert.fraudScore >= 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${alert.fraudScore}%` }} />
                          </div>
                          <span className={`text-xs font-mono font-bold ${alert.fraudScore >= 75 ? 'text-red-400' : alert.fraudScore >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {alert.fraudScore}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">{getFraudBadge(alert.label)}</td>
                      <td className="px-3 py-3 text-xs text-gray-400 whitespace-nowrap">{alert.location}</td>
                      <td className="px-3 py-3 whitespace-nowrap">{getStatusBadge(alert.status)}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          {alert.status === 'Open' && (
                            <button onClick={() => handleStatusUpdate(alert.id, 'Investigating')}
                              className="p-1.5 rounded-lg hover:bg-amber-500/20 text-gray-400 hover:text-amber-400 transition-colors" title="Investigate">
                              <Eye size={13} />
                            </button>
                          )}
                          {(alert.status === 'Open' || alert.status === 'Investigating') && (
                            <button onClick={() => handleStatusUpdate(alert.id, 'Resolved')}
                              className="p-1.5 rounded-lg hover:bg-emerald-500/20 text-gray-400 hover:text-emerald-400 transition-colors" title="Resolve">
                              <CheckCircle size={13} />
                            </button>
                          )}
                          {alert.status === 'Open' && (
                            <button onClick={() => handleStatusUpdate(alert.id, 'False Positive')}
                              className="p-1.5 rounded-lg hover:bg-gray-500/20 text-gray-400 hover:text-gray-300 transition-colors" title="Mark as False Positive">
                              <XCircle size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Detail panel */}
          <Card>
            {selected ? (
              <div>
                <CardHeader
                  title="Alert Details"
                  subtitle={selected.id}
                  icon={<AlertTriangle size={14} />}
                  action={
                    <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-white text-xs">✕</button>
                  }
                />
                <div className="p-5 space-y-4">
                  {/* Fraud score ring */}
                  <div className="flex flex-col items-center py-4">
                    <div className="relative w-28 h-28">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#1f2937" strokeWidth="10" />
                        <circle cx="50" cy="50" r="40" fill="none"
                          stroke={selected.fraudScore >= 75 ? '#ef4444' : selected.fraudScore >= 40 ? '#f59e0b' : '#10b981'}
                          strokeWidth="10"
                          strokeDasharray={`${selected.fraudScore * 2.51} 251`}
                          strokeLinecap="round"
                          style={{ filter: `drop-shadow(0 0 6px ${selected.fraudScore >= 75 ? '#ef4444' : '#f59e0b'}60)` }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-white">{selected.fraudScore}</span>
                        <span className="text-[10px] text-gray-400">Fraud Score</span>
                      </div>
                    </div>
                    <div className="mt-3">{getFraudBadge(selected.label)}</div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2">
                    {[
                      { label: 'Customer',     value: selected.customerName },
                      { label: 'Transaction',  value: selected.transactionId, mono: true },
                      { label: 'Amount',       value: `$${selected.amount.toLocaleString()}` },
                      { label: 'Location',     value: selected.location },
                      { label: 'Device',       value: selected.deviceType },
                      { label: 'Timestamp',    value: selected.timestamp },
                      { label: 'Status',       value: selected.status },
                    ].map(r => (
                      <div key={r.label} className="flex items-start justify-between py-2 border-b border-white/10 gap-2">
                        <span className="text-xs text-gray-500 flex-shrink-0">{r.label}</span>
                        <span className={`text-xs text-white text-right ${r.mono ? 'font-mono' : 'font-medium'}`}>{r.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Flags */}
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Fraud Flags</p>
                    <div className="space-y-1.5">
                      {selected.flags.map((flag, i) => (
                        <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                          <span className="text-xs text-red-300">{flag}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    {selected.status === 'Open' && (
                      <>
                        <button onClick={() => handleStatusUpdate(selected.id, 'Investigating')}
                          className="flex-1 py-2 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-medium hover:bg-amber-500/30 transition-colors">
                          Investigate
                        </button>
                        <button onClick={() => handleStatusUpdate(selected.id, 'Resolved')}
                          className="flex-1 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-500/30 transition-colors">
                          Resolve
                        </button>
                      </>
                    )}
                    {selected.status === 'Investigating' && (
                      <button onClick={() => handleStatusUpdate(selected.id, 'Resolved')}
                        className="w-full py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-500/30 transition-colors">
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <ShieldAlert size={32} className="text-gray-700 mb-3" />
                <p className="text-sm font-medium text-gray-500">Select an alert to view details</p>
              </div>
            )}
          </Card>
        </div>
      )}

      {view === 'pipeline' && (
        <Card>
          <CardHeader title="Isolation Forest ML Pipeline" subtitle="Real-time fraud detection processing stages" icon={<Zap size={14} />} />
          <div className="p-6">
            <div className="space-y-4">
              {ISOLATION_FOREST_STEPS.map((step, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm
                    ${step.status === 'complete' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      step.status === 'active' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 animate-pulse' :
                      'bg-gray-800 text-gray-600 border border-gray-700'}`}>
                    {step.status === 'complete' ? '✓' : step.step}
                  </div>
                  {i < ISOLATION_FOREST_STEPS.length - 1 && (
                    <div className="absolute ml-4 mt-10 w-0.5 h-4 bg-gray-800" />
                  )}
                  <div className="flex-1 pb-4 border-b border-white/10">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-white">{step.label}</p>
                      <Badge variant={step.status === 'complete' ? 'green' : step.status === 'active' ? 'blue' : 'gray'}>
                        {step.status === 'complete' ? 'Complete' : step.status === 'active' ? 'Running' : 'Pending'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Model params */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Isolation Forest Hyperparameters</p>
                <div className="space-y-2">
                  {[
                    { k: 'n_estimators', v: '200' },
                    { k: 'contamination', v: '0.05' },
                    { k: 'max_samples', v: 'auto' },
                    { k: 'bootstrap', v: 'False' },
                    { k: 'random_state', v: '42' },
                    { k: 'n_jobs', v: '-1 (parallel)' },
                  ].map(p => (
                    <div key={p.k} className="flex justify-between py-1.5 px-3 rounded-lg bg-white/5">
                      <span className="text-xs font-mono text-blue-400">{p.k}</span>
                      <span className="text-xs font-mono text-white">{p.v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Detection Thresholds</p>
                <div className="space-y-3">
                  {[
                    { label: 'High Fraud Risk', range: '75 – 100', color: 'bg-red-500', pct: 100 },
                    { label: 'Suspicious',      range: '40 – 74',  color: 'bg-amber-500', pct: 74 },
                    { label: 'Normal',          range: '0 – 39',   color: 'bg-emerald-500', pct: 39 },
                  ].map(t => (
                    <div key={t.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-300">{t.label}</span>
                        <span className="text-gray-400 font-mono">{t.range}</span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2">
                        <div className={`h-2 rounded-full ${t.color}`} style={{ width: `${t.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <p className="text-xs font-semibold text-blue-400 mb-1">Real-time Performance</p>
                  <p className="text-xs text-gray-400">Processing 10,000 TPS at 42ms average latency with 99.98% uptime SLA</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
