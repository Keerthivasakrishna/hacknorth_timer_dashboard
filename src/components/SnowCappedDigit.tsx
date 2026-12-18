import React, { useId } from 'react';
import { DigitStyle } from '../types/stage';

interface SnowCappedDigitProps {
  char: string;
  variant?: DigitStyle;
  className?: string;
}

interface DigitGlyph {
  /** Main digit body path(s) in 100x136 coordinate space */
  body: string;
  /** Optional inner cutout or evenodd rule */
  fillRule?: 'nonzero' | 'evenodd';
  /** Bespoke snow-cap paths molded to top curves, bars, and ledges */
  snowCaps: string[];
  /** Subtle ice-shadow rim under snow caps */
  snowShadows: string[];
  /** Hanging icicle paths for Frosted Icicle mode */
  icicles: string[];
}

/**
 * Geometric auditorium-grade digit glyphs (viewBox 0 0 100 136)
 * with bespoke snow caps molded onto each digit's curves and ledges.
 */
const DIGIT_GLYPHS: Record<string, DigitGlyph> = {
  '0': {
    fillRule: 'evenodd',
    body: 'M50 14 C23 14 12 34 12 68 C12 102 23 122 50 122 C77 122 88 102 88 68 C88 34 77 14 50 14 Z M50 32 C64 32 69 45 69 68 C69 91 64 104 50 104 C36 104 31 91 31 68 C31 45 36 32 50 32 Z',
    snowCaps: [
      // Thick snowdrift across top arch of 0
      'M19 37 C22 20 35 10 50 10 C65 10 78 20 81 37 C77 41 72 36 66 37 C59 38 56 32 50 32 C43 32 39 38 33 37 C27 36 22 41 19 37 Z',
      // Small snow dusting on inner lower bowl
      'M36 101 C41 97 59 97 64 101 C60 105 40 105 36 101 Z',
    ],
    snowShadows: [
      'M20 37 C28 33 38 32 50 32 C62 32 72 33 80 37 C76 42 70 39 64 39 C57 39 54 35 50 35 C45 35 41 39 35 39 C29 39 24 42 20 37 Z',
    ],
    icicles: [
      'M32 116 L35 135 L38 119 Z',
      'M48 120 L51 142 L54 120 Z',
      'M63 116 L66 132 L69 115 Z',
    ],
  },
  '1': {
    body: 'M46 16 L65 16 L65 104 L82 104 L82 121 L22 121 L22 104 L46 104 L46 39 L26 49 L20 34 L46 16 Z',
    snowCaps: [
      // Snow cap on top of 1 & serif
      'M18 33 C23 26 35 19 45 12 C52 10 62 11 68 15 C70 20 66 25 60 25 C53 24 47 26 42 30 C35 35 28 40 21 38 C17 37 16 35 18 33 Z',
      // Snow resting on left & right base serifs
      'M20 104 C26 98 37 98 44 102 L44 106 L20 106 Z',
      'M67 102 C73 98 80 99 84 104 L67 106 Z',
    ],
    snowShadows: [
      'M21 36 C30 33 39 26 47 23 C54 21 61 23 66 24 C63 27 56 26 48 28 C40 31 31 39 21 36 Z',
    ],
    icicles: [
      'M26 120 L29 134 L32 120 Z',
      'M52 120 L55 141 L58 120 Z',
      'M72 120 L75 133 L78 120 Z',
    ],
  },
  '2': {
    body: 'M18 45 C18 24 32 14 51 14 C71 14 84 25 84 44 C84 58 75 69 57 83 L39 98 C36 101 35 103 35 104 L85 104 L85 121 L15 121 L15 108 C15 97 21 89 33 79 L50 66 C61 57 65 51 65 44 C65 35 59 30 50 30 C41 30 35 36 35 46 L18 45 Z',
    snowCaps: [
      // Top curve snowdrift
      'M17 42 C18 21 33 10 51 10 C69 10 83 20 85 37 C80 41 74 35 67 35 C59 35 56 29 49 29 C41 29 37 36 30 37 C24 38 19 45 17 42 Z',
      // Snow accumulated on the bottom horizontal bar of 2
      'M41 104 C49 97 62 98 70 100 C77 101 82 98 87 103 L87 108 L38 108 Z',
    ],
    snowShadows: [
      'M19 41 C26 36 35 32 49 30 C61 29 73 34 83 37 C79 41 72 38 64 38 C56 38 53 33 48 33 C40 33 35 40 28 40 C23 40 21 43 19 41 Z',
    ],
    icicles: [
      'M22 120 L25 139 L28 120 Z',
      'M48 120 L51 134 L54 120 Z',
      'M74 120 L77 142 L80 120 Z',
    ],
  },
  '3': {
    body: 'M19 39 C22 22 35 14 51 14 C70 14 82 24 82 40 C82 52 75 60 65 64 C77 68 85 78 85 92 C85 110 71 122 50 122 C32 122 19 112 16 96 L34 92 C36 101 42 105 51 105 C60 105 66 100 66 91 C66 81 59 75 46 75 L39 75 L39 59 L46 59 C58 59 64 53 64 43 C64 35 58 30 50 30 C42 30 37 35 35 43 L19 39 Z',
    snowCaps: [
      // Top curve snow cap
      'M18 37 C22 19 36 10 51 10 C68 10 81 19 83 34 C78 38 72 33 65 33 C58 33 55 29 49 29 C42 29 37 35 31 36 C25 37 21 40 18 37 Z',
      // Snow ledge on the middle crossbar
      'M39 59 C46 53 56 54 63 58 C60 62 44 62 39 59 Z',
      // Subtle snow on lower-right curve
      'M67 74 C75 72 83 77 85 84 C79 86 72 80 67 74 Z',
    ],
    snowShadows: [
      'M20 37 C27 33 37 30 49 30 C61 30 72 34 81 35 C77 39 70 36 63 36 C55 36 52 32 48 32 C41 32 36 38 29 38 C24 38 22 40 20 37 Z',
    ],
    icicles: [
      'M28 115 L31 132 L34 117 Z',
      'M49 121 L52 141 L55 121 Z',
      'M68 117 L71 134 L74 115 Z',
    ],
  },
  '4': {
    body: 'M55 16 L74 16 L74 82 L88 82 L88 99 L74 99 L74 121 L55 121 L55 99 L12 99 L12 83 L55 16 Z M55 41 L31 82 L55 82 L55 41 Z',
    fillRule: 'evenodd',
    snowCaps: [
      // Snow cap on the peak of 4
      'M50 17 C53 11 60 10 68 11 C74 12 77 16 76 22 C71 25 65 21 59 22 C54 23 51 22 50 17 Z',
      // Thick snow shelf on the horizontal crossbar of 4
      'M11 82 C19 75 29 76 38 78 C45 80 51 77 56 80 L56 85 L11 85 Z',
      'M73 80 C78 76 85 77 90 82 L90 86 L73 86 Z',
    ],
    snowShadows: [
      'M13 83 C24 79 38 80 54 83 L54 86 L13 86 Z',
    ],
    icicles: [
      'M20 98 L23 116 L26 98 Z',
      'M40 98 L43 112 L46 98 Z',
      'M62 120 L65 142 L68 120 Z',
    ],
  },
  '5': {
    body: 'M24 16 L80 16 L80 33 L40 33 L38 54 C42 51 48 49 55 49 C74 49 86 62 86 84 C86 107 72 122 49 122 C31 122 18 112 15 95 L33 91 C35 100 41 105 50 105 C60 105 67 98 67 85 C67 72 60 65 49 65 C42 65 37 68 33 73 L18 69 L24 16 Z',
    snowCaps: [
      // Thick flat-top snowdrift on 5's top bar
      'M20 16 C28 9 41 10 53 11 C64 12 74 9 83 15 C84 21 79 25 72 24 C63 22 54 25 45 23 C36 21 27 25 20 21 Z',
      // Snow cap on the lower belly shoulder
      'M52 49 C65 46 78 52 84 63 C78 66 71 60 64 59 C58 58 53 54 52 49 Z',
    ],
    snowShadows: [
      'M22 19 C32 17 44 19 56 19 C67 19 75 18 81 19 C78 24 70 22 62 22 C52 22 42 21 32 22 C26 23 23 22 22 19 Z',
    ],
    icicles: [
      'M30 116 L33 133 L36 118 Z',
      'M48 121 L51 142 L54 121 Z',
      'M68 117 L71 134 L74 114 Z',
    ],
  },
  '6': {
    fillRule: 'evenodd',
    body: 'M62 14 L74 26 C57 34 45 45 40 57 C45 53 51 51 58 51 C76 51 87 65 87 86 C87 108 73 122 51 122 C28 122 14 106 14 77 C14 45 31 24 62 14 Z M51 68 C40 68 34 75 34 86 C34 97 40 105 51 105 C61 105 68 97 68 86 C68 75 61 68 51 68 Z',
    snowCaps: [
      // Snow cap on the curved upper stem of 6
      'M32 34 C40 20 53 12 65 11 C71 12 77 18 76 24 C69 27 62 24 54 28 C46 32 40 39 33 38 C30 37 30 35 32 34 Z',
      // Snow resting on the lower loop shoulder
      'M53 51 C66 48 79 54 85 65 C79 68 72 62 65 61 C59 60 54 56 53 51 Z',
    ],
    snowShadows: [
      'M34 35 C42 25 54 20 65 19 C70 19 74 22 74 24 C67 27 60 25 52 29 C44 33 38 38 34 35 Z',
    ],
    icicles: [
      'M32 117 L35 134 L38 119 Z',
      'M50 121 L53 142 L56 121 Z',
      'M67 117 L70 133 L73 115 Z',
    ],
  },
  '7': {
    body: 'M16 16 L84 16 L84 31 L47 121 L27 121 L63 34 L16 34 L16 16 Z',
    snowCaps: [
      // Full snow blanket across the top bar of 7 with overhanging right lip
      'M13 17 C22 9 36 11 50 11 C64 11 76 8 87 15 C88 22 83 27 77 25 C67 22 57 25 46 23 C36 21 25 25 15 22 C12 20 12 18 13 17 Z',
    ],
    snowShadows: [
      'M15 20 C26 18 39 20 52 20 C65 20 76 18 85 20 C82 25 73 23 64 23 C53 23 41 22 30 23 C22 24 17 23 15 20 Z',
    ],
    icicles: [
      'M20 33 L23 50 L26 33 Z',
      'M34 120 L37 142 L40 120 Z',
      'M74 30 L77 45 L80 30 Z',
    ],
  },
  '8': {
    fillRule: 'evenodd',
    body: 'M50 14 C69 14 81 24 81 40 C81 51 75 59 65 64 C77 69 85 79 85 93 C85 111 71 122 50 122 C29 122 15 111 15 93 C15 79 23 69 35 64 C25 59 19 51 19 40 C19 24 31 14 50 14 Z M50 30 C41 30 36 35 36 42 C36 50 41 55 50 55 C59 55 64 50 64 42 C64 35 59 30 50 30 Z M50 72 C39 72 34 79 34 89 C34 99 40 106 50 106 C60 106 66 99 66 89 C66 79 61 72 50 72 Z',
    snowCaps: [
      // Snow cap on top arch of 8
      'M20 35 C23 19 35 10 50 10 C65 10 77 19 80 35 C75 39 69 33 63 33 C56 33 54 29 50 29 C45 29 42 33 36 33 C30 33 24 39 20 35 Z',
      // Subtle snow dusting on lower waist shoulders
      'M18 80 C21 72 28 68 34 69 C32 75 24 81 18 80 Z',
      'M82 80 C79 72 72 68 66 69 C68 75 76 81 82 80 Z',
    ],
    snowShadows: [
      'M22 35 C30 30 40 29 50 29 C60 29 70 30 78 35 C74 39 67 36 60 36 C54 36 52 32 50 32 C47 32 45 36 39 36 C32 36 26 39 22 35 Z',
    ],
    icicles: [
      'M31 117 L34 134 L37 119 Z',
      'M48 121 L51 143 L54 121 Z',
      'M66 117 L69 134 L72 115 Z',
    ],
  },
  '9': {
    fillRule: 'evenodd',
    body: 'M38 122 L26 110 C43 102 55 91 60 79 C55 83 49 85 42 85 C24 85 13 71 13 50 C13 28 27 14 49 14 C72 14 86 30 86 59 C86 91 69 112 38 122 Z M49 68 C60 68 66 61 66 50 C66 39 60 31 49 31 C39 31 32 39 32 50 C32 61 39 68 49 68 Z',
    snowCaps: [
      // Thick snow cap across the top arch of 9
      'M16 39 C20 20 33 10 49 10 C66 10 80 21 84 40 C79 44 73 38 66 37 C59 36 55 31 49 31 C42 31 38 37 31 38 C25 39 19 43 16 39 Z',
    ],
    snowShadows: [
      'M18 39 C26 34 37 31 49 31 C61 31 72 34 82 39 C77 43 70 39 63 39 C56 39 53 34 49 34 C44 34 40 39 33 39 C26 39 22 42 18 39 Z',
    ],
    icicles: [
      'M24 81 L27 98 L30 83 Z',
      'M33 119 L36 141 L39 121 Z',
      'M70 86 L73 102 L76 81 Z',
    ],
  },
};

export const SnowCappedDigit: React.FC<SnowCappedDigitProps> = ({
  char,
  variant = 'soft_snow',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const isIcicle = variant === 'frosted_icicle';
  const isMinimal = variant === 'minimal_glass';

  if (char === ':') {
    return (
      <svg
        viewBox="0 0 38 144"
        className={`select-none overflow-visible ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`ice-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isMinimal ? '#F8FAFC' : isIcicle ? '#E0F2FE' : '#FFFFFF'} stopOpacity={isMinimal ? '0.92' : isIcicle ? '0.88' : '1'} />
            <stop offset="55%" stopColor={isMinimal ? '#BAE6FD' : isIcicle ? '#7DD3FC' : '#E0F2FE'} stopOpacity={isMinimal ? '0.55' : isIcicle ? '0.68' : '1'} />
            <stop offset="100%" stopColor={isMinimal ? '#67E8F9' : isIcicle ? '#38BDF8' : '#BAE6FD'} stopOpacity={isMinimal ? '0.78' : isIcicle ? '0.82' : '1'} />
          </linearGradient>
          <filter id={`glow-${uid}`} x="-40%" y="-25%" width="180%" height="150%">
            <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#67E8F9" floodOpacity={isIcicle ? '0.55' : '0.45'} />
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0284C7" floodOpacity="0.32" />
          </filter>
        </defs>

        <g filter={`url(#glow-${uid})`}>
          {/* Top colon dot */}
          <circle
            cx="19"
            cy="46"
            r="9.5"
            fill={`url(#ice-${uid})`}
            stroke={isIcicle || isMinimal ? 'rgba(255,255,255,0.65)' : 'none'}
            strokeWidth={isIcicle || isMinimal ? '1.2' : '0'}
          />
          {!isMinimal && (
            <path
              d="M9 44 C10 36 14 33 19 33 C24 33 28 36 29 44 C26 46 22 43 19 43 C16 43 12 46 9 44 Z"
              fill="#FFFFFF"
            />
          )}
          {isIcicle && (
            <path d="M16.5 54.5 L19 68 L21.5 54.5 Z" fill={`url(#ice-${uid})`} />
          )}

          {/* Bottom colon dot */}
          <circle
            cx="19"
            cy="92"
            r="9.5"
            fill={`url(#ice-${uid})`}
            stroke={isIcicle || isMinimal ? 'rgba(255,255,255,0.65)' : 'none'}
            strokeWidth={isIcicle || isMinimal ? '1.2' : '0'}
          />
          {!isMinimal && (
            <path
              d="M9 90 C10 82 14 79 19 79 C24 79 28 82 29 90 C26 92 22 89 19 89 C16 89 12 92 9 90 Z"
              fill="#FFFFFF"
            />
          )}
          {isIcicle && (
            <path d="M16.5 100.5 L19 115 L21.5 100.5 Z" fill={`url(#ice-${uid})`} />
          )}
        </g>
      </svg>
    );
  }

  const glyph = DIGIT_GLYPHS[char] ?? DIGIT_GLYPHS['0'];

  return (
    <svg
      viewBox="0 0 100 144"
      className={`select-none overflow-visible ${className}`}
      aria-label={char}
    >
      <defs>
        <linearGradient id={`ice-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isIcicle ? '#F0F9FF' : '#FFFFFF'} stopOpacity={isIcicle ? '0.86' : '1'} />
          <stop offset="48%" stopColor={isIcicle ? '#7DD3FC' : '#F1F5F9'} stopOpacity={isIcicle ? '0.58' : '1'} />
          <stop offset="100%" stopColor={isIcicle ? '#38BDF8' : '#BAE6FD'} stopOpacity={isIcicle ? '0.78' : '1'} />
        </linearGradient>
        <linearGradient id={`snow-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="80%" stopColor="#F0F9FF" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id={`icicle-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.92" />
          <stop offset="65%" stopColor="#7DD3FC" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.95" />
        </linearGradient>
        <filter id={`glow-${uid}`} x="-30%" y="-25%" width="160%" height="150%">
          <feDropShadow dx="0" dy="0" stdDeviation={isIcicle ? '8' : '7'} floodColor="#67E8F9" floodOpacity={isIcicle ? '0.52' : '0.42'} />
          <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#0284C7" floodOpacity="0.32" />
        </filter>
      </defs>

      <g filter={`url(#glow-${uid})`}>
        {/* Main digit glyph */}
        <path
          d={glyph.body}
          fill={`url(#ice-${uid})`}
          fillRule={glyph.fillRule ?? 'nonzero'}
          stroke={isIcicle || isMinimal ? 'rgba(224, 242, 254, 0.72)' : 'none'}
          strokeWidth={isIcicle || isMinimal ? '1.4' : '0'}
        />

        {/* Hanging icicles for Frosted Icicle mode */}
        {isIcicle &&
          glyph.icicles.map((d, i) => (
            <path
              key={`ic-${i}`}
              d={d}
              fill={`url(#icicle-${uid})`}
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="0.6"
            />
          ))}

        {/* Cool ice shadow & molded snow caps (omitted in Minimal Glowing Glass) */}
        {!isMinimal &&
          glyph.snowShadows.map((d, i) => (
            <path key={`sh-${i}`} d={d} fill="#7DD3FC" fillOpacity="0.48" />
          ))}

        {!isMinimal &&
          glyph.snowCaps.map((d, i) => (
            <path key={`sn-${i}`} d={d} fill={`url(#snow-${uid})`} />
          ))}
      </g>
    </svg>
  );
};
