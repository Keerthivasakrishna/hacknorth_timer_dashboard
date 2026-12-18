import React, { useEffect, useRef } from 'react';
import { SnowIntensity } from '../types/stage';

interface PolarBackdropCanvasProps {
  snowIntensity: SnowIntensity;
}

const SNOW_COUNTS: Record<SnowIntensity, number> = {
  off: 0,
  gentle: 55,
  medium: 135,
  blizzard: 300,
};

export const PolarBackdropCanvas: React.FC<PolarBackdropCanvasProps> = ({
  snowIntensity,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snowRef = useRef<SnowIntensity>(snowIntensity);

  useEffect(() => {
    snowRef.current = snowIntensity;
  }, [snowIntensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 150 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 0.6 + Math.random() * 1.4,
      alpha: 0.25 + Math.random() * 0.65,
      speed: 0.8 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2,
    }));

    const flakes = Array.from({ length: 300 }, () => {
      const layer = Math.random() < 0.5 ? 0 : Math.random() < 0.7 ? 1 : 2;
      const mul = layer === 0 ? 0.55 : layer === 1 ? 1.0 : 1.5;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? 1.0 : layer === 1 ? 1.9 : 2.9,
        vy: (22 + Math.random() * 26) * mul,
        vx: (7 + Math.random() * 12) * mul,
        phase: Math.random() * Math.PI * 2,
        alpha: layer === 0 ? 0.32 : layer === 1 ? 0.58 : 0.82,
      };
    });

    let prevMs = performance.now();
    let rafId = 0;

    const render = (nowMs: number) => {
      const dt = Math.min((nowMs - prevMs) / 1000, 0.05);
      prevMs = nowMs;
      const t = nowMs / 1000;

      // 1. Deep Arctic Midnight Sky
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#020617');
      sky.addColorStop(0.55, '#051226');
      sky.addColorStop(1, '#081B33');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // 2. Stars
      for (const s of stars) {
        const a = s.alpha * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Flowing Aurora Borealis Curtains
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const stepX = Math.max(16, Math.floor(width / 80));
      const curtains = [
        {
          y: height * 0.26,
          h: height * 0.46,
          freq: 0.0022,
          spd: 0.34,
          ph: 0,
          c1: 'rgba(16, 185, 129, 0.38)',
          c2: 'rgba(34, 211, 238, 0.28)',
        },
        {
          y: height * 0.34,
          h: height * 0.46,
          freq: 0.0018,
          spd: -0.26,
          ph: 2.1,
          c1: 'rgba(139, 92, 246, 0.28)',
          c2: 'rgba(34, 211, 238, 0.28)',
        },
      ];
      for (const c of curtains) {
        for (let x = -stepX; x <= width + stepX; x += stepX) {
          const wave = Math.sin(x * c.freq + t * c.spd + c.ph) * (height * 0.055);
          const topY = c.y + wave - c.h * 0.3;
          const shimmer = 0.65 + 0.35 * Math.sin(x * 0.009 + t * 0.8 + c.ph);
          const g = ctx.createLinearGradient(x, topY, x, topY + c.h);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(0.32, c.c1);
          g.addColorStop(0.68, c.c2);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.globalAlpha = shimmer * 0.9;
          ctx.fillRect(x, topY, stepX + 3, c.h);
        }
      }
      ctx.restore();

      // 4. Subtle Falling Snow
      const count = SNOW_COUNTS[snowRef.current];
      const windMul =
        snowRef.current === 'blizzard' ? 2.5 : snowRef.current === 'gentle' ? 0.75 : 1.0;
      const spdMul =
        snowRef.current === 'blizzard' ? 1.85 : snowRef.current === 'gentle' ? 0.8 : 1.0;

      for (let i = 0; i < count; i++) {
        const f = flakes[i];
        f.y += f.vy * spdMul * dt;
        f.x += (f.vx * windMul + Math.sin(t * 0.85 + f.phase) * 10) * dt;
        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 15) f.x = -10;
        else if (f.x < -15) f.x = width + 10;

        ctx.fillStyle = `rgba(240, 249, 255, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
};
