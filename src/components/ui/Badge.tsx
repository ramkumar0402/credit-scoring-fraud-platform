import React from 'react';

type Variant = 'green' | 'amber' | 'red' | 'blue' | 'purple' | 'gray' | 'cyan' | 'indigo';

const VARIANTS: Record<Variant, string> = {
  green:  'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  amber:  'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  red:    'bg-red-500/20 text-red-400 border border-red-500/30',
  blue:   'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  purple: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
  gray:   'bg-gray-500/20 text-gray-400 border border-gray-500/30',
  cyan:   'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30',
  indigo: 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30',
};

interface BadgeProps {
  variant: Variant;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ variant, children, className = '', dot }) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${VARIANTS[variant]} ${className}`}>
    {dot && <span className={`w-1.5 h-1.5 rounded-full ${variant === 'green' ? 'bg-emerald-400' : variant === 'amber' ? 'bg-amber-400' : variant === 'red' ? 'bg-red-400' : 'bg-blue-400'} animate-pulse`} />}
    {children}
  </span>
);

export const getRiskBadge = (category: string) => {
  if (category === 'LOW_RISK') return <Badge variant="green" dot>Low Risk</Badge>;
  if (category === 'MEDIUM_RISK') return <Badge variant="amber" dot>Medium Risk</Badge>;
  return <Badge variant="red" dot>High Risk</Badge>;
};

export const getRecommendationBadge = (rec: string) => {
  if (rec === 'Approve') return <Badge variant="green">Approve</Badge>;
  if (rec === 'Manual Review') return <Badge variant="amber">Manual Review</Badge>;
  return <Badge variant="red">Reject</Badge>;
};

export const getFraudBadge = (label: string) => {
  if (label === 'Normal') return <Badge variant="green" dot>Normal</Badge>;
  if (label === 'Suspicious') return <Badge variant="amber" dot>Suspicious</Badge>;
  return <Badge variant="red" dot>High Fraud Risk</Badge>;
};

export const getStatusBadge = (status: string) => {
  const map: Record<string, Variant> = {
    Active: 'green', Approved: 'green', Resolved: 'green',
    'False Positive': 'gray', Inactive: 'gray', Deprecated: 'gray',
    'Under Review': 'amber', Investigating: 'amber', Shadow: 'amber', 'Manual Review': 'amber', Pending: 'blue', Suspended: 'red',
    Rejected: 'red', Open: 'red',
  };
  return <Badge variant={map[status] ?? 'gray'}>{status}</Badge>;
};
