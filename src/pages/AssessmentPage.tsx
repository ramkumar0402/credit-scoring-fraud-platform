import React, { useState } from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import { UserCheck, Send, RotateCcw, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge, getRiskBadge, getRecommendationBadge } from '../components/ui/Badge';
import { GaugeChart } from '../components/ui/GaugeChart';
import type { CreditApplication, ShapFactor } from '../types';

interface FormState {
  customerName: string; age: string; income: string; employmentStatus: string;
  creditUtilization: string; existingLoans: string; debtToIncomeRatio: string;
  creditAccounts: string; paymentHistory: string; delinquencyCount: string;
  creditAge: string; avgMonthlySpend: string; transactionFrequency: string;
}

const DEFAULT_FORM: FormState = {
  customerName:'John Smith', age:'35', income:'75000', employmentStatus:'Full-time',
  creditUtilization:'28', existingLoans:'2', debtToIncomeRatio:'22', creditAccounts:'5',
  paymentHistory:'92', delinquencyCount:'0', creditAge:'8', avgMonthlySpend:'3200', transactionFrequency:'45',
};

const EMPLOYMENT_OPTIONS = ['Full-time','Part-time','Self-employed','Unemployed','Retired','Contract'];

const computeScore = (f: FormState): { score: number; pod: number; shap: ShapFactor[] } => {
  const util = Number(f.creditUtilization);
  const payHist = Number(f.paymentHistory);
  const delinq = Number(f.delinquencyCount);
  const dti = Number(f.debtToIncomeRatio);
  const age = Number(f.creditAge);
  const income = Number(f.income);
  const loans = Number(f.existingLoans);
  const accounts = Number(f.creditAccounts);
  const emp = f.employmentStatus;

  let score = 580;
  // Payment history (35%)
  score += (payHist - 70) * 1.8;
  // Credit utilization (30%)
  score += util < 10 ? 60 : util < 30 ? 40 : util < 50 ? 0 : util < 75 ? -40 : -80;
  // Credit age (15%)
  score += age > 10 ? 60 : age > 5 ? 35 : age > 2 ? 10 : -20;
  // Delinquencies (10%)
  score -= delinq * 30;
  // DTI (10%)
  score += dti < 20 ? 30 : dti < 35 ? 15 : dti < 50 ? 0 : -25;
  // Income bonus
  score += income > 150000 ? 30 : income > 80000 ? 15 : income > 40000 ? 0 : -20;
  // Employment
  score += emp === 'Full-time' ? 20 : emp === 'Part-time' ? 5 : emp === 'Self-employed' ? 10 : emp === 'Retired' ? 15 : emp === 'Contract' ? 5 : -30;
  // Existing loans
  score -= loans > 5 ? 30 : loans > 3 ? 15 : 0;
  // Accounts diversity
  score += accounts > 8 ? 20 : accounts > 4 ? 10 : 0;

  score = Math.max(300, Math.min(850, Math.round(score)));
  const pod = Math.max(0.01, Math.min(0.99, (850 - score) / 600));

  const shap: ShapFactor[] = [
    { feature: 'Payment History',    impact: Number(((payHist - 70) * 0.45).toFixed(1)), direction: payHist > 70 ? 'positive' : 'negative', description: `${payHist}% on-time payment rate` },
    { feature: 'Credit Utilization', impact: Number(((30 - util) * 0.38).toFixed(1)),     direction: util < 30 ? 'positive' : 'negative',  description: `${util}% utilization (optimal <30%)` },
    { feature: 'Delinquency Count',  impact: Number((delinq * -4.5).toFixed(1)),           direction: delinq === 0 ? 'positive' : 'negative', description: `${delinq} missed payments recorded` },
    { feature: 'Debt-to-Income',     impact: Number(((35 - dti) * 0.3).toFixed(1)),        direction: dti < 35 ? 'positive' : 'negative',    description: `DTI ratio ${dti}%` },
    { feature: 'Credit Age',         impact: Number(((age - 3) * 1.2).toFixed(1)),          direction: age > 3 ? 'positive' : 'negative',      description: `${age} years of credit history` },
    { feature: 'Income',             impact: Number(((income - 50000) / 8000).toFixed(1)), direction: income > 50000 ? 'positive' : 'negative', description: `Annual income $${income.toLocaleString()}` },
  ];
  return { score, pod, shap };
};

export const AssessmentPage: React.FC = () => {
  const { addApplication, setNotification } = useStore();
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [result, setResult] = useState<CreditApplication | null>(null);
  const [loading, setLoading] = useState(false);
  const [showShap, setShowShap] = useState(true);
  const [activeTab, setActiveTab] = useState<'form' | 'result'>('form');

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    const { score, pod, shap } = computeScore(form);
    const category = score > 750 ? 'LOW_RISK' : score >= 650 ? 'MEDIUM_RISK' : 'HIGH_RISK';
    const rec = score > 750 ? 'Approve' : score >= 650 ? 'Manual Review' : 'Reject';
    const app: CreditApplication = {
      id: `APP-${Date.now()}`,
      customerId: `CUST-${Math.floor(Math.random() * 90000 + 10000)}`,
      customerName: form.customerName,
      age: Number(form.age),
      income: Number(form.income),
      employmentStatus: form.employmentStatus,
      creditUtilization: Number(form.creditUtilization),
      existingLoans: Number(form.existingLoans),
      debtToIncomeRatio: Number(form.debtToIncomeRatio),
      creditAccounts: Number(form.creditAccounts),
      paymentHistory: Number(form.paymentHistory),
      delinquencyCount: Number(form.delinquencyCount),
      creditAge: Number(form.creditAge),
      avgMonthlySpend: Number(form.avgMonthlySpend),
      transactionFrequency: Number(form.transactionFrequency),
      creditScore: score,
      probabilityOfDefault: pod,
      riskCategory: category,
      recommendation: rec,
      submittedAt: new Date().toISOString(),
      status: rec === 'Approve' ? 'Approved' : rec === 'Reject' ? 'Rejected' : 'Under Review',
      shapFactors: shap,
    };
    setResult(app);
    addApplication(app);
    setActiveTab('result');
    setLoading(false);
    setNotification({ message: `Assessment complete — Score: ${score} | ${rec}`, type: rec === 'Approve' ? 'success' : rec === 'Reject' ? 'error' : 'warning' });
  };

  const radarData = result ? [
    { subject: 'Payment', value: result.paymentHistory, fullMark: 100 },
    { subject: 'Utilization', value: 100 - result.creditUtilization, fullMark: 100 },
    { subject: 'Credit Age', value: Math.min(100, result.creditAge * 5), fullMark: 100 },
    { subject: 'Income', value: Math.min(100, result.income / 2500), fullMark: 100 },
    { subject: 'Accounts', value: Math.min(100, result.creditAccounts * 8), fullMark: 100 },
    { subject: 'DTI Score', value: Math.max(0, 100 - result.debtToIncomeRatio * 1.5), fullMark: 100 },
  ] : [];

  const InputField = ({ label, field, type = 'number', min, max, step, suffix, tooltip }: {
    label: string; field: keyof FormState; type?: string; min?: number; max?: number; step?: number; suffix?: string; tooltip?: string;
  }) => (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-medium text-gray-400 mb-1.5">
        {label}
        {suffix && <span className="text-gray-600">({suffix})</span>}
        {tooltip && <span className="text-gray-600 cursor-help" title={tooltip}><Info size={11} /></span>}
      </label>
      <input
        type={type}
        value={form[field]}
        onChange={set(field)}
        min={min} max={max} step={step}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:bg-white/8 transition-all"
        required
      />
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Tab switcher */}
      <div className="flex items-center gap-2 bg-gray-900/80 border border-white/10 rounded-xl p-1 w-fit">
        {(['form', 'result'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25' : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab === 'form' ? '📋 Input Form' : '📊 Assessment Result'}
          </button>
        ))}
      </div>

      {activeTab === 'form' && (
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Personal Info */}
            <Card>
              <CardHeader title="Personal Information" subtitle="Applicant demographic data" icon={<UserCheck size={14} />} />
              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-400 mb-1.5 block">Full Name</label>
                  <input type="text" value={form.customerName} onChange={set('customerName')}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all" required />
                </div>
                <InputField label="Age" field="age" min={18} max={100} tooltip="Applicant age in years" />
                <InputField label="Annual Income" field="income" min={0} suffix="USD" tooltip="Gross annual income before taxes" />
                <div>
                  <label className="text-xs font-medium text-gray-400 mb-1.5 block">Employment Status</label>
                  <select value={form.employmentStatus} onChange={set('employmentStatus')}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all">
                    {EMPLOYMENT_OPTIONS.map(o => <option key={o} value={o} className="bg-gray-900">{o}</option>)}
                  </select>
                </div>
                <InputField label="Avg Monthly Spend" field="avgMonthlySpend" min={0} suffix="USD" />
                <InputField label="Transaction Frequency" field="transactionFrequency" min={0} suffix="per month" />
              </div>
            </Card>

            {/* Credit History */}
            <Card>
              <CardHeader title="Credit History" subtitle="Historical creditworthiness indicators" icon={<CreditIcon />} />
              <div className="p-5 space-y-4">
                <InputField label="Credit Utilization" field="creditUtilization" min={0} max={100} suffix="%" tooltip="Outstanding balance / credit limit" />
                <div>
                  <label className="text-xs font-medium text-gray-400 mb-1.5 flex items-center justify-between">
                    <span>Credit Utilization</span>
                    <span className="text-white font-semibold">{form.creditUtilization}%</span>
                  </label>
                  <input type="range" min={0} max={100} value={form.creditUtilization}
                    onChange={set('creditUtilization')}
                    className="w-full accent-blue-500" />
                  <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
                    <span>0%</span><span>Optimal &lt;30%</span><span>100%</span>
                  </div>
                </div>
                <InputField label="Payment History" field="paymentHistory" min={0} max={100} suffix="%" tooltip="Percentage of on-time payments" />
                <div>
                  <label className="text-xs font-medium text-gray-400 mb-1.5 flex items-center justify-between">
                    <span>Payment History</span>
                    <span className={`font-semibold ${Number(form.paymentHistory) > 80 ? 'text-emerald-400' : Number(form.paymentHistory) > 60 ? 'text-amber-400' : 'text-red-400'}`}>
                      {form.paymentHistory}%
                    </span>
                  </label>
                  <input type="range" min={0} max={100} value={form.paymentHistory}
                    onChange={set('paymentHistory')}
                    className="w-full accent-emerald-500" />
                </div>
                <InputField label="Delinquency Count" field="delinquencyCount" min={0} max={50} tooltip="Number of missed payments in history" />
                <InputField label="Credit Age" field="creditAge" min={0} max={50} suffix="years" />
                <InputField label="Credit Accounts" field="creditAccounts" min={1} max={30} tooltip="Total number of active credit accounts" />
              </div>
            </Card>

            {/* Debt Profile */}
            <Card>
              <CardHeader title="Debt Profile" subtitle="Loan and debt burden analysis" icon={<DebtIcon />} />
              <div className="p-5 space-y-4">
                <InputField label="Existing Loans" field="existingLoans" min={0} max={20} tooltip="Number of active loan accounts" />
                <InputField label="Debt-to-Income Ratio" field="debtToIncomeRatio" min={0} max={100} suffix="%" tooltip="Total monthly debt / gross monthly income" />
                <div>
                  <label className="text-xs font-medium text-gray-400 mb-1.5 flex items-center justify-between">
                    <span>DTI Ratio</span>
                    <span className={`font-semibold ${Number(form.debtToIncomeRatio) < 35 ? 'text-emerald-400' : Number(form.debtToIncomeRatio) < 50 ? 'text-amber-400' : 'text-red-400'}`}>
                      {form.debtToIncomeRatio}%
                    </span>
                  </label>
                  <input type="range" min={0} max={100} value={form.debtToIncomeRatio}
                    onChange={set('debtToIncomeRatio')}
                    className="w-full accent-purple-500" />
                  <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
                    <span>Excellent</span><span>Caution &gt;35%</span><span>High Risk</span>
                  </div>
                </div>

                {/* Feature Engineering Preview */}
                <div className="mt-6 pt-4 border-t border-white/10">
                  <p className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">Auto-Engineered Features</p>
                  <div className="space-y-2">
                    {[
                      { label: 'Loan Burden Index', value: (Number(form.existingLoans) / Math.max(1, Number(form.income) / 10000)).toFixed(2) },
                      { label: 'Credit Diversity', value: `${form.creditAccounts} products` },
                      { label: 'Spending Stability', value: 'Computed' },
                      { label: 'Missed Payment Ratio', value: `${(Number(form.delinquencyCount) / Math.max(1, Number(form.creditAge) * 12) * 100).toFixed(1)}%` },
                    ].map(f => (
                      <div key={f.label} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-white/5">
                        <span className="text-[11px] text-gray-400">{f.label}</span>
                        <span className="text-[11px] font-mono text-blue-400">{f.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div className="px-5 pb-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => setForm(DEFAULT_FORM)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 text-sm transition-all"
                >
                  <RotateCcw size={14} /> Reset
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-blue-500/25 disabled:opacity-60"
                >
                  {loading ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analysing...</>
                  ) : (
                    <><Send size={14} /> Run Assessment</>
                  )}
                </button>
              </div>
            </Card>
          </div>
        </form>
      )}

      {activeTab === 'result' && result && (
        <div className="space-y-6">
          {/* Score Hero */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Gauge */}
            <Card className="flex flex-col items-center p-6">
              <h3 className="text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">Credit Score</h3>
              <GaugeChart value={result.creditScore} size={220} />
              <div className="flex items-center gap-3 mt-4">
                {getRiskBadge(result.riskCategory)}
                {getRecommendationBadge(result.recommendation)}
              </div>
              <div className="w-full mt-6 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Probability of Default</span>
                  <span className={`font-bold font-mono ${result.probabilityOfDefault > 0.4 ? 'text-red-400' : result.probabilityOfDefault > 0.2 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {(result.probabilityOfDefault * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${result.probabilityOfDefault > 0.4 ? 'bg-red-500' : result.probabilityOfDefault > 0.2 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${result.probabilityOfDefault * 100}%` }}
                  />
                </div>
              </div>
            </Card>

            {/* Radar chart */}
            <Card>
              <CardHeader title="Credit Profile Radar" subtitle="Multi-dimensional risk assessment" icon={<RadarIcon />} />
              <div className="p-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#374151" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                    <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Decision panel */}
            <Card className={`border-2 ${result.recommendation === 'Approve' ? 'border-emerald-500/40 bg-emerald-500/5' : result.recommendation === 'Reject' ? 'border-red-500/40 bg-red-500/5' : 'border-amber-500/40 bg-amber-500/5'}`}>
              <div className="p-6 flex flex-col h-full">
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-3xl">{result.recommendation === 'Approve' ? '✅' : result.recommendation === 'Reject' ? '❌' : '⚠️'}</span>
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Decision</p>
                    <p className={`text-xl font-bold ${result.recommendation === 'Approve' ? 'text-emerald-400' : result.recommendation === 'Reject' ? 'text-red-400' : 'text-amber-400'}`}>
                      {result.recommendation}
                    </p>
                  </div>
                </div>
                <div className="space-y-3 flex-1">
                  {[
                    { label: 'Application ID',  value: result.id, mono: true },
                    { label: 'Customer',        value: result.customerName },
                    { label: 'Credit Score',    value: result.creditScore.toString(), mono: true },
                    { label: 'Risk Category',   value: result.riskCategory.replace('_', ' ') },
                    { label: 'Default Prob.',   value: `${(result.probabilityOfDefault * 100).toFixed(1)}%`, mono: true },
                    { label: 'Model Version',   value: 'XGBoost v3.2.1', mono: true },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between py-2 border-b border-white/10">
                      <span className="text-xs text-gray-400">{row.label}</span>
                      <span className={`text-xs font-semibold text-white ${row.mono ? 'font-mono' : ''}`}>{row.value}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setActiveTab('form')}
                  className="mt-4 w-full py-2.5 rounded-lg border border-white/20 text-sm text-gray-300 hover:bg-white/10 transition-all"
                >
                  New Assessment
                </button>
              </div>
            </Card>
          </div>

          {/* SHAP Explainability */}
          <Card>
            <CardHeader
              title="SHAP — Explainable AI Decision Breakdown"
              subtitle="How each feature contributed to the credit decision"
              icon={<ShapIcon />}
              action={
                <button onClick={() => setShowShap(!showShap)} className="text-gray-400 hover:text-white">
                  {showShap ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              }
            />
            {showShap && (
              <div className="p-5 grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* SHAP bar chart */}
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.shapFactors} layout="vertical" margin={{ top: 4, right: 60, left: 10, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
                      <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 9 }} />
                      <YAxis type="category" dataKey="feature" tick={{ fill: '#9ca3af', fontSize: 9 }} width={100} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                        labelStyle={{ color: '#9ca3af' }}
                      />
                      <Bar dataKey="impact" name="SHAP Impact" radius={[0, 4, 4, 0]}>
                        {result.shapFactors.map((f, i) => (
                          <Cell key={i} fill={f.direction === 'positive' ? '#10b981' : '#ef4444'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Factor cards */}
                <div className="space-y-2">
                  {result.shapFactors.map((f, i) => (
                    <div key={i} className={`flex items-center gap-3 p-3 rounded-lg ${f.direction === 'positive' ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                      <span className={`text-lg flex-shrink-0 ${f.direction === 'positive' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {f.direction === 'positive' ? '↑' : '↓'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white">{f.feature}</p>
                        <p className="text-[11px] text-gray-400 truncate">{f.description}</p>
                      </div>
                      <span className={`text-xs font-bold font-mono flex-shrink-0 ${f.direction === 'positive' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {f.impact > 0 ? '+' : ''}{f.impact.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Recent Applications Table */}
          <Card>
            <CardHeader title="Assessment History" subtitle="Previously submitted credit applications" icon={<HistoryIcon />} />
            <HistoryTable />
          </Card>
        </div>
      )}

      {activeTab === 'result' && !result && (
        <Card className="p-16 flex flex-col items-center justify-center text-center">
          <span className="text-6xl mb-4">📊</span>
          <h3 className="text-lg font-semibold text-white mb-2">No Assessment Yet</h3>
          <p className="text-sm text-gray-400 mb-6">Fill out the form and run an assessment to see results here.</p>
          <button onClick={() => setActiveTab('form')}
            className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors">
            Go to Form
          </button>
        </Card>
      )}
    </div>
  );
};

const HistoryTable: React.FC = () => {
  const { applications } = useStore();
  const recent = applications.slice(0, 10);
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/10">
            {['ID','Customer','Score','PD','Risk','Recommendation','Submitted'].map(h => (
              <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {recent.map(app => (
            <tr key={app.id} className="hover:bg-white/5 transition-colors">
              <td className="px-4 py-3 text-xs font-mono text-gray-400">{app.id}</td>
              <td className="px-4 py-3 text-xs text-white font-medium">{app.customerName}</td>
              <td className="px-4 py-3 text-xs font-bold font-mono">
                <span className={app.creditScore > 750 ? 'text-emerald-400' : app.creditScore >= 650 ? 'text-amber-400' : 'text-red-400'}>
                  {app.creditScore}
                </span>
              </td>
              <td className="px-4 py-3 text-xs font-mono text-gray-300">{(app.probabilityOfDefault * 100).toFixed(1)}%</td>
              <td className="px-4 py-3"><Badge variant={app.riskCategory === 'LOW_RISK' ? 'green' : app.riskCategory === 'MEDIUM_RISK' ? 'amber' : 'red'}>{app.riskCategory.replace('_',' ')}</Badge></td>
              <td className="px-4 py-3"><Badge variant={app.recommendation === 'Approve' ? 'green' : app.recommendation === 'Manual Review' ? 'amber' : 'red'}>{app.recommendation}</Badge></td>
              <td className="px-4 py-3 text-xs text-gray-500">{app.submittedAt.substring(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Micro icons
const CreditIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>;
const DebtIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>;
const RadarIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>;
const ShapIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77"/></svg>;
const HistoryIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
