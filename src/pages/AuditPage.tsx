import React, { useState, useMemo } from 'react';
import { FileText, Download, Search, Shield, Clock, User, Database, Settings } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge, getStatusBadge } from '../components/ui/Badge';
import { AUDIT_LOGS, MODEL_REGISTRY } from '../data/mockData';


const ENTITY_ICONS: Record<string, React.ReactNode> = {
  Model:       <Settings size={12} />,
  Application: <FileText size={12} />,
  FraudAlert:  <Shield size={12} />,
  User:        <User size={12} />,
  Session:     <Clock size={12} />,
  Dataset:     <Database size={12} />,
  Report:      <FileText size={12} />,
};

const ROLE_COLORS: Record<string, string> = {
  Admin:        'text-purple-400 bg-purple-500/10 border-purple-500/30',
  'Risk Manager':'text-blue-400 bg-blue-500/10 border-blue-500/30',
  Analyst:      'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
};

const REPORT_SECTIONS = [
  {
    title: '1. Objective',
    content: 'This Model Validation Report certifies the XGBoost Credit Risk Scoring Model v3.2.1 as production-ready for deployment in automated credit decisioning workflows. The model predicts the probability of default (PD) for credit applicants, enabling consistent, explainable, and regulatory-compliant lending decisions.',
  },
  {
    title: '2. Methodology',
    content: 'The model employs XGBoost gradient boosting trained on 100,000 credit application records with 28 engineered features. Class imbalance was addressed via SMOTE (Synthetic Minority Oversampling Technique), achieving a balanced training distribution of 50/50. Hyperparameter optimisation was conducted via Bayesian search with 5-fold stratified cross-validation.',
  },
  {
    title: '3. Assumptions & Limitations',
    content: 'The model assumes data stationarity over a 12-month training window. Performance may degrade during economic regime changes (recessions, rate cycles). The model does not account for macroeconomic forward indicators. Regular model monitoring with Population Stability Index (PSI > 0.25 triggers review) is mandated.',
  },
  {
    title: '4. Data Sources',
    content: 'Primary data sources include internal credit bureau feeds (TransUnion, Experian, Equifax), internal transaction history (36-month lookback), application data including income verification, and third-party employment verification APIs. Dataset spans Q1 2021 – Q3 2024.',
  },
  {
    title: '5. Performance Metrics',
    content: 'ROC AUC: 0.934 (Target ≥ 0.90 ✓). KS Statistic: 0.612. Precision: 0.891. Recall: 0.873. F1 Score: 0.882. Gini Coefficient: 0.868. Model outperforms the challenger Logistic Regression baseline (AUC: 0.847) across all metrics.',
  },
  {
    title: '6. Monitoring Plan',
    content: 'Monthly PSI monitoring of all input features. Quarterly model performance reviews comparing predicted vs actual default rates. Annual full model revalidation. Automated drift alerts when PSI exceeds 0.10 (yellow) or 0.25 (red). Champion-challenger framework with Logistic Regression as permanent challenger.',
  },
  {
    title: '7. Governance Controls',
    content: 'Model approved by Model Risk Committee (MRC) on 2024-11-10. SR 11-7 compliant model validation framework. GDPR Article 22 compliance — all automated decisions are explainable via SHAP. ECOA Fair Lending review completed — no discriminatory feature proxies detected. Full audit trail maintained in immutable audit log database.',
  },
];

export const AuditPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('All');
  const [tab, setTab] = useState<'logs' | 'report'>('logs');
  const [expandedSection, setExpandedSection] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return AUDIT_LOGS.filter(log => {
      const matchQ = !q || log.action.toLowerCase().includes(q) || log.user.toLowerCase().includes(q) || log.entityId.toLowerCase().includes(q);
      const matchEntity = entityFilter === 'All' || log.entityType === entityFilter;
      return matchQ && matchEntity;
    });
  }, [search, entityFilter]);

  const entityTypes = ['All', ...Array.from(new Set(AUDIT_LOGS.map(l => l.entityType)))];

  const handleExport = () => {
    const csv = [
      ['Audit ID', 'Action', 'User', 'Role', 'Timestamp', 'Entity Type', 'Entity ID', 'Details', 'IP Address'],
      ...AUDIT_LOGS.map(l => [l.id, l.action, l.user, l.role, l.timestamp, l.entityType, l.entityId, l.details, l.ipAddress]),
    ].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'creditiq_audit_log.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Audit Events', value: AUDIT_LOGS.length, icon: '📋', color: 'text-blue-400' },
          { label: 'Models Registered',  value: MODEL_REGISTRY.length, icon: '🤖', color: 'text-purple-400' },
          { label: 'Active Models',      value: MODEL_REGISTRY.filter(m => m.status === 'Active').length, icon: '✅', color: 'text-emerald-400' },
          { label: 'Compliance Events',  value: AUDIT_LOGS.filter(l => ['Model Deployed','Model Threshold Changed','User Suspended'].includes(l.action)).length, icon: '🛡️', color: 'text-amber-400' },
        ].map(k => (
          <Card key={k.label} className="p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{k.icon}</span>
              <div>
                <p className={`text-xl font-bold ${k.color}`}>{k.value}</p>
                <p className="text-xs text-gray-400">{k.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex bg-gray-900 border border-white/10 rounded-xl p-1 gap-1">
          {[
            { id: 'logs', label: '📋 Audit Trail' },
            { id: 'report', label: '📄 Governance Report' },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id as any)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600/30 text-sm font-medium transition-colors"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      {tab === 'logs' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search logs..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50" />
            </div>
            <select value={entityFilter} onChange={e => setEntityFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-blue-500/50">
              {entityTypes.map(t => <option key={t} value={t} className="bg-gray-900">{t}</option>)}
            </select>
            <span className="text-xs text-gray-500">{filtered.length} records</span>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    {['Audit ID','Action','User','Role','Entity','Details','Timestamp','IP'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map(log => (
                    <tr key={log.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-4 py-3 text-xs font-mono text-gray-400">{log.id}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold text-white whitespace-nowrap">{log.action}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-white whitespace-nowrap">{log.user}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${ROLE_COLORS[log.role] ?? 'text-gray-400 bg-gray-500/10 border-gray-500/30'}`}>
                          {log.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-gray-400">{ENTITY_ICONS[log.entityType]}</span>
                          <div>
                            <p className="text-[10px] text-gray-400">{log.entityType}</p>
                            <p className="text-[10px] text-gray-600 font-mono">{log.entityId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 max-w-xs">
                        <span className="truncate block">{log.details}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 font-mono whitespace-nowrap">{log.timestamp}</td>
                      <td className="px-4 py-3 text-xs text-gray-600 font-mono whitespace-nowrap">{log.ipAddress}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'report' && (
        <div className="space-y-4">
          {/* Report header */}
          <Card className="p-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
                    <FileText size={18} className="text-blue-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Model Validation & Governance Report</h2>
                    <p className="text-sm text-gray-400">XGBoost Credit Risk Scoring Model v3.2.1</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                  {[
                    { label: 'Document ID', value: 'MVR-2024-XGB-003' },
                    { label: 'Classification', value: 'CONFIDENTIAL' },
                    { label: 'Version', value: 'v3.2.1' },
                    { label: 'Effective Date', value: '2024-11-15' },
                    { label: 'Review Date', value: '2025-11-15' },
                    { label: 'Status', value: 'Approved' },
                  ].map(f => (
                    <div key={f.label}>
                      <span className="text-gray-600">{f.label}: </span>
                      <span className="text-white font-medium">{f.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="green" dot>SR 11-7 Compliant</Badge>
                <Badge variant="blue">GDPR Art. 22</Badge>
                <Badge variant="purple">ECOA Reviewed</Badge>
              </div>
            </div>
          </Card>

          {/* Approvers */}
          <Card className="p-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Approval Chain</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { role: 'Model Developer',    name: 'Alexandra Chen',  title: 'Lead Data Scientist', date: '2024-11-08', approved: true },
                { role: 'Model Validator',    name: 'Emily Thompson',  title: 'Senior Risk Manager',  date: '2024-11-10', approved: true },
                { role: 'CRO Approval',       name: 'Marcus Williams', title: 'Chief Risk Officer',   date: '2024-11-12', approved: true },
              ].map(a => (
                <div key={a.role} className={`p-4 rounded-xl border ${a.approved ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-gray-800 border-gray-700'}`}>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">{a.role}</p>
                  <p className="text-sm font-bold text-white mt-1">{a.name}</p>
                  <p className="text-xs text-gray-400">{a.title}</p>
                  <p className="text-xs text-gray-500 mt-2">{a.date}</p>
                  {a.approved && <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1"><span>✓</span> Approved</p>}
                </div>
              ))}
            </div>
          </Card>

          {/* Report sections */}
          <div className="space-y-3">
            {REPORT_SECTIONS.map((section, i) => (
              <Card key={i}>
                <button
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-white/5 rounded-xl transition-colors"
                  onClick={() => setExpandedSection(expandedSection === i ? null : i)}
                >
                  <span className="text-sm font-semibold text-white">{section.title}</span>
                  <span className="text-gray-400 text-lg">{expandedSection === i ? '−' : '+'}</span>
                </button>
                {expandedSection === i && (
                  <div className="px-5 pb-5">
                    <p className="text-sm text-gray-300 leading-relaxed border-t border-white/10 pt-4">{section.content}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Performance summary table */}
          <Card>
            <CardHeader title="Performance Summary — All Models" subtitle="Cross-model validation metrics" icon={<FileText size={14} />} />
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    {['Model','Version','ROC AUC','KS Stat','Precision','Recall','F1 Score','Dataset','Status'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {MODEL_REGISTRY.map(reg => (
                    <tr key={reg.id} className="hover:bg-white/5">
                      <td className="px-4 py-3 text-xs text-white font-medium">{reg.modelName}</td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-400">{reg.version}</td>
                      <td className="px-4 py-3 text-xs font-mono font-bold text-emerald-400">{reg.validationMetrics.roc_auc.toFixed(3)}</td>
                      <td className="px-4 py-3 text-xs font-mono text-blue-400">{reg.validationMetrics.ks_statistic.toFixed(3)}</td>
                      <td className="px-4 py-3 text-xs font-mono text-white">{reg.validationMetrics.precision.toFixed(3)}</td>
                      <td className="px-4 py-3 text-xs font-mono text-white">{reg.validationMetrics.recall.toFixed(3)}</td>
                      <td className="px-4 py-3 text-xs font-mono text-white">{reg.validationMetrics.f1.toFixed(3)}</td>
                      <td className="px-4 py-3 text-xs text-gray-400">{(reg.datasetSize / 1000).toFixed(0)}K</td>
                      <td className="px-4 py-3">{getStatusBadge(reg.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
