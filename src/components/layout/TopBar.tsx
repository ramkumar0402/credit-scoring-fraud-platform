import React, { useState } from 'react';
import { Bell, Search, RefreshCw, ChevronRight } from 'lucide-react';
import { useStore } from '../../store/useStore';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard:  { title: 'Executive Dashboard',       subtitle: 'Real-time portfolio overview and KPI monitoring' },
  assessment: { title: 'Credit Assessment',         subtitle: 'Customer creditworthiness evaluation and scoring' },
  fraud:      { title: 'Fraud Monitoring',          subtitle: 'Real-time transaction fraud detection and alerts' },
  models:     { title: 'Model Performance',         subtitle: 'ML model metrics, governance and validation' },
  audit:      { title: 'Audit Reports',             subtitle: 'Compliance audit trail and governance records' },
  users:      { title: 'User Management',           subtitle: 'Role-based access control and user administration' },
};

export const TopBar: React.FC = () => {
  const { currentPage, currentUser, fraudAlerts } = useStore();
  const [showNotifs, setShowNotifs] = useState(false);
  const info = PAGE_TITLES[currentPage] ?? { title: '', subtitle: '' };
  const openAlerts = fraudAlerts.filter(a => a.status === 'Open').length;
  const now = new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  return (
    <header className="h-16 bg-gray-950/80 backdrop-blur-sm border-b border-white/10 flex items-center px-6 gap-4 sticky top-0 z-30">
      {/* Breadcrumb */}
      <div className="flex-1">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-0.5">
          <span>CreditIQ Pro</span>
          <ChevronRight size={12} />
          <span className="text-gray-400">{info.title}</span>
        </div>
        <p className="text-xs text-gray-500 hidden md:block">{now}</p>
      </div>

      {/* Search */}
      <div className="relative hidden lg:block">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search applications, alerts..."
          className="w-64 bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/8 transition-all"
        />
      </div>

      {/* Refresh */}
      <button className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors" title="Refresh data">
        <RefreshCw size={16} />
      </button>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setShowNotifs(!showNotifs)}
          className="relative p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
        >
          <Bell size={16} />
          {openAlerts > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          )}
        </button>

        {showNotifs && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-gray-900 border border-white/10 rounded-xl shadow-2xl z-50">
            <div className="p-4 border-b border-white/10">
              <h3 className="text-sm font-semibold text-white">Notifications</h3>
              <p className="text-xs text-gray-400">{openAlerts} active fraud alerts</p>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {[
                { msg: 'High fraud risk detected — TXN-882341', time: '2 min ago', type: 'red' },
                { msg: 'Model XGBoost v3.2.1 deployed successfully', time: '1 hr ago', type: 'green' },
                { msg: '3 applications pending manual review', time: '3 hr ago', type: 'amber' },
                { msg: 'Monthly risk report generated', time: '5 hr ago', type: 'blue' },
              ].map((n, i) => (
                <div key={i} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                  <div className="flex items-start gap-3">
                    <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      n.type === 'red' ? 'bg-red-400' : n.type === 'green' ? 'bg-emerald-400' :
                      n.type === 'amber' ? 'bg-amber-400' : 'bg-blue-400'
                    }`} />
                    <div>
                      <p className="text-xs text-gray-300">{n.msg}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">{n.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* User chip */}
      <div className="flex items-center gap-2 pl-2 border-l border-white/10">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
          {currentUser?.avatar}
        </div>
        <div className="hidden md:block">
          <p className="text-xs font-semibold text-white leading-tight">{currentUser?.name.split(' ')[0]}</p>
          <p className="text-[10px] text-blue-400">{currentUser?.role}</p>
        </div>
      </div>
    </header>
  );
};
