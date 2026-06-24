import React from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useStore } from '../../store/useStore';

const ICONS = {
  success: <CheckCircle size={16} className="text-emerald-400" />,
  error:   <AlertCircle size={16} className="text-red-400" />,
  warning: <AlertTriangle size={16} className="text-amber-400" />,
  info:    <Info size={16} className="text-blue-400" />,
};

const STYLES = {
  success: 'bg-emerald-500/10 border-emerald-500/30',
  error:   'bg-red-500/10 border-red-500/30',
  warning: 'bg-amber-500/10 border-amber-500/30',
  info:    'bg-blue-500/10 border-blue-500/30',
};

export const Notification: React.FC = () => {
  const { notification, setNotification } = useStore();
  if (!notification) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-sm shadow-2xl max-w-sm ${STYLES[notification.type]}`}>
        {ICONS[notification.type]}
        <p className="text-sm text-white flex-1">{notification.message}</p>
        <button onClick={() => setNotification(null)} className="text-gray-400 hover:text-white ml-2">
          <X size={14} />
        </button>
      </div>
    </div>
  );
};
