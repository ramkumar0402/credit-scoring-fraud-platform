import React from 'react';

interface GaugeChartProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  size?: number;
  strokeWidth?: number;
  showTicks?: boolean;
}

export const GaugeChart: React.FC<GaugeChartProps> = ({
  value, min = 300, max = 850, label, size = 200, strokeWidth = 18, showTicks = true,
}) => {
  const radius = (size - strokeWidth * 2) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const startAngle = 210;
  const totalAngle = 300;

  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const angle = startAngle + pct * totalAngle;

  const polarToCartesian = (angleDeg: number, r: number) => {
    const rad = (angleDeg - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const arcPath = (startDeg: number, endDeg: number, r: number) => {
    const s = polarToCartesian(startDeg, r);
    const e = polarToCartesian(endDeg, r);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  };

  const getColor = () => {
    if (value > 750) return '#10b981';
    if (value >= 650) return '#f59e0b';
    return '#ef4444';
  };

  const getGradientId = `gauge-${value}`;
  const needlePt = polarToCartesian(angle, radius - strokeWidth / 2);

  // Tick marks
  const ticks = showTicks
    ? [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(t => {
        const a = startAngle + t * totalAngle;
        const inner = polarToCartesian(a, radius - strokeWidth - 4);
        const outer = polarToCartesian(a, radius - strokeWidth + 4);
        return { inner, outer, a: t };
      })
    : [];

  return (
    <svg width={size} height={size * 0.75} viewBox={`0 0 ${size} ${size * 0.75}`} className="overflow-visible">
      <defs>
        <linearGradient id={getGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="40%" stopColor="#f59e0b" />
          <stop offset="75%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>

      {/* Background track */}
      <path
        d={arcPath(startAngle, startAngle + totalAngle, radius)}
        fill="none"
        stroke="#1f2937"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      {/* Gradient track */}
      <path
        d={arcPath(startAngle, startAngle + totalAngle, radius)}
        fill="none"
        stroke={`url(#${getGradientId})`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        opacity={0.2}
      />

      {/* Value arc */}
      <path
        d={arcPath(startAngle, angle, radius)}
        fill="none"
        stroke={getColor()}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 6px ${getColor()}80)` }}
      />

      {/* Tick marks */}
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={t.inner.x} y1={t.inner.y}
          x2={t.outer.x} y2={t.outer.y}
          stroke="#374151"
          strokeWidth={1.5}
        />
      ))}

      {/* Needle dot */}
      <circle cx={needlePt.x} cy={needlePt.y} r={4} fill={getColor()} style={{ filter: `drop-shadow(0 0 4px ${getColor()})` }} />

      {/* Center value */}
      <text x={cx} y={cy - 2} textAnchor="middle" fill="white" fontSize={size * 0.18} fontWeight="700" fontFamily="Inter">
        {value}
      </text>
      {label && (
        <text x={cx} y={cy + size * 0.12} textAnchor="middle" fill="#9ca3af" fontSize={size * 0.07} fontFamily="Inter">
          {label}
        </text>
      )}
    </svg>
  );
};
