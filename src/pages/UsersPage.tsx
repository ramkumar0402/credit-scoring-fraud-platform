import React, { useState } from 'react';
import { Users, Shield, UserCheck, UserX, Search, Plus, Lock } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, MetricCard } from '../components/ui/Card';
import { getStatusBadge } from '../components/ui/Badge';
import type { User } from '../types';

const ROLE_PERMISSIONS: Record<string, string[]> = {
  Admin: [
    'View all dashboards', 'Submit credit assessments', 'Approve/reject applications',
    'Manage fraud alerts', 'Deploy ML models', 'Manage users', 'Access audit logs',
    'Export reports', 'Modify model thresholds', 'View governance reports',
  ],
  'Risk Manager': [
    'View all dashboards', 'Submit credit assessments', 'Approve/reject applications',
    'Manage fraud alerts', 'View model performance', 'Access audit logs', 'Export reports',
  ],
  Analyst: [
    'View dashboards', 'Submit credit assessments', 'View fraud alerts',
    'View model performance',
  ],
};

const ROLE_COLORS: Record<string, string> = {
  Admin:         'from-purple-500 to-indigo-600',
  'Risk Manager':'from-blue-500 to-cyan-600',
  Analyst:       'from-emerald-500 to-teal-600',
};

export const UsersPage: React.FC = () => {
  const { users, updateUserStatus, currentUser, setNotification } = useStore();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selected, setSelected] = useState<User | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    return matchQ && matchRole;
  });

  const kpis = {
    total: users.length,
    active: users.filter(u => u.status === 'Active').length,
    admins: users.filter(u => u.role === 'Admin').length,
    managers: users.filter(u => u.role === 'Risk Manager').length,
    analysts: users.filter(u => u.role === 'Analyst').length,
  };

  const handleStatusChange = (id: string, status: User['status']) => {
    if (id === currentUser?.id) {
      setNotification({ message: 'Cannot modify your own account status', type: 'error' });
      return;
    }
    updateUserStatus(id, status);
    setNotification({ message: `User status updated to ${status}`, type: status === 'Active' ? 'success' : status === 'Suspended' ? 'error' : 'info' });
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <MetricCard label="Total Users"   value={kpis.total}    icon={<Users size={20} />}     iconColor="text-blue-400" />
        <MetricCard label="Active"        value={kpis.active}   icon={<UserCheck size={20} />} iconColor="text-emerald-400" change={`${Math.round(kpis.active / kpis.total * 100)}% active`} changeType="positive" />
        <MetricCard label="Admins"        value={kpis.admins}   icon={<Shield size={20} />}    iconColor="text-purple-400" />
        <MetricCard label="Risk Managers" value={kpis.managers} icon={<Shield size={20} />}    iconColor="text-blue-400" />
        <MetricCard label="Analysts"      value={kpis.analysts} icon={<UserCheck size={20} />} iconColor="text-emerald-400" />
      </div>

      {/* Role capabilities */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['Admin', 'Risk Manager', 'Analyst'] as const).map(role => (
          <Card key={role} className="p-5">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r ${ROLE_COLORS[role]} mb-4`}>
              <Shield size={12} className="text-white" />
              <span className="text-xs font-bold text-white">{role}</span>
            </div>
            <p className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">Permissions</p>
            <div className="space-y-1.5">
              {ROLE_PERMISSIONS[role].map(perm => (
                <div key={perm} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                  <span className="text-xs text-gray-300">{perm}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-3">{users.filter(u => u.role === role).length} user(s) with this role</p>
          </Card>
        ))}
      </div>

      {/* Filters + search */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-blue-500/50">
          {['All','Admin','Risk Manager','Analyst'].map(r => <option key={r} value={r} className="bg-gray-900">{r}</option>)}
        </select>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600/30 text-sm font-medium transition-colors"
        >
          <Plus size={14} /> Add User
        </button>
      </div>

      {/* Table + detail */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['User','Role','Department','Status','Last Login','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(user => (
                  <tr key={user.id}
                    className={`hover:bg-white/5 transition-colors cursor-pointer ${selected?.id === user.id ? 'bg-blue-500/10' : ''}`}
                    onClick={() => setSelected(user)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${ROLE_COLORS[user.role]} flex items-center justify-center text-xs font-bold text-white flex-shrink-0`}>
                          {user.avatar}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{user.name}</p>
                          <p className="text-[10px] text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        user.role === 'Admin' ? 'text-purple-400 bg-purple-500/20' :
                        user.role === 'Risk Manager' ? 'text-blue-400 bg-blue-500/20' :
                        'text-emerald-400 bg-emerald-500/20'
                      }`}>{user.role}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-300">{user.department}</td>
                    <td className="px-4 py-3">{getStatusBadge(user.status)}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 font-mono whitespace-nowrap">{user.lastLogin.substring(0, 10)}</td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        {user.id !== currentUser?.id && (
                          <>
                            {user.status !== 'Active' && (
                              <button onClick={() => handleStatusChange(user.id, 'Active')}
                                className="p-1.5 rounded-lg hover:bg-emerald-500/20 text-gray-400 hover:text-emerald-400 transition-colors" title="Activate">
                                <UserCheck size={13} />
                              </button>
                            )}
                            {user.status === 'Active' && (
                              <button onClick={() => handleStatusChange(user.id, 'Suspended')}
                                className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors" title="Suspend">
                                <UserX size={13} />
                              </button>
                            )}
                          </>
                        )}
                        {user.id === currentUser?.id && (
                          <span className="text-[10px] text-blue-400 font-medium px-2">You</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* User detail */}
        <Card>
          {selected ? (
            <div>
              <CardHeader title="User Details" subtitle={selected.id} icon={<Users size={14} />}
                action={<button onClick={() => setSelected(null)} className="text-gray-500 hover:text-white text-xs">✕</button>} />
              <div className="p-5 space-y-4">
                {/* Avatar */}
                <div className="flex flex-col items-center py-4">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${ROLE_COLORS[selected.role]} flex items-center justify-center text-xl font-bold text-white mb-3`}>
                    {selected.avatar}
                  </div>
                  <p className="text-sm font-bold text-white">{selected.name}</p>
                  <p className="text-xs text-gray-400">{selected.email}</p>
                  <div className="mt-2 flex items-center gap-2">
                    {getStatusBadge(selected.status)}
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      selected.role === 'Admin' ? 'text-purple-400 bg-purple-500/20' :
                      selected.role === 'Risk Manager' ? 'text-blue-400 bg-blue-500/20' :
                      'text-emerald-400 bg-emerald-500/20'}`}>
                      {selected.role}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="space-y-2">
                  {[
                    { label: 'Department', value: selected.department },
                    { label: 'Last Login',  value: selected.lastLogin },
                    { label: 'User ID',     value: selected.id, mono: true },
                  ].map(r => (
                    <div key={r.label} className="flex items-start justify-between py-2 border-b border-white/10 gap-3">
                      <span className="text-xs text-gray-500 flex-shrink-0">{r.label}</span>
                      <span className={`text-xs text-white text-right ${r.mono ? 'font-mono' : ''}`}>{r.value}</span>
                    </div>
                  ))}
                </div>

                {/* Permissions */}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Permissions</p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {ROLE_PERMISSIONS[selected.role].map(perm => (
                      <div key={perm} className="flex items-center gap-2 p-2 rounded-lg bg-white/5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                        <span className="text-[11px] text-gray-300">{perm}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                {selected.id !== currentUser?.id && (
                  <div className="flex gap-2 pt-2">
                    {selected.status === 'Active' && (
                      <button onClick={() => handleStatusChange(selected.id, 'Suspended')}
                        className="flex-1 py-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-medium hover:bg-red-500/30 transition-colors flex items-center justify-center gap-1">
                        <Lock size={11} /> Suspend
                      </button>
                    )}
                    {selected.status !== 'Active' && (
                      <button onClick={() => handleStatusChange(selected.id, 'Active')}
                        className="flex-1 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-500/30 transition-colors flex items-center justify-center gap-1">
                        <UserCheck size={11} /> Activate
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center min-h-[300px]">
              <Users size={32} className="text-gray-700 mb-3" />
              <p className="text-sm font-medium text-gray-500">Select a user to view details</p>
            </div>
          )}
        </Card>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader title="Add New User" subtitle="Create a new platform account" icon={<Plus size={14} />}
              action={<button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-white">✕</button>} />
            <div className="p-5 space-y-4">
              {[
                { label: 'Full Name', placeholder: 'John Smith', type: 'text' },
                { label: 'Email Address', placeholder: 'j.smith@creditiq.com', type: 'email' },
                { label: 'Department', placeholder: 'Credit Analytics', type: 'text' },
              ].map(f => (
                <div key={f.label}>
                  <label className="text-xs text-gray-400 mb-1.5 block">{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50" />
                </div>
              ))}
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Role</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50">
                  {['Analyst','Risk Manager','Admin'].map(r => <option key={r} value={r} className="bg-gray-900">{r}</option>)}
                </select>
              </div>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <p className="text-xs text-amber-400">⚠️ An email invitation will be sent with temporary credentials.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm transition-colors">
                  Cancel
                </button>
                <button onClick={() => { setShowAddModal(false); setNotification({ message: 'User invitation sent successfully', type: 'success' }); }}
                  className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors">
                  Send Invitation
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
