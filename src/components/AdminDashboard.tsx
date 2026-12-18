import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Clock,
  ExternalLink,
  Home,
  LayoutPanelLeft,
  Lock,
  Megaphone,
  Mountain,
  Pause,
  Play,
  Plus,
  QrCode,
  Radio,
  RotateCcw,
  Snowflake,
  Sparkles,
  Trash2,
  Trees,
  Type,
  Unlock,
  Upload,
} from 'lucide-react';
import { useStageState } from '../hooks/useStageState';
import { formatHMS, getRemainingMs } from '../lib/stageSync';
import {
  DEFAULT_DURATION_MS,
  DEFAULT_STAGE_STATE,
  JuryMember,
  SnowIntensity,
  SpotlightPlacement,
} from '../types/stage';

function compressPhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 320;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

const ADMIN_PIN = '2026';
const SESSION_AUTH_KEY = 'hacknorth_admin_unlocked';

const DURATION_PRESETS: { label: string; ms: number }[] = [
  { label: '24:00:00', ms: 24 * 3600 * 1000 },
  { label: '12:00:00', ms: 12 * 3600 * 1000 },
  { label: '06:00:00', ms: 6 * 3600 * 1000 },
  { label: '01:00:00', ms: 1 * 3600 * 1000 },
  { label: '00:15:00', ms: 15 * 60 * 1000 },
];

const QUICK_STATUSES = ['ready', 'live', 'paused', 'judging', 'ended'];

export const AdminDashboard: React.FC = () => {
  const { state, updateState } = useStageState();
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(SESSION_AUTH_KEY) === '1';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [sseStatus, setSseStatus] = useState<'connecting' | 'connected' | 'offline'>('connecting');

  const [remainingMs, setRemainingMs] = useState<number>(() =>
    getRemainingMs(state.timer, Date.now())
  );
  const [customHMS, setCustomHMS] = useState('01:00:00');

  const [announceTitle, setAnnounceTitle] = useState(
    state.announcement?.title ?? 'HACKING IS LIVE'
  );
  const [announceMessage, setAnnounceMessage] = useState(
    state.announcement?.message ??
      'Pick your track, build something extraordinary, and ship before the clock hits zero.'
  );

  // Monitor SSE /api/stage-stream health
  useEffect(() => {
    if (typeof EventSource === 'undefined') {
      setSseStatus('offline');
      return;
    }
    const es = new EventSource('/api/stage-stream');
    es.onopen = () => setSseStatus('connected');
    es.onerror = () => setSseStatus('offline');
    return () => es.close();
  }, []);

  // Live countdown mirror
  useEffect(() => {
    const tick = () => setRemainingMs(getRemainingMs(state.timer, Date.now()));
    tick();
    if (!state.timer.isRunning) return;
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [state.timer]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setUnlocked(true);
      setPinError('');
      window.sessionStorage.setItem(SESSION_AUTH_KEY, '1');
    } else {
      setPinError('Incorrect PIN. Hint: event year.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPinInput('');
    window.sessionStorage.removeItem(SESSION_AUTH_KEY);
  };

  // Timer controls
  const handleStartResume = () => {
    updateState((prev) => {
      if (prev.timer.isRunning) return prev;
      const baseMs =
        prev.timer.remainingMs > 0 ? prev.timer.remainingMs : prev.timer.durationMs;
      return {
        ...prev,
        timer: {
          ...prev.timer,
          isRunning: true,
          endTime: Date.now() + baseMs,
          remainingMs: baseMs,
        },
      };
    });
  };

  const handlePause = () => {
    updateState((prev) => {
      if (!prev.timer.isRunning) return prev;
      const left = getRemainingMs(prev.timer, Date.now());
      return {
        ...prev,
        timer: {
          ...prev.timer,
          isRunning: false,
          endTime: null,
          remainingMs: left,
        },
      };
    });
  };

  const setExactDuration = (ms: number) => {
    const clamped = Math.max(0, ms);
    updateState((prev) => ({
      ...prev,
      timer: {
        isRunning: false,
        endTime: null,
        remainingMs: clamped,
        durationMs: clamped,
      },
    }));
  };

  const nudgeMinutes = (deltaMinutes: number) => {
    const deltaMs = deltaMinutes * 60 * 1000;
    updateState((prev) => {
      const now = Date.now();
      const currentLeft = getRemainingMs(prev.timer, now);
      const nextLeft = Math.max(0, currentLeft + deltaMs);
      return {
        ...prev,
        timer: {
          ...prev.timer,
          remainingMs: nextLeft,
          endTime: prev.timer.isRunning ? now + nextLeft : null,
        },
      };
    });
  };

  const handleApplyCustomHMS = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = customHMS.trim().split(':').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
      return;
    }
    const [h, m, s] = parts;
    const ms = (h * 3600 + m * 60 + s) * 1000;
    setExactDuration(ms);
  };

  const updateTextField = (field: keyof typeof state.text, value: string) => {
    updateState((prev) => ({
      ...prev,
      text: { ...prev.text, [field]: value },
    }));
  };

  const setSpotlightPlacement = (spotlightPlacement: SpotlightPlacement) => {
    updateState((prev) => ({ ...prev, spotlightPlacement }));
  };

  const returnToTimerMode = () => {
    updateState((prev) => ({
      ...prev,
      layoutMode: 'hero_countdown',
    }));
  };

  const showAnnouncementOnStage = () => {
    updateState((prev) => ({
      ...prev,
      layoutMode: 'spotlight_qr',
      announcement: {
        id: String(Date.now()),
        title: announceTitle.trim() || 'ANNOUNCEMENT',
        message: announceMessage.trim(),
        urgent: false,
        active: true,
        createdAt: Date.now(),
      },
    }));
  };

  const showQrOnStage = () => {
    updateState((prev) => ({
      ...prev,
      layoutMode: 'spotlight_qr',
      announcement: null,
      qrOverlay: {
        ...prev.qrOverlay,
        active: true,
      },
    }));
  };

  const showJuryOnStage = () => {
    updateState((prev) => ({
      ...prev,
      layoutMode: 'jury_showcase',
    }));
  };

  const updateJuryField = (field: 'heading' | 'message', value: string) => {
    updateState((prev) => ({
      ...prev,
      juryShowcase: {
        ...prev.juryShowcase,
        [field]: value,
      },
    }));
  };

  const updateJuryMember = (id: string, patch: Partial<JuryMember>) => {
    updateState((prev) => ({
      ...prev,
      juryShowcase: {
        ...prev.juryShowcase,
        members: prev.juryShowcase.members.map((m) =>
          m.id === id ? { ...m, ...patch } : m
        ),
      },
    }));
  };

  const addJuryMember = () => {
    updateState((prev) => ({
      ...prev,
      juryShowcase: {
        ...prev.juryShowcase,
        members: [
          ...prev.juryShowcase.members,
          {
            id: `jury-${Date.now()}`,
            name: `Jury Member ${prev.juryShowcase.members.length + 1}`,
            role: 'Guest Judge',
            photoUrl: '',
          },
        ],
      },
    }));
  };

  const removeJuryMember = (id: string) => {
    updateState((prev) => ({
      ...prev,
      juryShowcase: {
        ...prev.juryShowcase,
        members: prev.juryShowcase.members.filter((m) => m.id !== id),
      },
    }));
  };

  const handleJuryPhotoUpload = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressPhotoToDataUrl(file);
      updateJuryMember(id, { photoUrl: dataUrl });
    } catch {
      // Ignore invalid image uploads
    }
  };

  const { hours, minutes, seconds } = formatHMS(remainingMs);

  if (!unlocked) {
    return (
      <div className="stage-root min-h-screen w-full bg-[#020816] text-slate-100 flex items-center justify-center p-6 font-sans">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-950/90 p-8 shadow-2xl"
        >
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="text-center text-2xl font-bold text-white">
            HackNorth Stage Admin
          </h1>
          <p className="mt-1.5 text-center text-sm text-slate-400">
            Enter organizer PIN to control the live auditorium stage
          </p>

          <div className="mt-6">
            <label
              htmlFor="admin-pin"
              className="block text-xs font-mono-tech uppercase tracking-wider text-slate-300 mb-2"
            >
              Organizer PIN
            </label>
            <input
              id="admin-pin"
              type="password"
              inputMode="numeric"
              autoFocus
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError('');
              }}
              placeholder="••••"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-center font-mono-tech text-2xl tracking-[0.5em] text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
            />
            {pinError && (
              <p className="mt-2 text-center text-xs font-medium text-[#FB7185]">
                {pinError}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition cursor-pointer"
          >
            <Unlock className="h-4 w-4" />
            Unlock Stage Admin
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="stage-root min-h-screen w-full bg-[#020816] text-slate-100 pb-14 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#020816]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/logos/hacknorth.png"
              alt="HackNorth"
              className="h-7 w-auto object-contain"
            />
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono-tech text-xs text-emerald-300">
              STAGE ADMIN
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono-tech text-[11px] ${
                sseStatus === 'connected'
                  ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                  : sseStatus === 'connecting'
                    ? 'border-amber-400/35 bg-amber-400/10 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <Radio className="h-3 w-3" />
              SSE: {sseStatus}
            </span>

            <a
              href="/stage"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-400/20 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open /stage
            </a>

            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 space-y-6">
        {/* Live Spotlight / Jury Return Banner */}
        {(state.layoutMode === 'spotlight_qr' ||
          state.layoutMode === 'jury_showcase') && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/40 bg-cyan-500/10 px-5 py-3.5 shadow-lg">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <p className="text-sm font-semibold text-cyan-100">
                {state.layoutMode === 'jury_showcase' ? (
                  <>
                    Jury Panel Mode is live on{' '}
                    <span className="font-mono-tech">/stage</span> (Timer Hidden)
                  </>
                ) : (
                  <>
                    Spotlight Mode is live on{' '}
                    <span className="font-mono-tech">/stage</span> (
                    {state.announcement?.active ? 'Announcement' : 'QR Code'})
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={returnToTimerMode}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 px-4 py-2 text-xs font-bold text-slate-950 transition cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Full Timer
            </button>
          </div>
        )}

        {/* Live Stage Monitor & Timer Controls */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <div className="font-mono-tech text-3xl sm:text-5xl font-extrabold tracking-wider text-white">
                  {hours}:{minutes}:{seconds}
                </div>
                <div className="mt-1 flex items-center gap-2 font-mono-tech text-xs text-slate-400">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      state.timer.isRunning
                        ? 'bg-emerald-400 animate-pulse'
                        : 'bg-amber-400'
                    }`}
                  />
                  <span>{state.timer.isRunning ? 'RUNNING' : 'PAUSED'}</span>
                  <span>•</span>
                  <span className="text-emerald-300">
                    [+] status:{' '}
                    <span className="text-[#FB7185] font-semibold">
                      {state.text.statusTag || 'ready'}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!state.timer.isRunning ? (
                <button
                  type="button"
                  onClick={handleStartResume}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  Start / Resume
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePause}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-5 py-2.5 text-sm font-bold text-slate-950 transition cursor-pointer"
                >
                  <Pause className="h-4 w-4" />
                  Pause
                </button>
              )}

              <button
                type="button"
                onClick={() => setExactDuration(DEFAULT_DURATION_MS)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset 24:00:00
              </button>

              {[-5, -1, 1, 5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => nudgeMinutes(delta)}
                  className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2.5 font-mono-tech text-xs font-semibold text-slate-200 transition cursor-pointer"
                >
                  {delta > 0 ? `+${delta}m` : `${delta}m`}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Presets & Custom HH:MM:SS */}
          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 mr-1">Presets:</span>
              {DURATION_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setExactDuration(p.ms)}
                  className="rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-400/50 hover:text-cyan-200 px-2.5 py-1.5 font-mono-tech text-xs text-slate-300 transition cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleApplyCustomHMS}
              className="flex items-center gap-2"
            >
              <label
                htmlFor="custom-hms"
                className="text-xs text-slate-400"
              >
                Set HH:MM:SS:
              </label>
              <input
                id="custom-hms"
                type="text"
                value={customHMS}
                onChange={(e) => setCustomHMS(e.target.value)}
                placeholder="01:00:00"
                className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono-tech text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg border border-cyan-400/35 bg-cyan-400/15 hover:bg-cyan-400/25 px-3 py-1.5 text-xs font-bold text-cyan-200 transition cursor-pointer"
              >
                Set
              </button>
            </form>
          </div>
        </section>

        {/* Status Switcher + Supported Visual Toggles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/80 p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Sparkles className="h-5 w-5 text-emerald-300" />
              Stage Status Switcher
            </h2>
            <div className="flex flex-wrap gap-2">
              {QUICK_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateTextField('statusTag', st)}
                  className={`rounded-xl border px-3.5 py-2 font-mono-tech text-xs font-bold transition cursor-pointer ${
                    state.text.statusTag === st
                      ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Custom Status Text
              </label>
              <input
                type="text"
                value={state.text.statusTag}
                onChange={(e) => updateTextField('statusTag', e.target.value)}
                placeholder="ready"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 font-mono-tech text-xs text-[#FB7185] focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </section>

          <section className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/80 p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Snowflake className="h-5 w-5 text-cyan-300" />
              Stage Visuals & Mode
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={returnToTimerMode}
                className={`rounded-xl border py-2.5 px-2 text-xs font-bold transition cursor-pointer ${
                  state.layoutMode !== 'spotlight_qr' &&
                  state.layoutMode !== 'jury_showcase'
                    ? 'border-emerald-400 bg-emerald-400/15 text-emerald-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                Timer Mode
              </button>
              <button
                type="button"
                onClick={showAnnouncementOnStage}
                className={`rounded-xl border py-2.5 px-2 text-xs font-bold transition cursor-pointer ${
                  state.layoutMode === 'spotlight_qr' && state.announcement?.active
                    ? 'border-rose-400 bg-rose-400/15 text-rose-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                Announcement
              </button>
              <button
                type="button"
                onClick={showQrOnStage}
                className={`rounded-xl border py-2.5 px-2 text-xs font-bold transition cursor-pointer ${
                  state.layoutMode === 'spotlight_qr' && !state.announcement?.active
                    ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                QR Code
              </button>
              <button
                type="button"
                onClick={showJuryOnStage}
                className={`rounded-xl border py-2.5 px-2 text-xs font-bold transition cursor-pointer ${
                  state.layoutMode === 'jury_showcase'
                    ? 'border-amber-300 bg-amber-300/15 text-amber-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                Jury (No Timer)
              </button>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5">
                <LayoutPanelLeft className="h-3.5 w-3.5 text-cyan-300" />
                Spotlight Layout (Where QR / Message & Timer Sit)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    value: 'content_left_timer_right' as SpotlightPlacement,
                    label: 'QR/Msg Left • Timer Right',
                  },
                  {
                    value: 'timer_left_content_right' as SpotlightPlacement,
                    label: 'Timer Left • QR/Msg Right',
                  },
                  {
                    value: 'top_docked_center' as SpotlightPlacement,
                    label: 'Top Docked • Center',
                  },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSpotlightPlacement(opt.value)}
                    className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition cursor-pointer ${
                      (state.spotlightPlacement ?? 'content_left_timer_right') ===
                      opt.value
                        ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Snowfall Intensity
                </label>
                <select
                  value={state.snowIntensity}
                  onChange={(e) =>
                    updateState((prev) => ({
                      ...prev,
                      snowIntensity: e.target.value as SnowIntensity,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tech text-xs text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="off">Off</option>
                  <option value="gentle">Gentle</option>
                  <option value="medium">Medium</option>
                  <option value="blizzard">Blizzard</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Top Fairy String Lights
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      fairyLightsEnabled: !prev.fairyLightsEnabled,
                    }))
                  }
                  className={`w-full rounded-xl border py-2 font-mono-tech text-xs font-bold transition cursor-pointer ${
                    state.fairyLightsEnabled
                      ? 'border-amber-300/50 bg-amber-300/15 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  {state.fairyLightsEnabled ? 'Lights: ON' : 'Lights: OFF'}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Toggleable Polar Scene Props */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <Trees className="h-5 w-5 text-emerald-300" />
                Stage Scenery & Festive Props
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Turn individual stage elements on or off live on /stage.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    showFestiveProps: true,
                    showMountains: true,
                    showPineTrees: true,
                    showHomesAndGifts: true,
                  }))
                }
                className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-400/20 transition cursor-pointer"
              >
                All On
              </button>
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    showFestiveProps: false,
                    showMountains: false,
                    showPineTrees: false,
                    showHomesAndGifts: false,
                  }))
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
              >
                All Off
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() =>
                updateState((prev) => ({
                  ...prev,
                  showFestiveProps: !prev.showFestiveProps,
                }))
              }
              className={`flex items-center justify-between rounded-xl border px-4 py-3 font-mono-tech text-xs font-bold transition cursor-pointer ${
                state.showFestiveProps
                  ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Santa Sleigh
              </span>
              <span>{state.showFestiveProps ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateState((prev) => ({
                  ...prev,
                  showMountains: !prev.showMountains,
                }))
              }
              className={`flex items-center justify-between rounded-xl border px-4 py-3 font-mono-tech text-xs font-bold transition cursor-pointer ${
                state.showMountains
                  ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Mountain className="h-4 w-4" />
                Mountains
              </span>
              <span>{state.showMountains ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateState((prev) => ({
                  ...prev,
                  showPineTrees: !prev.showPineTrees,
                }))
              }
              className={`flex items-center justify-between rounded-xl border px-4 py-3 font-mono-tech text-xs font-bold transition cursor-pointer ${
                state.showPineTrees
                  ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Trees className="h-4 w-4" />
                Blinking Trees
              </span>
              <span>{state.showPineTrees ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateState((prev) => ({
                  ...prev,
                  showHomesAndGifts: !prev.showHomesAndGifts,
                }))
              }
              className={`flex items-center justify-between rounded-xl border px-4 py-3 font-mono-tech text-xs font-bold transition cursor-pointer ${
                state.showHomesAndGifts
                  ? 'border-amber-300/50 bg-amber-300/15 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Home className="h-4 w-4" />
                Homes & Gifts
              </span>
              <span>{state.showHomesAndGifts ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </section>

        {/* Announcement / QR Spotlight + Live Stage Text */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <Megaphone className="h-5 w-5 text-[#FB7185]" />
                Spotlight Announcement
              </h2>
              <input
                type="text"
                value={announceTitle}
                onChange={(e) => setAnnounceTitle(e.target.value)}
                placeholder="Announcement Title"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
              <textarea
                rows={2}
                value={announceMessage}
                onChange={(e) => setAnnounceMessage(e.target.value)}
                placeholder="Announcement Message"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={showAnnouncementOnStage}
                  className="flex-1 rounded-xl bg-[#FB7185] hover:bg-rose-400 py-2.5 px-4 text-xs font-bold text-slate-950 transition cursor-pointer"
                >
                  Show Announcement on /stage
                </button>
                <button
                  type="button"
                  onClick={returnToTimerMode}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Timer
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <QrCode className="h-5 w-5 text-cyan-300" />
                Spotlight QR Code
              </h2>
              <input
                type="text"
                value={state.qrOverlay.title}
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    qrOverlay: { ...prev.qrOverlay, title: e.target.value },
                  }))
                }
                placeholder="QR Title (e.g. Submit on Devfolio)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
              <input
                type="text"
                value={state.qrOverlay.description ?? ''}
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    qrOverlay: { ...prev.qrOverlay, description: e.target.value },
                  }))
                }
                placeholder="Subtitle / Instructions (e.g. Scan with phone camera)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
              <input
                type="url"
                value={state.qrOverlay.url}
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    qrOverlay: { ...prev.qrOverlay, url: e.target.value },
                  }))
                }
                placeholder="https://devfolio.co"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 font-mono-tech text-xs text-cyan-200 focus:border-cyan-400 focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={showQrOnStage}
                  className="flex-1 rounded-xl bg-cyan-400 hover:bg-cyan-300 py-2.5 px-4 text-xs font-bold text-slate-950 transition cursor-pointer"
                >
                  Show QR Card on /stage
                </button>
                <button
                  type="button"
                  onClick={returnToTimerMode}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Timer
                </button>
              </div>
            </div>
          </section>

          <section className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/80 p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <Type className="h-5 w-5 text-emerald-300" />
                Live Stage Text
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    text: { ...DEFAULT_STAGE_STATE.text },
                  }))
                }
                className="text-xs font-mono-tech text-slate-400 hover:text-white underline cursor-pointer"
              >
                Reset Defaults
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Edition Subtitle
              </label>
              <input
                type="text"
                value={state.text.subtitle}
                onChange={(e) => updateTextField('subtitle', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Date / Tagline
              </label>
              <input
                type="text"
                value={state.text.tagline}
                onChange={(e) => updateTextField('tagline', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Auditorium / Venue
              </label>
              <input
                type="text"
                value={state.text.venue}
                onChange={(e) => updateTextField('venue', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-mono-tech uppercase text-slate-400 mb-1">
                  Hours Label
                </label>
                <input
                  type="text"
                  value={state.text.hoursLabel}
                  onChange={(e) => updateTextField('hoursLabel', e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tech text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-tech uppercase text-slate-400 mb-1">
                  Minutes Label
                </label>
                <input
                  type="text"
                  value={state.text.minutesLabel}
                  onChange={(e) =>
                    updateTextField('minutesLabel', e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tech text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-tech uppercase text-slate-400 mb-1">
                  Seconds Label
                </label>
                <input
                  type="text"
                  value={state.text.secondsLabel}
                  onChange={(e) =>
                    updateTextField('secondsLabel', e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tech text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Jury Panel Showcase (Timer Completely Removed) */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <Award className="h-5 w-5 text-amber-300" />
                Jury Panel Showcase (No Timer)
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Completely hides the countdown timer on /stage and displays jury photos, names, and an optional message.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={showJuryOnStage}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 px-4 py-2 text-xs font-bold text-slate-950 transition cursor-pointer"
              >
                <Award className="h-4 w-4" />
                Show Jury Panel on /stage
              </button>
              <button
                type="button"
                onClick={returnToTimerMode}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 transition cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Timer
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Panel Heading
              </label>
              <input
                type="text"
                value={state.juryShowcase.heading}
                onChange={(e) => updateJuryField('heading', e.target.value)}
                placeholder="Judging Panel"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Optional Stage Message (leave blank to hide)
              </label>
              <input
                type="text"
                value={state.juryShowcase.message}
                onChange={(e) => updateJuryField('message', e.target.value)}
                placeholder="e.g. Final Evaluation Round • Please prepare your 3-minute pitch"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono-tech uppercase tracking-wider text-slate-400">
                Jury Members ({state.juryShowcase.members.length})
              </span>
              <button
                type="button"
                onClick={addJuryMember}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-400/12 hover:bg-emerald-400/20 px-3.5 py-1.5 text-xs font-bold text-emerald-200 transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Jury Member
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.juryShowcase.members.map((member, index) => (
                <div
                  key={member.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 flex gap-3.5 items-start"
                >
                  <div className="shrink-0 flex flex-col items-center gap-2">
                    <div className="h-16 w-16 rounded-xl border border-cyan-400/30 bg-slate-950 overflow-hidden flex items-center justify-center">
                      {member.photoUrl ? (
                        <img
                          src={member.photoUrl}
                          alt={member.name || `Judge ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-mono-tech text-xs text-slate-500">
                          NO IMG
                        </span>
                      )}
                    </div>
                    <label className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-200 cursor-pointer">
                      <Upload className="h-3 w-3" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => void handleJuryPhotoUpload(member.id, e)}
                      />
                    </label>
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) =>
                          updateJuryMember(member.id, { name: e.target.value })
                        }
                        placeholder="Jury Name"
                        className="flex-1 min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeJuryMember(member.id)}
                        title="Remove jury member"
                        aria-label="Remove jury member"
                        className="rounded-lg border border-slate-700 bg-slate-950 hover:border-rose-400/50 hover:text-rose-300 p-1.5 text-slate-400 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={member.role}
                      onChange={(e) =>
                        updateJuryMember(member.id, { role: e.target.value })
                      }
                      placeholder="Role / Designation (optional)"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                    />

                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={
                          member.photoUrl.startsWith('data:')
                            ? '[Uploaded Image]'
                            : member.photoUrl
                        }
                        onChange={(e) =>
                          updateJuryMember(member.id, { photoUrl: e.target.value })
                        }
                        readOnly={member.photoUrl.startsWith('data:')}
                        placeholder="Or paste photo URL (https://...)"
                        className="flex-1 min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 font-mono-tech text-[11px] text-cyan-200 focus:border-cyan-400 focus:outline-none"
                      />
                      {member.photoUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            updateJuryMember(member.id, { photoUrl: '' })
                          }
                          className="rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 px-2 py-1 text-[11px] text-slate-300 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
