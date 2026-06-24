import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  hover?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', glass, hover, onClick }) => (
  <div onClick={onClick} className={`
    rounded-xl border border-white/10 
    ${glass ? 'bg-white/5 backdrop-blur-sm' : 'bg-gray-900/80'}
    ${hover ? 'hover:border-blue-500/40 hover:bg-gray-800/90 transition-all duration-200 cursor-pointer' : ''}
    ${className}
  `}>
    {children}
  </div>
);

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ title, subtitle, icon, action, className = '' }) => (
  <div className={`flex items-center justify-between p-5 border-b border-white/10 ${className}`}>
    <div className="flex items-center gap-3">
      {icon && <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">{icon}</div>}
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {action && <div>{action}</div>}
  </div>
);

interface MetricCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  iconColor?: string;
  gradient?: string;
  subtitle?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label, value, change, changeType = 'neutral', icon, iconColor = 'text-blue-400', gradient, subtitle
}) => (
  <Card className="p-5 relative overflow-hidden">
    {gradient && <div className={`absolute inset-0 opacity-5 bg-gradient-to-br ${gradient}`} />}
    <div className="relative flex items-start justify-between">
      <div className="flex-1">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-white mt-1.5">{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        {change && (
          <p className={`text-xs font-medium mt-2 flex items-center gap-1 ${
            changeType === 'positive' ? 'text-emerald-400' :
            changeType === 'negative' ? 'text-red-400' : 'text-gray-400'
          }`}>
            <span>{changeType === 'positive' ? '↑' : changeType === 'negative' ? '↓' : '→'}</span>
            {change}
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl bg-white/5 ${iconColor}`}>
        {icon}
      </div>
    </div>
  </Card>
);
