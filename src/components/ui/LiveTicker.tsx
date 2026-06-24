import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';

interface TickerEvent {
  id: number;
  type: 'fraud' | 'approval' | 'rejection' | 'review';
  message: string;
  time: string;
}

const MESSAGES = {
  fraud:    ['High fraud risk detected — TXN-', 'Suspicious transaction flagged — TXN-', 'Isolation Forest alert — TXN-'],
  approval: ['Credit approved — APP-', 'Application approved — APP-', 'Low risk approval — APP-'],
  rejection:['Application rejected — APP-', 'High risk rejection — APP-', 'Credit denied — APP-'],
  review:   ['Sent for manual review — APP-', 'Risk Manager review required — APP-', 'Borderline risk flagged — APP-'],
};

const COLORS = {
  fraud:    'text-red-400',
  approval: 'text-emerald-400',
  rejection:'text-orange-400',
  review:   'text-amber-400',
};

const rand6 = () => Math.floor(Math.random() * 900000 + 100000).toString();
const types = ['fraud','approval','rejection','review'] as const;

export const LiveTicker: React.FC = () => {
  const [events, setEvents] = useState<TickerEvent[]>([
    { id: 1, type: 'fraud',    message: `High fraud risk detected — TXN-${rand6()}`, time: 'just now' },
    { id: 2, type: 'approval', message: `Credit approved — APP-${rand6()}`,           time: '1s ago' },
    { id: 3, type: 'review',   message: `Manual review required — APP-${rand6()}`,    time: '3s ago' },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      const type = types[Math.floor(Math.random() * types.length)];
      const msgs = MESSAGES[type];
      const msg = msgs[Math.floor(Math.random() * msgs.length)] + rand6();
      setEvents(prev => [
        { id: Date.now(), type, message: msg, time: 'just now' },
        ...prev.slice(0, 4),
      ]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 right-0 h-8 bg-gray-950/95 border-t border-white/10 backdrop-blur-sm z-30 flex items-center overflow-hidden">
      <div className="flex items-center gap-2 px-4 border-r border-white/10 flex-shrink-0 h-full">
        <Activity size={12} className="text-blue-400 animate-pulse" />
        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">LIVE</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="flex items-center gap-6 animate-ticker h-full" style={{ animation: 'none' }}>
          {events.map(ev => (
            <div key={ev.id} className="flex items-center gap-2 whitespace-nowrap px-4">
              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                ev.type === 'fraud' ? 'bg-red-400' :
                ev.type === 'approval' ? 'bg-emerald-400' :
                ev.type === 'rejection' ? 'bg-orange-400' : 'bg-amber-400'
              } animate-pulse`} />
              <span className={`text-[10px] font-medium ${COLORS[ev.type]}`}>{ev.message}</span>
              <span className="text-[10px] text-gray-600">· {ev.time}</span>
              <span className="text-gray-700 ml-2">|</span>
            </div>
          ))}
        </div>
      </div>
      <div className="px-4 border-l border-white/10 flex-shrink-0 h-full flex items-center">
        <span className="text-[10px] text-gray-500">CreditIQ Pro v3.2.1</span>
      </div>
    </div>
  );
};
