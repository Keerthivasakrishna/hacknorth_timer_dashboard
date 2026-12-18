import React from 'react';

interface PolarSceneProps {
  showMountains: boolean;
  showPineTrees: boolean;
  showHomesAndGifts: boolean;
}

interface TreeBulb {
  cx: number;
  cy: number;
  color: string;
  delay: string;
  r?: number;
}

const LEFT_TREE_MAIN_BULBS: TreeBulb[] = [
  { cx: 64, cy: 62, color: '#ffca3a', delay: '0s', r: 3.1 },
  { cx: 52, cy: 84, color: '#ff595e', delay: '0.4s', r: 2.9 },
  { cx: 74, cy: 92, color: '#38bdf8', delay: '0.9s', r: 3.0 },
  { cx: 44, cy: 118, color: '#34d399', delay: '1.3s', r: 3.1 },
  { cx: 65, cy: 124, color: '#f472b6', delay: '0.2s', r: 3.0 },
  { cx: 84, cy: 132, color: '#ffca3a', delay: '1.6s', r: 2.9 },
  { cx: 36, cy: 155, color: '#38bdf8', delay: '0.7s', r: 3.2 },
  { cx: 58, cy: 162, color: '#ff595e', delay: '1.1s', r: 3.1 },
  { cx: 80, cy: 166, color: '#34d399', delay: '1.8s', r: 3.0 },
  { cx: 95, cy: 174, color: '#ffca3a', delay: '0.5s', r: 2.8 },
];

const LEFT_TREE_SMALL_BULBS: TreeBulb[] = [
  { cx: 146, cy: 112, color: '#38bdf8', delay: '0.3s', r: 2.6 },
  { cx: 136, cy: 134, color: '#ffca3a', delay: '1.0s', r: 2.6 },
  { cx: 155, cy: 142, color: '#ff595e', delay: '1.5s', r: 2.6 },
  { cx: 129, cy: 166, color: '#34d399', delay: '0.6s', r: 2.7 },
  { cx: 152, cy: 170, color: '#f472b6', delay: '1.2s', r: 2.7 },
];

const RIGHT_TREE_MAIN_BULBS: TreeBulb[] = [
  { cx: 126, cy: 62, color: '#ffca3a', delay: '0.2s', r: 3.1 },
  { cx: 115, cy: 86, color: '#38bdf8', delay: '0.8s', r: 3.0 },
  { cx: 138, cy: 94, color: '#ff595e', delay: '1.4s', r: 2.9 },
  { cx: 106, cy: 120, color: '#f472b6', delay: '0.5s', r: 3.1 },
  { cx: 128, cy: 126, color: '#34d399', delay: '1.1s', r: 3.0 },
  { cx: 146, cy: 134, color: '#ffca3a', delay: '1.7s', r: 2.9 },
  { cx: 96, cy: 158, color: '#ff595e', delay: '0.1s', r: 3.2 },
  { cx: 120, cy: 164, color: '#38bdf8', delay: '0.9s', r: 3.1 },
  { cx: 142, cy: 168, color: '#ffca3a', delay: '1.3s', r: 3.0 },
  { cx: 156, cy: 176, color: '#34d399', delay: '0.6s', r: 2.8 },
];

const RIGHT_TREE_SMALL_BULBS: TreeBulb[] = [
  { cx: 46, cy: 116, color: '#ffca3a', delay: '0.4s', r: 2.6 },
  { cx: 36, cy: 138, color: '#38bdf8', delay: '1.2s', r: 2.6 },
  { cx: 56, cy: 146, color: '#ff595e', delay: '0.7s', r: 2.6 },
  { cx: 32, cy: 170, color: '#34d399', delay: '1.5s', r: 2.7 },
  { cx: 54, cy: 174, color: '#f472b6', delay: '0.2s', r: 2.7 },
];

function renderPineTree(
  cx: number,
  topY: number,
  baseY: number,
  halfW: number,
  bulbs: TreeBulb[],
  gradId: string
) {
  const h = baseY - topY;
  const t1 = topY + h * 0.34;
  const t2 = topY + h * 0.64;

  return (
    <g>
      {/* Subtle trunk */}
      <rect
        x={cx - 5}
        y={baseY - 4}
        width={10}
        height={18}
        rx={2}
        fill="#1e1512"
      />
      {/* Bottom tier */}
      <polygon
        points={`${cx},${topY + h * 0.38} ${cx - halfW},${baseY} ${cx + halfW},${baseY}`}
        fill={`url(#${gradId})`}
        stroke="rgba(56,189,248,0.22)"
        strokeWidth="1.2"
      />
      {/* Middle tier */}
      <polygon
        points={`${cx},${topY + h * 0.16} ${cx - halfW * 0.78},${t2} ${cx + halfW * 0.78},${t2}`}
        fill={`url(#${gradId})`}
        stroke="rgba(56,189,248,0.26)"
        strokeWidth="1.2"
      />
      {/* Top tier */}
      <polygon
        points={`${cx},${topY} ${cx - halfW * 0.52},${t1} ${cx + halfW * 0.52},${t1}`}
        fill={`url(#${gradId})`}
        stroke="rgba(125,211,252,0.34)"
        strokeWidth="1.2"
      />
      {/* Snow dusting at top tip */}
      <polygon
        points={`${cx},${topY} ${cx - halfW * 0.22},${topY + h * 0.13} ${cx},${topY + h * 0.1} ${cx + halfW * 0.22},${topY + h * 0.13}`}
        fill="rgba(224,242,254,0.75)"
      />
      {/* Glowing star topper */}
      <circle cx={cx} cy={topY - 3} r={6} fill="rgba(253,224,71,0.35)" />
      <polygon
        points={`${cx},${topY - 10} ${cx + 2.2},${topY - 4.2} ${cx + 8},${topY - 4.2} ${cx + 3.4},${topY - 0.8} ${cx + 5},${topY + 5} ${cx},${topY + 1.8} ${cx - 5},${topY + 5} ${cx - 3.4},${topY - 0.8} ${cx - 8},${topY - 4.2} ${cx - 2.2},${topY - 4.2}`}
        fill="#fde047"
      />

      {/* Blinking Fairy Lights */}
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle
            cx={b.cx}
            cy={b.cy}
            r={(b.r ?? 3) * 2.4}
            fill={b.color}
            opacity="0.28"
            className="animate-tree-blink"
            style={{ animationDelay: b.delay }}
          />
          <circle
            cx={b.cx}
            cy={b.cy}
            r={b.r ?? 3}
            fill={b.color}
            className="animate-tree-blink"
            style={{ animationDelay: b.delay }}
          />
        </g>
      ))}
    </g>
  );
}

function renderGiftBox(
  x: number,
  y: number,
  w: number,
  h: number,
  boxColor: string,
  ribbonColor: string
) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={3}
        fill={boxColor}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
      />
      {/* Vertical ribbon */}
      <rect x={x + w * 0.42} y={y} width={w * 0.16} height={h} fill={ribbonColor} />
      {/* Horizontal ribbon */}
      <rect x={x} y={y + h * 0.4} width={w} height={h * 0.16} fill={ribbonColor} />
      {/* Top bow */}
      <ellipse
        cx={x + w * 0.38}
        cy={y - 2}
        rx={4.5}
        ry={2.8}
        transform={`rotate(-18 ${x + w * 0.38} ${y - 2})`}
        fill={ribbonColor}
      />
      <ellipse
        cx={x + w * 0.62}
        cy={y - 2}
        rx={4.5}
        ry={2.8}
        transform={`rotate(18 ${x + w * 0.62} ${y - 2})`}
        fill={ribbonColor}
      />
    </g>
  );
}

export const PolarSceneProps: React.FC<PolarSceneProps> = ({
  showMountains,
  showPineTrees,
  showHomesAndGifts,
}) => {
  if (!showMountains && !showPineTrees && !showHomesAndGifts) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* 1. Layered Glacial Polar Mountains (Bottom 34% — dark valley kept clear in center) */}
      {showMountains && (
        <svg
          viewBox="0 0 1920 420"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-[clamp(180px,33dvh,390px)]"
        >
          <defs>
            <linearGradient id="mtnBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b2442" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#041022" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0e2c4f" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#041224" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="mtnFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#12365c" stopOpacity="0.96" />
              <stop offset="45%" stopColor="#081d34" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#030c18" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="mtnMist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
              <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#041022" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Back Ridge (Distant Misty Peaks) */}
          <path
            d="M0,255 L170,138 L355,215 L540,118 L745,235 L960,258 L1175,228 L1380,108 L1580,210 L1765,132 L1920,225 L1920,420 L0,420 Z"
            fill="url(#mtnBack)"
          />
          <path
            d="M0,255 L170,138 L355,215 L540,118 L745,235 L960,258 L1175,228 L1380,108 L1580,210 L1765,132 L1920,225"
            fill="none"
            stroke="rgba(45,212,191,0.22)"
            strokeWidth="2"
          />

          {/* Atmospheric Mist Band */}
          <rect x="0" y="180" width="1920" height="120" fill="url(#mtnMist)" />

          {/* Mid Ridge (Glacial Foothills keeping wide dark center valley) */}
          <path
            d="M0,285 L125,212 L290,268 L455,186 L645,288 L960,312 L1275,285 L1465,182 L1645,264 L1815,204 L1920,275 L1920,420 L0,420 Z"
            fill="url(#mtnMid)"
          />
          <path
            d="M0,285 L125,212 L290,268 L455,186 L645,288 L960,312 L1275,285 L1465,182 L1645,264 L1815,204 L1920,275"
            fill="none"
            stroke="rgba(56,189,248,0.28)"
            strokeWidth="1.8"
          />

          {/* Foreground Moonlit Snowdrift Slope */}
          <path
            d="M0,308 Q260,282 520,330 Q960,378 1400,330 Q1660,282 1920,308 L1920,420 L0,420 Z"
            fill="url(#mtnFront)"
          />
          <path
            d="M0,308 Q260,282 520,330 Q960,378 1400,330 Q1660,282 1920,308"
            fill="none"
            stroke="rgba(186,230,253,0.32)"
            strokeWidth="2"
          />
        </svg>
      )}

      {/* 2. Left Flank: Blinking Pine Trees + Cozy Cottage + Wrapped Gifts */}
      {(showPineTrees || showHomesAndGifts) && (
        <svg
          viewBox="0 0 320 220"
          className="absolute bottom-[clamp(36px,4.8dvh,54px)] left-1 sm:left-4 w-[clamp(165px,21vw,300px)] h-auto overflow-visible"
        >
          <defs>
            <linearGradient id="pineGradL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#123d59" />
              <stop offset="100%" stopColor="#071a2d" />
            </linearGradient>
          </defs>

          {showPineTrees && (
            <>
              {renderPineTree(62, 30, 195, 44, LEFT_TREE_MAIN_BULBS, 'pineGradL')}
              {renderPineTree(145, 84, 196, 30, LEFT_TREE_SMALL_BULBS, 'pineGradL')}
            </>
          )}

          {showHomesAndGifts && (
            <g transform={showPineTrees ? 'translate(162, 114)' : 'translate(22, 114)'}>
              {/* Chimney & Smoke */}
              <rect x="64" y="6" width="11" height="22" rx="1.5" fill="#334155" />
              <circle
                cx="69"
                cy="1"
                r="4"
                fill="rgba(226,232,240,0.5)"
                className="animate-smoke-rise"
              />
              <circle
                cx="72"
                cy="-6"
                r="5.5"
                fill="rgba(226,232,240,0.35)"
                className="animate-smoke-rise"
                style={{ animationDelay: '1.5s' }}
              />

              {/* Cottage Body */}
              <rect
                x="14"
                y="34"
                width="68"
                height="48"
                rx="3"
                fill="#291a16"
                stroke="rgba(148,163,184,0.22)"
                strokeWidth="1.2"
              />
              {/* Warm Snow-Covered Roof */}
              <polygon points="4,36 48,6 92,36" fill="#0f2942" />
              <path
                d="M2,36 L48,4 L94,36 Q86,42 78,37 L48,13 L18,37 Q10,42 2,36 Z"
                fill="#e0f2fe"
              />
              {/* Door */}
              <rect x="24" y="54" width="14" height="28" rx="2" fill="#451a03" />
              <circle cx="35" cy="68" r="1.3" fill="#fbbf24" />
              {/* Glowing Amber Windows + Snow Halo */}
              <ellipse
                cx="59"
                cy="62"
                rx="22"
                ry="16"
                fill="rgba(251,191,36,0.18)"
              />
              <rect
                x="47"
                y="49"
                width="24"
                height="20"
                rx="2.5"
                fill="#fbbf24"
                stroke="#fde68a"
                strokeWidth="1.4"
              />
              <line x1="59" y1="49" x2="59" y2="69" stroke="#78350f" strokeWidth="1.5" />
              <line x1="47" y1="59" x2="71" y2="59" stroke="#78350f" strokeWidth="1.5" />

              {/* Gifts by the Door */}
              {renderGiftBox(-6, 66, 18, 16, '#e11d48', '#fde047')}
              {renderGiftBox(86, 68, 16, 14, '#0284c7', '#f8fafc')}
              {renderGiftBox(99, 72, 13, 10, '#d97706', '#fef08a')}
            </g>
          )}
        </svg>
      )}

      {/* 3. Right Flank: Blinking Pine Trees + Cozy Cottage + Wrapped Gifts */}
      {(showPineTrees || showHomesAndGifts) && (
        <svg
          viewBox="0 0 320 220"
          className="absolute bottom-[clamp(36px,4.8dvh,54px)] right-1 sm:right-4 w-[clamp(165px,21vw,300px)] h-auto overflow-visible"
        >
          <defs>
            <linearGradient id="pineGradR" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#123d59" />
              <stop offset="100%" stopColor="#071a2d" />
            </linearGradient>
          </defs>

          {showHomesAndGifts && (
            <g transform={showPineTrees ? 'translate(8, 114)' : 'translate(190, 114)'}>
              {/* Chimney & Smoke */}
              <rect x="20" y="6" width="11" height="22" rx="1.5" fill="#334155" />
              <circle
                cx="25"
                cy="1"
                r="4"
                fill="rgba(226,232,240,0.5)"
                className="animate-smoke-rise"
                style={{ animationDelay: '0.8s' }}
              />
              <circle
                cx="28"
                cy="-6"
                r="5.5"
                fill="rgba(226,232,240,0.35)"
                className="animate-smoke-rise"
                style={{ animationDelay: '2.4s' }}
              />

              {/* Cottage Body */}
              <rect
                x="14"
                y="34"
                width="68"
                height="48"
                rx="3"
                fill="#291a16"
                stroke="rgba(148,163,184,0.22)"
                strokeWidth="1.2"
              />
              {/* Warm Snow-Covered Roof */}
              <polygon points="4,36 48,6 92,36" fill="#0f2942" />
              <path
                d="M2,36 L48,4 L94,36 Q86,42 78,37 L48,13 L18,37 Q10,42 2,36 Z"
                fill="#e0f2fe"
              />
              {/* Door */}
              <rect x="58" y="54" width="14" height="28" rx="2" fill="#451a03" />
              <circle cx="61" cy="68" r="1.3" fill="#fbbf24" />
              {/* Glowing Amber Window + Snow Halo */}
              <ellipse
                cx="35"
                cy="62"
                rx="22"
                ry="16"
                fill="rgba(251,191,36,0.18)"
              />
              <rect
                x="23"
                y="49"
                width="24"
                height="20"
                rx="2.5"
                fill="#fbbf24"
                stroke="#fde68a"
                strokeWidth="1.4"
              />
              <line x1="35" y1="49" x2="35" y2="69" stroke="#78350f" strokeWidth="1.5" />
              <line x1="23" y1="59" x2="47" y2="59" stroke="#78350f" strokeWidth="1.5" />

              {/* Gifts */}
              {renderGiftBox(-10, 68, 17, 14, '#0284c7', '#fef08a')}
              {renderGiftBox(84, 65, 19, 17, '#e11d48', '#f8fafc')}
              {renderGiftBox(100, 71, 13, 11, '#10b981', '#fde047')}
            </g>
          )}

          {showPineTrees && (
            <g transform="translate(132, 0)">
              {renderPineTree(45, 88, 196, 30, RIGHT_TREE_SMALL_BULBS, 'pineGradR')}
              {renderPineTree(126, 30, 195, 44, RIGHT_TREE_MAIN_BULBS, 'pineGradR')}
            </g>
          )}
        </svg>
      )}
    </div>
  );
};
