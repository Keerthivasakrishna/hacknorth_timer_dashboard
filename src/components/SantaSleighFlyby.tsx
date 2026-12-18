import React, { useEffect, useRef, useState } from 'react';

interface SantaSleighFlybyProps {
  enabled: boolean;
}

interface FlightConfig {
  key: number;
  dir: 'ltr' | 'rtl';
  topPercent: number;
  durationSec: number;
}

export const SantaSleighFlyby: React.FC<SantaSleighFlybyProps> = ({
  enabled,
}) => {
  const [flight, setFlight] = useState<FlightConfig | null>(null);
  const nextDirRef = useRef<'ltr' | 'rtl'>('ltr');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setFlight(null);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }

    const scheduleNext = (delayMs: number) => {
      timerRef.current = window.setTimeout(() => {
        const dir = nextDirRef.current;
        nextDirRef.current = dir === 'ltr' ? 'rtl' : 'ltr';
        const topPercent = 20 + Math.random() * 6; // Between sponsor bar & HackNorth title
        const durationSec = 11 + Math.random() * 3; // 11-14s smooth glide

        setFlight({
          key: Date.now(),
          dir,
          topPercent,
          durationSec,
        });
      }, delayMs);
    };

    // First pass 2.5s after load, then every 12-18s after completion
    scheduleNext(2500);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [enabled]);

  const handleFlightEnd = () => {
    setFlight(null);
    if (!enabled) return;
    const nextDelay = 12000 + Math.random() * 6000; // 12-18s interval
    timerRef.current = window.setTimeout(() => {
      const dir = nextDirRef.current;
      nextDirRef.current = dir === 'ltr' ? 'rtl' : 'ltr';
      const topPercent = 20 + Math.random() * 6;
      const durationSec = 11 + Math.random() * 3;
      setFlight({
        key: Date.now(),
        dir,
        topPercent,
        durationSec,
      });
    }, nextDelay);
  };

  if (!enabled || !flight) return null;

  const isRtl = flight.dir === 'rtl';

  return (
    <div
      key={flight.key}
      onAnimationEnd={handleFlightEnd}
      style={{
        top: `${flight.topPercent}%`,
        animationDuration: `${flight.durationSec}s`,
      }}
      className={`pointer-events-none fixed left-0 z-20 ${
        isRtl ? 'animate-sleigh-rtl' : 'animate-sleigh-ltr'
      }`}
      aria-hidden="true"
    >
      {/* Gentle cartoon wave bob + subtle pitch tilt */}
      <div
        className={`relative flex items-center animate-sleigh-bob ${
          isRtl ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        {/* Trailing sparkle-dust wake */}
        <div
          className={`flex items-center gap-1.5 opacity-85 ${
            isRtl ? 'ml-1.5 flex-row-reverse' : 'mr-1.5'
          }`}
        >
          <span className="h-1 w-1 rounded-full bg-cyan-200/70 shadow-[0_0_8px_#38bdf8]" />
          <span className="h-1.5 w-1.5 rounded-full bg-amber-300/85 shadow-[0_0_10px_#fbbf24] animate-pulse" />
          <span className="h-2 w-2 rounded-full bg-amber-200 shadow-[0_0_12px_#fde68a]" />
        </div>

        {/* Scaled-down PNG Santa & Sleigh (165px-195px wide) */}
        <img
          src="/stage-assets/santa-sleigh.png"
          alt=""
          style={{
            transform: isRtl ? 'scaleX(-1)' : undefined,
          }}
          className="w-[165px] sm:w-[180px] lg:w-[195px] h-auto object-contain drop-shadow-[0_6px_18px_rgba(56,189,248,0.3)] drop-shadow-[0_2px_12px_rgba(251,191,36,0.28)]"
        />
      </div>
    </div>
  );
};
