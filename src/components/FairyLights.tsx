import React from 'react';

const FAIRY_BULBS = [
  { x: 60, y: 20, color: '#FDE68A', delay: '0s' },
  { x: 145, y: 27, color: '#67E8F9', delay: '0.6s' },
  { x: 235, y: 23, color: '#FB7185', delay: '1.2s' },
  { x: 325, y: 14, color: '#6EE7B7', delay: '0.3s' },
  { x: 425, y: 24, color: '#FDE68A', delay: '1.7s' },
  { x: 525, y: 27, color: '#FB7185', delay: '0.9s' },
  { x: 625, y: 18, color: '#67E8F9', delay: '1.4s' },
  { x: 720, y: 13, color: '#FDE68A', delay: '0.2s' },
  { x: 820, y: 23, color: '#6EE7B7', delay: '1.1s' },
  { x: 920, y: 27, color: '#FB7185', delay: '0.5s' },
  { x: 1020, y: 17, color: '#67E8F9', delay: '1.8s' },
  { x: 1120, y: 15, color: '#FDE68A', delay: '0.8s' },
  { x: 1220, y: 25, color: '#6EE7B7', delay: '1.5s' },
  { x: 1320, y: 25, color: '#FB7185', delay: '0.4s' },
  { x: 1395, y: 17, color: '#67E8F9', delay: '1.0s' },
];

export const FairyLights: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  if (!enabled) return null;

  return (
    <svg
      viewBox="0 0 1440 48"
      preserveAspectRatio="none"
      className="pointer-events-none fixed top-0 left-0 z-10 w-full h-10 sm:h-12 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <filter id="bulb-glow" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M0 10 Q 180 35 360 12 T 720 13 T 1080 12 T 1440 16"
        fill="none"
        stroke="rgba(148, 163, 184, 0.35)"
        strokeWidth="1.4"
      />
      {FAIRY_BULBS.map((b, i) => (
        <g key={i} className="animate-fairy" style={{ animationDelay: b.delay }}>
          <circle
            cx={b.x}
            cy={b.y}
            r="7"
            fill={b.color}
            fillOpacity="0.22"
            filter="url(#bulb-glow)"
          />
          <circle
            cx={b.x}
            cy={b.y}
            r="3"
            fill={b.color}
            filter="url(#bulb-glow)"
          />
        </g>
      ))}
    </svg>
  );
};
