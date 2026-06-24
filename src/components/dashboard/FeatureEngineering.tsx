import React from 'react';
import { Card, CardHeader } from '../ui/Card';
import { Zap } from 'lucide-react';

const FEATURES = [
  {
    name: 'Transaction Velocity',
    formula: 'COUNT(transactions) WHERE timestamp > NOW() - 24h',
    value: '47 txns / 24h',
    impact: 'high',
    description: 'Unusually high transaction velocity correlates with fraud patterns and synthetic identity fraud.',
  },
  {
    name: 'Spend Deviation',
    formula: '(current_spend - avg_spend) / std_dev(spend)',
    value: '+2.3σ above mean',
    impact: 'high',
    description: 'Z-score deviation from 90-day spending average. Spikes indicate unusual financial behavior.',
  },
  {
    name: 'Credit Utilization Ratio',
    formula: 'outstanding_balance / credit_limit',
    value: '28% (Optimal)',
    impact: 'critical',
    description: 'Key credit health indicator. Optimal below 30%. Critical above 75%.',
  },
  {
    name: 'Debt-to-Income Ratio',
    formula: 'total_monthly_debt / gross_monthly_income',
    value: '22% (Low Risk)',
    impact: 'critical',
    description: 'Fundamental affordability metric. DTI > 43% typically triggers review.',
  },
  {
    name: 'Account Age',
    formula: 'DATEDIFF(NOW(), account_open_date) / 365',
    value: '8.2 years',
    impact: 'medium',
    description: 'Longer credit history signals financial stability and reduces risk.',
  },
  {
    name: 'Missed Payment Ratio',
    formula: 'missed_payments / total_payments_due',
    value: '0.03% (Excellent)',
    impact: 'critical',
    description: 'Strong predictor of future default. Any missed payment significantly elevates risk.',
  },
  {
    name: 'Loan Burden Index',
    formula: 'SUM(existing_loan_balances) / annual_income',
    value: '0.21 (Low Burden)',
    impact: 'medium',
    description: 'Ratio of outstanding loan obligations to income. Above 2.0 indicates high burden.',
  },
  {
    name: 'Fraud Exposure Score',
    formula: 'Isolation Forest anomaly score × velocity_factor',
    value: '12/100 (Normal)',
    impact: 'high',
    description: 'Composite fraud risk derived from Isolation Forest output and behavioral patterns.',
  },
  {
    name: 'Spending Stability Index',
    formula: '1 - (std_dev(monthly_spend) / mean(monthly_spend))',
    value: '0.82 (Stable)',
    impact: 'medium',
    description: 'Coefficient of variation of monthly spend. Higher stability correlates with lower risk.',
  },
  {
    name: 'Payment Consistency Score',
    formula: 'on_time_payments / total_payment_events',
    value: '92% (Strong)',
    impact: 'critical',
    description: 'Regularity and timeliness of repayments across all credit products.',
  },
  {
    name: 'Recent Inquiry Count',
    formula: 'COUNT(hard_inquiries) WHERE date > NOW() - 180d',
    value: '2 inquiries',
    impact: 'medium',
    description: 'Hard inquiries in last 6 months. More than 5 indicates credit-seeking behavior.',
  },
  {
    name: 'Credit Diversity Score',
    formula: 'COUNT(DISTINCT credit_product_types)',
    value: '5 product types',
    impact: 'low',
    description: 'Mix of revolving, installment, mortgage, and other credit products.',
  },
];

const IMPACT_COLORS: Record<string, string> = {
  critical: 'text-red-400 bg-red-500/10 border-red-500/30',
  high:     'text-amber-400 bg-amber-500/10 border-amber-500/30',
  medium:   'text-blue-400 bg-blue-500/10 border-blue-500/30',
  low:      'text-gray-400 bg-gray-500/10 border-gray-500/30',
};

export const FeatureEngineering: React.FC = () => (
  <Card>
    <CardHeader
      title="Feature Engineering Engine"
      subtitle="Auto-computed behavioural features for credit risk assessment"
      icon={<Zap size={14} />}
    />
    <div className="p-5">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {FEATURES.map(f => (
          <div key={f.name} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
            <div className="flex items-start justify-between gap-2 mb-2">
              <p className="text-xs font-bold text-white leading-tight">{f.name}</p>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${IMPACT_COLORS[f.impact]}`}>
                {f.impact.toUpperCase()}
              </span>
            </div>
            <div className="mb-2 p-2 rounded-lg bg-gray-900/80 font-mono text-[10px] text-blue-300 break-all">
              {f.formula}
            </div>
            <p className="text-xs font-semibold text-emerald-400 mb-1">→ {f.value}</p>
            <p className="text-[11px] text-gray-400 leading-relaxed">{f.description}</p>
          </div>
        ))}
      </div>
    </div>
  </Card>
);
