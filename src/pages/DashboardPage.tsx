import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  FileText, CheckCircle, XCircle, Clock, ShieldAlert, TrendingUp,
  DollarSign, AlertTriangle, Activity, Users
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, MetricCard } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import {
  DASHBOARD_KPIS, SCORE_DISTRIBUTION, RISK_BAND_DATA,
  MONTHLY_DEFAULT_DATA, FRAUD_TREND_DATA, ROC_CURVE_DATA,
  PR_CURVE_DATA, FEATURE_IMPORTANCE
} from '../data/mockData';
import { PortfolioHealth } from '../components/dashboard/PortfolioHealth';
import { FeatureEngineering } from '../components/dashboard/FeatureEngineering';

const TOOLTIP_STYLE = {
  backgroundColor: '#111827',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#e5e7eb',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE} className="p-3 shadow-xl">
      <p className="text-gray-400 text-xs mb-2 font-medium">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }} className="text-xs flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          {p.name}: <span className="font-semibold ml-1">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { applications, fraudAlerts } = useStore();
  const K = DASHBOARD_KPIS;

  const recentApps = applications.slice(0, 6);
  const highAlerts = fraudAlerts.filter(a => a.label === 'High Fraud Risk').slice(0, 5);

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          label="Total Applications"
          value={K.totalApplications.toLocaleString()}
          change="+12.4% vs last month"
          changeType="positive"
          icon={<FileText size={20} />}
          iconColor="text-blue-400"
          gradient="from-blue-600 to-indigo-600"
          subtitle="104K processed"
        />
        <MetricCard
          label="Approved"
          value={K.approved.toLocaleString()}
          change={`${K.approvalRate}% approval rate`}
          changeType="positive"
          icon={<CheckCircle size={20} />}
          iconColor="text-emerald-400"
          gradient="from-emerald-600 to-teal-600"
        />
        <MetricCard
          label="Rejected"
          value={K.rejected.toLocaleString()}
          change="21.1% rejection rate"
          changeType="neutral"
          icon={<XCircle size={20} />}
          iconColor="text-red-400"
          gradient="from-red-600 to-rose-600"
        />
        <MetricCard
          label="Under Review"
          value={K.underReview.toLocaleString()}
          change="Avg 2.3 day review"
          changeType="neutral"
          icon={<Clock size={20} />}
          iconColor="text-amber-400"
          gradient="from-amber-600 to-orange-600"
        />
        <MetricCard
          label="Fraud Alerts"
          value={K.fraudAlerts.toLocaleString()}
          change={`${K.fraudRate}% fraud rate`}
          changeType="negative"
          icon={<ShieldAlert size={20} />}
          iconColor="text-red-400"
          gradient="from-red-600 to-pink-600"
        />
        <MetricCard
          label="Avg Credit Score"
          value={K.avgCreditScore}
          change="+8 pts vs Q3"
          changeType="positive"
          icon={<TrendingUp size={20} />}
          iconColor="text-purple-400"
          gradient="from-purple-600 to-indigo-600"
          subtitle="Medium Risk band"
        />
      </div>

      {/* Secondary KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Portfolio Value', value: '$2.85B', icon: <DollarSign size={18} />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Default Rate', value: `${K.defaultRate}%`, icon: <AlertTriangle size={18} />, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'Active Users', value: '7', icon: <Users size={18} />, color: 'text-purple-400', bg: 'bg-purple-500/10' },
          { label: 'Model Accuracy', value: '93.4%', icon: <Activity size={18} />, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        ].map(k => (
          <Card key={k.label} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">{k.label}</p>
                <p className="text-xl font-bold text-white mt-1">{k.value}</p>
              </div>
              <div className={`p-2.5 rounded-lg ${k.bg} ${k.color}`}>{k.icon}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Credit Score Distribution */}
        <Card className="xl:col-span-2">
          <CardHeader
            title="Credit Score Distribution"
            subtitle="Population spread across score bands (300–850)"
            icon={<BarChart3Icon />}
          />
          <div className="p-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SCORE_DISTRIBUTION} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Customers" radius={[3, 3, 0, 0]}>
                  {SCORE_DISTRIBUTION.map((entry, i) => (
                    <Cell key={i} fill={entry.fill as string} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Risk Band Pie */}
        <Card>
          <CardHeader title="Risk Band Distribution" subtitle="Current portfolio segmentation" icon={<PieIcon />} />
          <div className="p-5 h-64 flex items-center">
            <div className="flex-1 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={RISK_BAND_DATA} cx="45%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {RISK_BAND_DATA.map((entry, i) => (
                      <Cell key={i} fill={entry.fill as string} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 ml-2">
              {RISK_BAND_DATA.map(b => (
                <div key={b.name} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: b.fill as string }} />
                  <div>
                    <p className="text-xs text-gray-300 font-medium">{b.name}</p>
                    <p className="text-[10px] text-gray-500">{(b.value! / 1000).toFixed(1)}K</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly Default Prediction */}
        <Card>
          <CardHeader
            title="Monthly Default Prediction vs Actual"
            subtitle="Model forecasts vs observed default rates (%)"
            icon={<TrendIcon />}
          />
          <div className="p-5 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_DEFAULT_DATA} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                <defs>
                  <linearGradient id="gradPred" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradAct" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} domain={[3, 6]} tickFormatter={v => `${v}%`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
                <Area type="monotone" dataKey="predicted" name="Predicted %" stroke="#3b82f6" fill="url(#gradPred)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="actual" name="Actual %" stroke="#10b981" fill="url(#gradAct)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Fraud Trend */}
        <Card>
          <CardHeader
            title="Fraud Detection Trend"
            subtitle="Monthly fraud alerts detected and resolved"
            icon={<ShieldIcon />}
          />
          <div className="p-5 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={FRAUD_TREND_DATA} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }} />
                <Bar dataKey="alerts" name="Detected" fill="#ef4444" radius={[3, 3, 0, 0]} opacity={0.85} />
                <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[3, 3, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 3: ROC + PR + Feature Importance */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* ROC Curve */}
        <Card>
          <CardHeader title="ROC Curve — XGBoost" subtitle="AUC = 0.934" icon={<ActivityIcon />} />
          <div className="p-5 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ROC_CURVE_DATA} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
                <defs>
                  <linearGradient id="gradROC" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="fpr" tick={{ fill: '#6b7280', fontSize: 9 }} tickFormatter={v => v.toFixed(1)} label={{ value: 'FPR', position: 'insideBottom', fill: '#6b7280', fontSize: 10, dy: 8 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 9 }} label={{ value: 'TPR', angle: -90, fill: '#6b7280', fontSize: 10, dx: -10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="fpr" stroke="#374151" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Random" />
                <Area type="monotone" dataKey="tpr" stroke="#6366f1" strokeWidth={2} fill="url(#gradROC)" dot={false} name="XGBoost" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* PR Curve */}
        <Card>
          <CardHeader title="Precision–Recall Curve" subtitle="F1 Score = 0.882" icon={<PercentIcon />} />
          <div className="p-5 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PR_CURVE_DATA} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
                <defs>
                  <linearGradient id="gradPR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="recall" tick={{ fill: '#6b7280', fontSize: 9 }} tickFormatter={v => Number(v).toFixed(1)} label={{ value: 'Recall', position: 'insideBottom', fill: '#6b7280', fontSize: 10, dy: 8 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 9 }} domain={[0.4, 1]} label={{ value: 'Precision', angle: -90, fill: '#6b7280', fontSize: 10, dx: -10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="precision" stroke="#10b981" strokeWidth={2} fill="url(#gradPR)" dot={false} name="Precision" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Feature Importance */}
        <Card>
          <CardHeader title="Feature Importance (SHAP)" subtitle="Top predictors by contribution" icon={<BarIcon />} />
          <div className="p-5 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={FEATURE_IMPORTANCE} layout="vertical" margin={{ top: 4, right: 8, left: 10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 9 }} tickFormatter={v => (v * 100).toFixed(0) + '%'} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 9 }} width={100} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Importance" radius={[0, 4, 4, 0]}>
                  {FEATURE_IMPORTANCE.map((entry, i) => (
                    <Cell key={i} fill={entry.fill as string} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Portfolio Health + Feature Engineering */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <PortfolioHealth />
        </div>
        <div className="xl:col-span-2">
          <FeatureEngineering />
        </div>
      </div>

      {/* Bottom tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <Card>
          <CardHeader title="Recent Applications" subtitle="Latest credit assessment submissions" icon={<FileIcon />} />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['ID','Customer','Score','Risk','Recommendation'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentApps.map(app => (
                  <tr key={app.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-400">{app.id}</td>
                    <td className="px-4 py-3 text-xs text-white font-medium">{app.customerName}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold font-mono ${app.creditScore > 750 ? 'text-emerald-400' : app.creditScore >= 650 ? 'text-amber-400' : 'text-red-400'}`}>
                        {app.creditScore}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={app.riskCategory === 'LOW_RISK' ? 'green' : app.riskCategory === 'MEDIUM_RISK' ? 'amber' : 'red'}>
                        {app.riskCategory === 'LOW_RISK' ? 'Low' : app.riskCategory === 'MEDIUM_RISK' ? 'Med' : 'High'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={app.recommendation === 'Approve' ? 'green' : app.recommendation === 'Manual Review' ? 'amber' : 'red'}>
                        {app.recommendation}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* High Fraud Alerts */}
        <Card>
          <CardHeader title="Active Fraud Alerts" subtitle="High-risk transactions requiring immediate review" icon={<AlertIcon />} />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['Alert ID','Customer','Amount','Score','Flags'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {highAlerts.map(alert => (
                  <tr key={alert.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-red-400">{alert.id}</td>
                    <td className="px-4 py-3 text-xs text-white font-medium">{alert.customerName}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-white">${alert.amount.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-800 rounded-full h-1.5 w-16">
                          <div className="h-1.5 rounded-full bg-red-500" style={{ width: `${alert.fraudScore}%` }} />
                        </div>
                        <span className="text-xs font-mono text-red-400">{alert.fraudScore}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="red">{alert.flags.length} flags</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Tiny icon wrappers to avoid import clutter
const BarChart3Icon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="18" y="3" width="4" height="18"/><rect x="10" y="8" width="4" height="13"/><rect x="2" y="13" width="4" height="8"/></svg>;
const PieIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>;
const TrendIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>;
const ShieldIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
const ActivityIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;
const PercentIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>;
const BarIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
const FileIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
const AlertIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
