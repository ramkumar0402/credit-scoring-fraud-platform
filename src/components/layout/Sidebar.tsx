import React from 'react';
import {
  LayoutDashboard, UserCheck, ShieldAlert, Brain, FileText,
  Users, LogOut, ChevronLeft, ChevronRight, BarChart3
} from 'lucide-react';
import { useStore } from '../../store/useStore';

type Page = 'dashboard' | 'assessment' | 'fraud' | 'models' | 'audit' | 'users';

interface NavItem {
  id: Page;
  label: string;
  icon: React.ReactNode;
  roles: string[];
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard',  label: 'Dashboard',          icon: <LayoutDashboard size={18} />, roles: ['Admin','Risk Manager','Analyst'] },
  { id: 'assessment', label: 'Credit Assessment',  icon: <UserCheck size={18} />,       roles: ['Admin','Risk Manager','Analyst'] },
  { id: 'fraud',      label: 'Fraud Monitoring',   icon: <ShieldAlert size={18} />,     roles: ['Admin','Risk Manager','Analyst'], badge: '12' },
  { id: 'models',     label: 'Model Performance',  icon: <Brain size={18} />,           roles: ['Admin','Risk Manager','Analyst'] },
  { id: 'audit',      label: 'Audit Reports',      icon: <FileText size={18} />,        roles: ['Admin','Risk Manager'] },
  { id: 'users',      label: 'User Management',    icon: <Users size={18} />,           roles: ['Admin'] },
];

export const Sidebar: React.FC = () => {
  const { currentPage, setPage, currentUser, logout, sidebarOpen, setSidebarOpen } = useStore();

  const accessible = NAV_ITEMS.filter(item =>
    currentUser ? item.roles.includes(currentUser.role) : false
  );

  return (
    <aside className={`
      fixed left-0 top-0 h-full z-40
      bg-gray-950 border-r border-white/10
      flex flex-col transition-all duration-300
      ${sidebarOpen ? 'w-64' : 'w-16'}
    `}>
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-white/10 flex-shrink-0">
        {sidebarOpen && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
              <BarChart3 size={16} className="text-white" />
            </div>
            <div>
              <span className="text-sm font-bold text-white tracking-tight">CreditIQ</span>
              <span className="block text-[10px] text-blue-400 font-medium -mt-0.5">Pro Enterprise</span>
            </div>
          </div>
        )}
        {!sidebarOpen && (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto">
            <BarChart3 size={16} className="text-white" />
          </div>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="ml-auto p-1 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
        >
          {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      {/* Live indicator */}
      {sidebarOpen && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
          <span className="text-xs text-emerald-400 font-medium">Systems Operational</span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {accessible.map(item => {
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
                transition-all duration-150 group relative
                ${active
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent'}
              `}
              title={!sidebarOpen ? item.label : undefined}
            >
              <span className={`flex-shrink-0 ${active ? 'text-blue-400' : 'text-gray-400 group-hover:text-white'}`}>
                {item.icon}
              </span>
              {sidebarOpen && (
                <>
                  <span className="text-sm font-medium flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] bg-red-500 text-white rounded-full px-1.5 py-0.5 font-bold">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              {!sidebarOpen && item.badge && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* System stats mini */}
      {sidebarOpen && (
        <div className="mx-3 mb-3 p-3 rounded-lg bg-white/5 border border-white/10 space-y-2">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">System Status</p>
          <div className="space-y-1.5">
            {[
              { label: 'API Latency', value: '42ms', color: 'bg-emerald-400' },
              { label: 'ML Engine',   value: 'v3.2.1', color: 'bg-blue-400' },
              { label: 'Uptime',      value: '99.98%', color: 'bg-purple-400' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${s.color}`} />
                  <span className="text-[11px] text-gray-400">{s.label}</span>
                </div>
                <span className="text-[11px] text-white font-mono font-medium">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User */}
      <div className="border-t border-white/10 p-3">
        {sidebarOpen ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {currentUser?.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{currentUser?.name}</p>
              <p className="text-[10px] text-blue-400">{currentUser?.role}</p>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full flex items-center justify-center p-1.5 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
          >
            <LogOut size={16} />
          </button>
        )}
      </div>
    </aside>
  );
};
