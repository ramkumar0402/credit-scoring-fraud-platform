import React from 'react';
import { Card, CardHeader } from '../ui/Card';
import { TrendingUp } from 'lucide-react';

const HEALTH_METRICS = [
  { label: 'Portfolio Quality Score', value: 78, max: 100, color: 'bg-blue-500', description: 'Composite risk quality index' },
  { label: 'Approval Rate',           value: 64, max: 100, color: 'bg-emerald-500', description: '64.3% auto-approved' },
  { label: 'Fraud Containment',       value: 92, max: 100, color: 'bg-purple-500', description: '92% of fraud detected' },
  { label: 'Model Confidence',        value: 93, max: 100, color: 'bg-indigo-500', description: 'XGBoost AUC 93.4%' },
  { label: 'Default Rate Control',    value: 86, max: 100, color: 'bg-amber-500', description: 'Below 5% threshold ✓' },
  { label: 'Review Queue Health',     value: 71, max: 100, color: 'bg-cyan-500', description: '2.3 avg days SLA' },
];

const PORTFOLIO_BANDS = [
  { label: 'Prime (720+)',      pct: 38.2, value: '$1.09B', color: 'bg-blue-500' },
  { label: 'Near-Prime (660–719)', pct: 28.7, value: '$817M', color: 'bg-indigo-500' },
  { label: 'Sub-Prime (620–659)', pct: 18.4, value: '$524M', color: 'bg-amber-500' },
  { label: 'Deep Sub-Prime (<620)', pct: 14.7, value: '$418M', color: 'bg-red-500' },
];

export const PortfolioHealth: React.FC = () => (
  <Card>
    <CardHeader title="Portfolio Health Monitor" subtitle="Real-time risk quality indicators" icon={<TrendingUp size={14} />} />
    <div className="p-5 space-y-5">
      {/* Health metrics */}
      <div className="space-y-3">
        {HEALTH_METRICS.map(m => (
          <div key={m.label}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-400">{m.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500">{m.description}</span>
                <span className="text-xs font-bold font-mono text-white">{m.value}%</span>
              </div>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${m.color} transition-all duration-500`}
                style={{ width: `${m.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Portfolio bands */}
      <div className="pt-4 border-t border-white/10">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Portfolio Band Distribution</p>
        <div className="flex w-full h-4 rounded-full overflow-hidden gap-0.5 mb-3">
          {PORTFOLIO_BANDS.map(b => (
            <div key={b.label} className={`${b.color} h-full`} style={{ width: `${b.pct}%` }} title={`${b.label}: ${b.pct}%`} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {PORTFOLIO_BANDS.map(b => (
            <div key={b.label} className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${b.color} flex-shrink-0`} />
              <div>
                <p className="text-[10px] text-gray-400">{b.label}</p>
                <p className="text-[10px] font-semibold text-white">{b.value} ({b.pct}%)</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </Card>
);
