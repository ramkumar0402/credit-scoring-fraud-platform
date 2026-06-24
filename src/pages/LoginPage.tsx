import React, { useState } from 'react';
import { BarChart3, Shield, Eye, EyeOff, AlertCircle, Lock, Mail, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';

const DEMO_CREDENTIALS = [
  { email: 'a.chen@creditiq.com',       role: 'Admin',        color: 'from-purple-500 to-indigo-600' },
  { email: 'm.williams@creditiq.com',   role: 'Risk Manager', color: 'from-blue-500 to-cyan-600' },
  { email: 'p.sharma@creditiq.com',     role: 'Analyst',      color: 'from-emerald-500 to-teal-600' },
];

export const LoginPage: React.FC = () => {
  const { login } = useStore();
  const [email, setEmail] = useState('a.chen@creditiq.com');
  const [password, setPassword] = useState('demo1234');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const ok = login(email, password);
    if (!ok) setError('Invalid credentials or account inactive.');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-gray-900 via-blue-950/40 to-indigo-950/30 p-12 border-r border-white/10 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-indigo-600/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-white/5" />
        </div>

        {/* Logo */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <BarChart3 size={24} className="text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-white">CreditIQ Pro</span>
              <span className="block text-sm text-blue-400">Enterprise Platform</span>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Enterprise Credit Risk<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              & Fraud Intelligence
            </span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed mb-12">
            Powered by XGBoost, Isolation Forest, and SHAP — the same technology trusted by leading financial institutions worldwide.
          </p>
        </div>

        {/* Feature pills */}
        <div className="relative space-y-4">
          {[
            { icon: <Shield size={18} />, title: 'Real-time Fraud Detection', desc: 'Isolation Forest anomaly detection at 42ms latency', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
            { icon: <BarChart3 size={18} />, title: 'Credit Risk Scoring', desc: 'XGBoost model with 93.4% ROC AUC performance', color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { icon: <Zap size={18} />, title: 'Explainable AI', desc: 'SHAP-powered decision transparency and audit trails', color: 'text-purple-400', bg: 'bg-purple-500/10' },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
              <div className={`p-2 rounded-lg ${f.bg} ${f.color}`}>{f.icon}</div>
              <div>
                <p className="text-sm font-semibold text-white">{f.title}</p>
                <p className="text-xs text-gray-400">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="relative grid grid-cols-3 gap-4 mt-8">
          {[
            { label: 'Applications', value: '104K+' },
            { label: 'ROC AUC', value: '93.4%' },
            { label: 'Uptime', value: '99.98%' },
          ].map(s => (
            <div key={s.label} className="text-center p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <BarChart3 size={20} className="text-white" />
            </div>
            <span className="text-lg font-bold text-white">CreditIQ Pro</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
            <p className="text-gray-400 text-sm">Sign in to access the risk platform</p>
          </div>

          {/* Demo quick access */}
          <div className="mb-6">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Quick Access — Demo Accounts</p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_CREDENTIALS.map(c => (
                <button
                  key={c.email}
                  onClick={() => setEmail(c.email)}
                  className={`p-2.5 rounded-lg bg-gradient-to-br ${c.color} opacity-90 hover:opacity-100 transition-opacity text-center`}
                >
                  <p className="text-xs font-bold text-white">{c.role}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/8 transition-all"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/8 transition-all"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-[11px] text-gray-600 mt-1.5">Use any password for demo accounts</p>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
                <p className="text-xs text-red-400">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all duration-200 disabled:opacity-60 shadow-lg shadow-blue-500/25"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-xs text-gray-500 text-center">
              🔒 Protected by JWT authentication with role-based access control
            </p>
          </div>

          <p className="text-center text-xs text-gray-600 mt-6">
            CreditIQ Pro v3.2 · © 2024 Enterprise Risk Analytics Division
          </p>
        </div>
      </div>
    </div>
  );
};
