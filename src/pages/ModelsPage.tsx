import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, Legend, Cell
} from 'recharts';
import { Brain, Activity, TrendingUp, CheckCircle, Archive } from 'lucide-react';
import { Card, CardHeader, MetricCard } from '../components/ui/Card';
import { getStatusBadge } from '../components/ui/Badge';
import { MODEL_METRICS, MODEL_REGISTRY, ROC_CURVE_DATA, PR_CURVE_DATA, FEATURE_IMPORTANCE, SMOTE_BEFORE, SMOTE_AFTER } from '../data/mockData';

const TOOLTIP_STYLE = {
  backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px', fontSize: '12px', color: '#e5e7eb',
};

export const ModelsPage: React.FC = () => {
  const [activeModel, setActiveModel] = useState(0);
  const [tab, setTab] = useState<'metrics' | 'governance' | 'smote'>('metrics');
  const model = MODEL_METRICS[activeModel];

  // Confusion matrix helpers
  const [[tn, fp], [fn, tp]] = model.confusionMatrix;
  const total = tn + fp + fn + tp;

  // Radar data for model comparison
  const radarData = ['ROC AUC','Precision','Recall','F1 Score','KS Statistic'].map(metric => {
    const key = metric === 'ROC AUC' ? 'rocAuc' : metric === 'KS Statistic' ? 'ksStatistic' : metric.toLowerCase().replace(' ', '') as any;
    return {
      metric,
      XGBoost:  MODEL_METRICS[0][key as keyof typeof MODEL_METRICS[0]] as number,
      Logistic: MODEL_METRICS[1][key as keyof typeof MODEL_METRICS[1]] as number,
      Isolation: MODEL_METRICS[2][key as keyof typeof MODEL_METRICS[2]] as number,
    };
  });

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Model selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MODEL_METRICS.map((m, i) => (
          <Card
            key={m.name}
            hover
            onClick={() => setActiveModel(i)}
            className={`p-5 transition-all ${activeModel === i ? 'border-blue-500/50 bg-blue-500/10' : ''}`}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">{m.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{m.version}</p>
              </div>
              {getStatusBadge(m.status)}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'ROC AUC', value: m.rocAuc.toFixed(3), good: m.rocAuc >= 0.9 },
                { label: 'F1 Score', value: m.f1Score.toFixed(3), good: m.f1Score >= 0.85 },
                { label: 'Precision', value: m.precision.toFixed(3), good: m.precision >= 0.85 },
                { label: 'Recall', value: m.recall.toFixed(3), good: m.recall >= 0.85 },
              ].map(kv => (
                <div key={kv.label} className="p-2 rounded-lg bg-white/5">
                  <p className="text-[10px] text-gray-500">{kv.label}</p>
                  <p className={`text-sm font-bold font-mono ${kv.good ? 'text-emerald-400' : 'text-amber-400'}`}>{kv.value}</p>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-gray-500 mt-3">Trained on {(m.datasetSize / 1000).toFixed(0)}K samples · {m.trainedOn}</p>
          </Card>
        ))}
      </div>

      {/* Tab Nav */}
      <div className="flex bg-gray-900 border border-white/10 rounded-xl p-1 w-fit gap-1">
        {[
          { id: 'metrics', label: '📊 Performance Metrics' },
          { id: 'governance', label: '📋 Model Registry' },
          { id: 'smote', label: '⚖️ Class Balancing (SMOTE)' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'metrics' && (
        <div className="space-y-6">
          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <MetricCard label="ROC AUC"    value={model.rocAuc.toFixed(3)}    icon={<Activity size={20} />}  iconColor="text-blue-400"    changeType="positive" change="Target ≥ 0.90 ✓" />
            <MetricCard label="KS Statistic" value={model.ksStatistic.toFixed(3)} icon={<TrendingUp size={20} />} iconColor="text-purple-400" changeType="positive" change="Strong separation" />
            <MetricCard label="Precision"  value={model.precision.toFixed(3)}  icon={<CheckCircle size={20} />} iconColor="text-emerald-400" changeType="positive" change="Low false positives" />
            <MetricCard label="Recall"     value={model.recall.toFixed(3)}     icon={<Activity size={20} />}  iconColor="text-amber-400"   changeType="positive" change="High sensitivity" />
            <MetricCard label="F1 Score"   value={model.f1Score.toFixed(3)}    icon={<Brain size={20} />}     iconColor="text-indigo-400"  changeType="positive" change="Balanced metric" />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* ROC */}
            <Card>
              <CardHeader title="ROC Curve" subtitle={`AUC = ${model.rocAuc} — ${model.name}`} icon={<Activity size={14} />} />
              <div className="p-5 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ROC_CURVE_DATA} margin={{ top: 4, right: 8, left: -20, bottom: 16 }}>
                    <defs>
                      <linearGradient id="gRoc2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="fpr" tick={{ fill: '#6b7280', fontSize: 9 }} tickFormatter={v => v.toFixed(1)} label={{ value: 'False Positive Rate', position: 'insideBottom', fill: '#6b7280', fontSize: 10, dy: 14 }} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 9 }} label={{ value: 'True Positive Rate', angle: -90, fill: '#6b7280', fontSize: 10, dx: -14 }} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area type="monotone" dataKey="tpr" name="TPR" stroke="#6366f1" strokeWidth={2.5} fill="url(#gRoc2)" dot={false} />
                    <Area type="monotone" dataKey="fpr" name="Random" stroke="#374151" strokeWidth={1} fill="none" strokeDasharray="4 4" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* PR Curve */}
            <Card>
              <CardHeader title="Precision-Recall Curve" subtitle={`F1 = ${model.f1Score} — ${model.name}`} icon={<TrendingUp size={14} />} />
              <div className="p-5 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={PR_CURVE_DATA} margin={{ top: 4, right: 8, left: -20, bottom: 16 }}>
                    <defs>
                      <linearGradient id="gPr2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="recall" tick={{ fill: '#6b7280', fontSize: 9 }} tickFormatter={v => Number(v).toFixed(1)} label={{ value: 'Recall', position: 'insideBottom', fill: '#6b7280', fontSize: 10, dy: 14 }} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 9 }} domain={[0.4, 1]} label={{ value: 'Precision', angle: -90, fill: '#6b7280', fontSize: 10, dx: -14 }} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area type="monotone" dataKey="precision" name="Precision" stroke="#10b981" strokeWidth={2.5} fill="url(#gPr2)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Confusion Matrix + Radar + Feature Importance */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Confusion matrix */}
            <Card>
              <CardHeader title="Confusion Matrix" subtitle={model.name} icon={<Brain size={14} />} />
              <div className="p-5">
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { label: 'True Negative',  value: tn, bg: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400', desc: 'Correctly identified non-default' },
                    { label: 'False Positive', value: fp, bg: 'bg-red-500/20 border-red-500/30 text-red-400', desc: 'Non-default predicted as default' },
                    { label: 'False Negative', value: fn, bg: 'bg-amber-500/20 border-amber-500/30 text-amber-400', desc: 'Default predicted as non-default' },
                    { label: 'True Positive',  value: tp, bg: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400', desc: 'Correctly identified default' },
                  ].map(cell => (
                    <div key={cell.label} className={`p-4 rounded-xl border ${cell.bg} text-center`}>
                      <p className="text-xl font-bold font-mono">{cell.value.toLocaleString()}</p>
                      <p className="text-[10px] font-semibold mt-1">{cell.label}</p>
                      <p className="text-[9px] opacity-70 mt-0.5 leading-tight">{cell.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    { label: 'Accuracy',    value: `${((tn + tp) / total * 100).toFixed(1)}%` },
                    { label: 'Specificity', value: `${(tn / (tn + fp) * 100).toFixed(1)}%` },
                    { label: 'Sensitivity', value: `${(tp / (tp + fn) * 100).toFixed(1)}%` },
                    { label: 'Total Samples', value: total.toLocaleString() },
                  ].map(m => (
                    <div key={m.label} className="flex justify-between py-1.5 border-b border-white/10">
                      <span className="text-gray-400">{m.label}</span>
                      <span className="text-white font-mono font-semibold">{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Model comparison radar */}
            <Card>
              <CardHeader title="Model Comparison" subtitle="All models on key metrics" icon={<Brain size={14} />} />
              <div className="p-5 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#1f2937" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 9 }} />
                    <Radar dataKey="XGBoost"   stroke="#3b82f6" fill="#3b82f6"  fillOpacity={0.15} />
                    <Radar dataKey="Logistic"  stroke="#10b981" fill="#10b981"  fillOpacity={0.15} />
                    <Radar dataKey="Isolation" stroke="#f59e0b" fill="#f59e0b"  fillOpacity={0.15} />
                    <Legend wrapperStyle={{ fontSize: '10px', color: '#9ca3af' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Feature Importance */}
            <Card>
              <CardHeader title="Feature Importance (SHAP)" subtitle="XGBoost global feature attribution" icon={<TrendingUp size={14} />} />
              <div className="p-5 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={FEATURE_IMPORTANCE} layout="vertical" margin={{ top: 4, right: 40, left: 10, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 9 }} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                    <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 9 }} width={100} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: any) => [`${(Number(v) * 100).toFixed(1)}%`, 'Importance']} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {FEATURE_IMPORTANCE.map((entry, i) => <Cell key={i} fill={entry.fill as string} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'governance' && (
        <div className="space-y-6">
          {MODEL_REGISTRY.map(reg => (
            <Card key={reg.id}>
              <CardHeader
                title={reg.modelName}
                subtitle={`${reg.version} · Deployed ${reg.deploymentDate}`}
                icon={<Archive size={14} />}
                action={getStatusBadge(reg.status)}
              />
              <div className="p-5 grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Overview */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Overview</p>
                  <div className="space-y-2">
                    {[
                      { label: 'Model ID',       value: reg.id, mono: true },
                      { label: 'Purpose',        value: reg.purpose },
                      { label: 'Training Date',  value: reg.trainingDate },
                      { label: 'Deploy Date',    value: reg.deploymentDate },
                      { label: 'Dataset',        value: reg.datasetUsed },
                      { label: 'Dataset Size',   value: `${(reg.datasetSize / 1000).toFixed(0)}K samples` },
                      { label: 'Approver',       value: reg.governanceApprover },
                    ].map(r => (
                      <div key={r.label} className="flex items-start justify-between py-1.5 border-b border-white/10 gap-3">
                        <span className="text-xs text-gray-500 flex-shrink-0">{r.label}</span>
                        <span className={`text-xs text-white text-right ${r.mono ? 'font-mono' : ''}`}>{r.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hyperparameters */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Hyperparameters</p>
                  <div className="space-y-1.5">
                    {Object.entries(reg.hyperparameters).map(([k, v]) => (
                      <div key={k} className="flex justify-between py-1.5 px-3 rounded-lg bg-white/5">
                        <span className="text-xs font-mono text-blue-400">{k}</span>
                        <span className="text-xs font-mono text-white">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Validation Metrics */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Validation Metrics</p>
                  <div className="space-y-3">
                    {Object.entries(reg.validationMetrics).map(([k, v]) => (
                      <div key={k}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-400 capitalize">{k.replace(/_/g, ' ')}</span>
                          <span className="text-white font-mono font-bold">{v.toFixed(3)}</span>
                        </div>
                        <div className="w-full bg-gray-800 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${v >= 0.9 ? 'bg-emerald-500' : v >= 0.8 ? 'bg-blue-500' : 'bg-amber-500'}`}
                            style={{ width: `${v * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Governance section */}
                  <div className="mt-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <p className="text-xs font-semibold text-blue-400 mb-2">Governance Controls</p>
                    <div className="space-y-1.5">
                      {['Champion-Challenger testing active', 'Monthly PSI monitoring', 'SHAP explanations enabled', 'GDPR compliant logging'].map(c => (
                        <div key={c} className="flex items-center gap-2">
                          <CheckCircle size={10} className="text-emerald-400 flex-shrink-0" />
                          <span className="text-[11px] text-gray-300">{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'smote' && (
        <div className="space-y-6">
          <Card>
            <CardHeader title="SMOTE — Synthetic Minority Oversampling Technique" subtitle="Addressing class imbalance in credit default prediction datasets" icon={<Brain size={14} />} />
            <div className="p-5 grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Before */}
              <div>
                <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 text-xs">Before SMOTE</span>
                  Imbalanced Dataset
                </h4>
                <div className="h-48 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SMOTE_BEFORE} margin={{ top: 4, right: 20, left: -20, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                      <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: any) => [Number(v).toLocaleString(), 'Count']} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {SMOTE_BEFORE.map((e, i) => <Cell key={i} fill={e.fill as string} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between py-2 px-3 rounded-lg bg-white/5">
                    <span className="text-xs text-gray-400">Non-Default (0)</span>
                    <span className="text-xs font-mono text-blue-400">87,420 (87.4%)</span>
                  </div>
                  <div className="flex justify-between py-2 px-3 rounded-lg bg-white/5">
                    <span className="text-xs text-gray-400">Default (1)</span>
                    <span className="text-xs font-mono text-red-400">12,580 (12.6%)</span>
                  </div>
                  <div className="flex justify-between py-2 px-3 rounded-lg bg-red-500/10 border border-red-500/20">
                    <span className="text-xs text-red-400">Imbalance Ratio</span>
                    <span className="text-xs font-mono text-red-400">6.95 : 1</span>
                  </div>
                </div>
              </div>

              {/* After */}
              <div>
                <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-xs">After SMOTE</span>
                  Balanced Dataset
                </h4>
                <div className="h-48 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SMOTE_AFTER} margin={{ top: 4, right: 20, left: -20, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                      <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: any) => [Number(v).toLocaleString(), 'Count']} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {SMOTE_AFTER.map((e, i) => <Cell key={i} fill={e.fill as string} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between py-2 px-3 rounded-lg bg-white/5">
                    <span className="text-xs text-gray-400">Non-Default (0)</span>
                    <span className="text-xs font-mono text-blue-400">87,420 (50%)</span>
                  </div>
                  <div className="flex justify-between py-2 px-3 rounded-lg bg-white/5">
                    <span className="text-xs text-gray-400">Default (1) — Synthetic</span>
                    <span className="text-xs font-mono text-emerald-400">87,420 (50%)</span>
                  </div>
                  <div className="flex justify-between py-2 px-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-xs text-emerald-400">Balance Ratio</span>
                    <span className="text-xs font-mono text-emerald-400">1 : 1 (Perfect)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* SMOTE explanation */}
            <div className="mx-5 mb-5 p-5 rounded-xl bg-white/5 border border-white/10">
              <p className="text-sm font-semibold text-white mb-3">How SMOTE Works</p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { step: '01', title: 'Identify Minority', desc: 'Locate all minority class (default) samples in feature space' },
                  { step: '02', title: 'Find k-Neighbors', desc: 'For each sample, find k=5 nearest minority neighbors using Euclidean distance' },
                  { step: '03', title: 'Synthesise Points', desc: 'Generate synthetic samples along feature space lines between neighbors' },
                  { step: '04', title: 'Augment Dataset', desc: 'Add synthetic samples until target class distribution is achieved (50/50)' },
                ].map(s => (
                  <div key={s.step} className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <span className="text-xs font-bold text-blue-400 font-mono">{s.step}</span>
                    <p className="text-xs font-semibold text-white mt-1">{s.title}</p>
                    <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { metric: 'Recall Improvement',  before: '71.2%', after: '87.3%', positive: true },
                  { metric: 'F1 Score',            before: '0.764', after: '0.882', positive: true },
                  { metric: 'False Negatives',     before: '4,821', after: '2,218', positive: true },
                  { metric: 'Synthetic Samples',   before: '—',     after: '74,840', positive: true },
                ].map(m => (
                  <div key={m.metric} className="p-3 rounded-lg bg-white/5">
                    <p className="text-[10px] text-gray-500">{m.metric}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-400 line-through">{m.before}</span>
                      <span className="text-xs">→</span>
                      <span className="text-xs font-bold text-emerald-400">{m.after}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
