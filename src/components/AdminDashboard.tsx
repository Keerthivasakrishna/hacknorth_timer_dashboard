import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Clock,
  ExternalLink,
  GripVertical,
  Home,
  LayoutPanelLeft,
  Lock,
  Megaphone,
  Mic,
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
  STORED_JURY_PHOTOS,
} from '../types/stage';

const ADMIN_PIN = '2026';
const SESSION_AUTH_KEY = 'hacknorth_admin_unlocked';

type EditorTab = 'announcement' | 'qr' | 'speech' | 'jury';

const DURATION_PRESETS: { label: string; ms: number }[] = [
  { label: '24:00:00', ms: 24 * 3600 * 1000 },
  { label: '12:00:00', ms: 12 * 3600 * 1000 },
  { label: '06:00:00', ms: 6 * 3600 * 1000 },
  { label: '01:00:00', ms: 1 * 3600 * 1000 },
  { label: '00:15:00', ms: 15 * 60 * 1000 },
];

const QUICK_STATUSES = ['ready', 'live', 'paused', 'judging', 'ended'];

function compressPhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 360;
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
  const [dragTarget, setDragTarget] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>(() => {
    if (state.layoutMode === 'speech_mode') return 'speech';
    if (state.layoutMode === 'jury_showcase') return 'jury';
    if (state.layoutMode === 'spotlight_qr' && !state.announcement?.active) return 'qr';
    return 'announcement';
  });

  const [announceTitle, setAnnounceTitle] = useState(
    state.announcement?.title ?? 'HACKING IS LIVE'
  );
  const [announceMessage, setAnnounceMessage] = useState(
    state.announcement?.message ??
      'Pick your track, build something extraordinary, and ship before the clock hits zero.'
  );

  // Monitor SSE /api/stage-stream health when Express backend is present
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
    setExactDuration((h * 3600 + m * 60 + s) * 1000);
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
    setActiveTab('announcement');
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
    setActiveTab('qr');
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

  const showSpeechOnStage = () => {
    setActiveTab('speech');
    updateState((prev) => ({
      ...prev,
      layoutMode: 'speech_mode',
    }));
  };

  const showJuryOnStage = () => {
    setActiveTab('jury');
    updateState((prev) => ({
      ...prev,
      layoutMode: 'jury_showcase',
    }));
  };

  const updateSpeechField = (
    field: keyof typeof state.speechSpotlight,
    value: string
  ) => {
    updateState((prev) => ({
      ...prev,
      speechSpotlight: {
        ...prev.speechSpotlight,
        [field]: value,
      },
    }));
  };

  const handleSpeechPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressPhotoToDataUrl(file);
      updateSpeechField('photoUrl', dataUrl);
    } catch {
      // Ignore invalid image uploads
    }
  };

  const loadJuryMemberIntoSpeech = (member: JuryMember) => {
    updateState((prev) => ({
      ...prev,
      speechSpotlight: {
        ...prev.speechSpotlight,
        name: member.name,
        role: member.role,
        photoUrl: member.photoUrl,
      },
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

  const resetDefaultJury = () => {
    updateState((prev) => ({
      ...prev,
      juryShowcase: {
        ...prev.juryShowcase,
        members: DEFAULT_STAGE_STATE.juryShowcase.members,
      },
    }));
  };

  const reorderJuryMembers = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    updateState((prev) => {
      const list = [...prev.juryShowcase.members];
      const fromIdx = list.findIndex((m) => m.id === sourceId);
      const toIdx = list.findIndex((m) => m.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return {
        ...prev,
        juryShowcase: {
          ...prev.juryShowcase,
          members: list,
        },
      };
    });
  };

  const handleDropOnMember = async (
    targetId: string,
    e: React.DragEvent
  ) => {
    e.preventDefault();
    setDragTarget(null);

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const dataUrl = await compressPhotoToDataUrl(file);
        updateJuryMember(targetId, { photoUrl: dataUrl });
      } catch {
        // Ignore invalid image drop
      }
      return;
    }

    const orderSourceId = e.dataTransfer.getData('application/x-jury-order');
    if (orderSourceId) {
      reorderJuryMembers(orderSourceId, targetId);
      return;
    }

    const photoRaw = e.dataTransfer.getData('application/x-jury-photo');
    if (photoRaw) {
      try {
        const payload = JSON.parse(photoRaw) as {
          photoUrl?: string;
          sourceId?: string;
        };
        if (payload.sourceId && payload.sourceId !== targetId) {
          // Swap photos between two judges
          updateState((prev) => {
            const members = prev.juryShowcase.members;
            const src = members.find((m) => m.id === payload.sourceId);
            const tgt = members.find((m) => m.id === targetId);
            if (!src || !tgt) return prev;
            const srcPhoto = src.photoUrl;
            const tgtPhoto = tgt.photoUrl;
            return {
              ...prev,
              juryShowcase: {
                ...prev.juryShowcase,
                members: members.map((m) =>
                  m.id === payload.sourceId
                    ? { ...m, photoUrl: tgtPhoto }
                    : m.id === targetId
                      ? { ...m, photoUrl: srcPhoto }
                      : m
                ),
              },
            };
          });
        } else if (typeof payload.photoUrl === 'string') {
          updateJuryMember(targetId, { photoUrl: payload.photoUrl });
        }
      } catch {
        // Ignore malformed drag payload
      }
    }
  };

  const handleDropOnSpeechAvatar = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragTarget(null);

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const dataUrl = await compressPhotoToDataUrl(file);
        updateSpeechField('photoUrl', dataUrl);
      } catch {
        // Ignore invalid image drop
      }
      return;
    }

    const photoRaw = e.dataTransfer.getData('application/x-jury-photo');
    if (photoRaw) {
      try {
        const payload = JSON.parse(photoRaw) as { photoUrl?: string };
        if (typeof payload.photoUrl === 'string') {
          updateSpeechField('photoUrl', payload.photoUrl);
        }
      } catch {
        // Ignore malformed drag payload
      }
    }
  };

  const { hours, minutes, seconds } = formatHMS(remainingMs);
  const isNonTimerMode =
    state.layoutMode === 'spotlight_qr' ||
    state.layoutMode === 'jury_showcase' ||
    state.layoutMode === 'speech_mode';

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
    <div className="stage-root min-h-screen w-full bg-[#020816] text-slate-100 pb-10 font-sans">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#020816]/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/logos/hacknorth.png"
              alt="HackNorth"
              className="h-6 w-auto object-contain"
            />
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono-tech text-[11px] text-emerald-300">
              STAGE ADMIN
            </span>
          </div>

          <div className="flex items-center gap-2.5">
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
              {sseStatus === 'connected' ? 'Remote SSE' : 'Local Sync'}
            </span>

            <a
              href="/stage"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-400/20 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Stage
            </a>

            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-5">
        {/* Live Mode Return Banner */}
        {isNonTimerMode && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2.5 shadow-lg">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              <p className="text-xs sm:text-sm font-semibold text-cyan-100">
                Active Mode:{' '}
                {state.layoutMode === 'speech_mode'
                  ? 'Speech Mode (1 Speaker, Timer Hidden)'
                  : state.layoutMode === 'jury_showcase'
                    ? 'Jury Panel (Timer Hidden)'
                    : state.announcement?.active
                      ? 'Spotlight Announcement'
                      : 'Spotlight QR Code'}
              </p>
            </div>
            <button
              type="button"
              onClick={returnToTimerMode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Timer
            </button>
          </div>
        )}

        {/* Row 1: Compact Timer + 1-Click Stage Mode Switcher */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/85 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="font-mono-tech text-3xl sm:text-4xl font-extrabold tracking-wider text-white">
                  {hours}:{minutes}:{seconds}
                </div>
                <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[11px] text-slate-400">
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
                    status:{' '}
                    <span className="text-[#FB7185] font-semibold">
                      {state.text.statusTag || 'ready'}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {!state.timer.isRunning ? (
                <button
                  type="button"
                  onClick={handleStartResume}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 transition cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePause}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2 text-xs font-bold text-slate-950 transition cursor-pointer"
                >
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </button>
              )}

              <button
                type="button"
                onClick={() => setExactDuration(DEFAULT_DURATION_MS)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-white transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                24h
              </button>

              {[-5, -1, 1, 5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => nudgeMinutes(delta)}
                  className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-2 font-mono-tech text-xs font-semibold text-slate-200 transition cursor-pointer"
                >
                  {delta > 0 ? `+${delta}m` : `${delta}m`}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {DURATION_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setExactDuration(p.ms)}
                  className="rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-400/50 hover:text-cyan-200 px-2.5 py-1 font-mono-tech text-[11px] text-slate-300 transition cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleApplyCustomHMS} className="flex items-center gap-1.5">
              <input
                type="text"
                value={customHMS}
                onChange={(e) => setCustomHMS(e.target.value)}
                placeholder="01:00:00"
                aria-label="Custom duration HH:MM:SS"
                className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono-tech text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg border border-cyan-400/35 bg-cyan-400/15 hover:bg-cyan-400/25 px-3 py-1 text-xs font-bold text-cyan-200 transition cursor-pointer"
              >
                Set Time
              </button>
            </form>
          </div>

          {/* Stage Display Mode Switcher */}
          <div className="pt-3 border-t border-slate-800/90">
            <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400 mb-2">
              Live Stage Display Mode
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={returnToTimerMode}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 px-2.5 text-xs font-bold transition cursor-pointer ${
                  !isNonTimerMode
                    ? 'border-emerald-400 bg-emerald-400/15 text-emerald-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                Timer
              </button>
              <button
                type="button"
                onClick={showAnnouncementOnStage}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 px-2.5 text-xs font-bold transition cursor-pointer ${
                  state.layoutMode === 'spotlight_qr' && state.announcement?.active
                    ? 'border-rose-400 bg-rose-400/15 text-rose-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Megaphone className="h-3.5 w-3.5" />
                Announcement
              </button>
              <button
                type="button"
                onClick={showQrOnStage}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 px-2.5 text-xs font-bold transition cursor-pointer ${
                  state.layoutMode === 'spotlight_qr' && !state.announcement?.active
                    ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                QR Code
              </button>
              <button
                type="button"
                onClick={showSpeechOnStage}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 px-2.5 text-xs font-bold transition cursor-pointer ${
                  state.layoutMode === 'speech_mode'
                    ? 'border-amber-300 bg-amber-300/15 text-amber-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                Speech (1 Jury)
              </button>
              <button
                type="button"
                onClick={showJuryOnStage}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 px-2.5 text-xs font-bold transition cursor-pointer ${
                  state.layoutMode === 'jury_showcase'
                    ? 'border-amber-300 bg-amber-300/15 text-amber-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Award className="h-3.5 w-3.5" />
                Jury Grid
              </button>
            </div>
          </div>
        </section>

        {/* Row 2: Tabbed Spotlight/Speaker Editor (Left) + Compact Settings (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Clean Tabbed Content Panel */}
          <section className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-950/85 overflow-hidden">
            {/* Compact Tab Bar */}
            <div className="grid grid-cols-4 border-b border-slate-800 bg-slate-900/60">
              {(
                [
                  { id: 'announcement', label: 'Announcement', icon: Megaphone },
                  { id: 'qr', label: 'QR Code', icon: QrCode },
                  { id: 'speech', label: 'Speech Mode', icon: Mic },
                  { id: 'jury', label: 'Jury Grid', icon: Award },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center justify-center gap-1.5 py-3 px-2 text-xs font-bold border-b-2 transition cursor-pointer ${
                      active
                        ? 'border-cyan-400 bg-slate-950 text-white'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-5 space-y-4">
              {/* TAB 1: ANNOUNCEMENT */}
              {activeTab === 'announcement' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Announcement Title
                    </label>
                    <input
                      type="text"
                      value={announceTitle}
                      onChange={(e) => setAnnounceTitle(e.target.value)}
                      placeholder="Announcement Title"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Message
                    </label>
                    <textarea
                      rows={3}
                      value={announceMessage}
                      onChange={(e) => setAnnounceMessage(e.target.value)}
                      placeholder="Announcement Message"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={showAnnouncementOnStage}
                      className="flex-1 rounded-xl bg-[#FB7185] hover:bg-rose-400 py-2.5 px-4 text-xs font-bold text-slate-950 transition cursor-pointer"
                    >
                      Show Announcement on Stage
                    </button>
                    <button
                      type="button"
                      onClick={returnToTimerMode}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Timer
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: QR CODE */}
              {activeTab === 'qr' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      QR Title
                    </label>
                    <input
                      type="text"
                      value={state.qrOverlay.title}
                      onChange={(e) =>
                        updateState((prev) => ({
                          ...prev,
                          qrOverlay: { ...prev.qrOverlay, title: e.target.value },
                        }))
                      }
                      placeholder="Submit on Devfolio"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Subtitle / Instructions
                    </label>
                    <input
                      type="text"
                      value={state.qrOverlay.description ?? ''}
                      onChange={(e) =>
                        updateState((prev) => ({
                          ...prev,
                          qrOverlay: {
                            ...prev.qrOverlay,
                            description: e.target.value,
                          },
                        }))
                      }
                      placeholder="Scan with your phone camera"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Target URL
                    </label>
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
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5">
                      <LayoutPanelLeft className="h-3.5 w-3.5 text-cyan-300" />
                      Timer Position (Applies to Announcement & QR)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        {
                          value: 'content_left_timer_right' as SpotlightPlacement,
                          label: 'Left Card • Right Timer',
                        },
                        {
                          value: 'timer_left_content_right' as SpotlightPlacement,
                          label: 'Left Timer • Right Card',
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
                            (state.spotlightPlacement ??
                              'content_left_timer_right') === opt.value
                              ? 'border-cyan-400 bg-cyan-400/15 text-cyan-100'
                              : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={showQrOnStage}
                      className="flex-1 rounded-xl bg-cyan-400 hover:bg-cyan-300 py-2.5 px-4 text-xs font-bold text-slate-950 transition cursor-pointer"
                    >
                      Show QR Card on Stage
                    </button>
                    <button
                      type="button"
                      onClick={returnToTimerMode}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Timer
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: SPEECH MODE (SINGLE JURY / SPEAKER, NO TIMER) */}
              {activeTab === 'speech' && (
                <div className="space-y-3.5">
                  <p className="text-xs text-slate-400">
                    Keeps the HackNorth logo & headers, hides the timer, and spotlights one speaker/jury member.
                  </p>

                  {/* Optional Quick-Fill from Jury List */}
                  {state.juryShowcase.members.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-400 mr-1">
                        Quick-fill:
                      </span>
                      {state.juryShowcase.members.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => loadJuryMemberIntoSpeech(m)}
                          className="rounded-lg border border-slate-700 bg-slate-900 hover:border-amber-300/50 hover:text-amber-200 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition cursor-pointer"
                        >
                          {m.name || 'Unnamed'}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-400 mr-1">
                      Stored Photos (click or drag):
                    </span>
                    {STORED_JURY_PHOTOS.map((pic) => (
                      <button
                        key={pic.url}
                        type="button"
                        draggable
                        onDragStart={(e) =>
                          e.dataTransfer.setData(
                            'application/x-jury-photo',
                            JSON.stringify({ photoUrl: pic.url })
                          )
                        }
                        onClick={() => updateSpeechField('photoUrl', pic.url)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-400/50 px-2 py-0.5 text-[11px] text-slate-200 cursor-pointer"
                      >
                        <img
                          src={pic.url}
                          alt={pic.label}
                          className="h-4 w-4 rounded object-cover object-top"
                        />
                        {pic.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-3.5 items-start">
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragTarget('speech-avatar');
                      }}
                      onDragLeave={() => setDragTarget(null)}
                      onDrop={(e) => void handleDropOnSpeechAvatar(e)}
                      className="shrink-0 flex flex-col items-center gap-2"
                    >
                      <div
                        className={`h-20 w-20 rounded-2xl border bg-slate-900 overflow-hidden flex items-center justify-center transition ${
                          dragTarget === 'speech-avatar'
                            ? 'border-cyan-300 ring-2 ring-cyan-400/50'
                            : 'border-cyan-400/35'
                        }`}
                        title="Drop photo file or drag a stored photo here"
                      >
                        {state.speechSpotlight.photoUrl ? (
                          <img
                            src={state.speechSpotlight.photoUrl}
                            alt={state.speechSpotlight.name || 'Speaker'}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="font-mono-tech text-[10px] text-center px-1 text-slate-400">
                            TEXT ONLY
                          </span>
                        )}
                      </div>
                      <label className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 cursor-pointer">
                        <Upload className="h-3 w-3" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void handleSpeechPhotoUpload(e)}
                        />
                      </label>
                    </div>

                    <div className="flex-1 min-w-0 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={state.speechSpotlight.name}
                          onChange={(e) => updateSpeechField('name', e.target.value)}
                          placeholder="Speaker / Jury Name"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-white focus:border-amber-300 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={state.speechSpotlight.badge}
                          onChange={(e) => updateSpeechField('badge', e.target.value)}
                          placeholder="Tag (e.g. JURY ADDRESS)"
                          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tech text-xs text-amber-200 focus:border-amber-300 focus:outline-none"
                        />
                      </div>

                      <input
                        type="text"
                        value={state.speechSpotlight.role}
                        onChange={(e) => updateSpeechField('role', e.target.value)}
                        placeholder="Role & Organization (e.g. Principal AI Architect)"
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-cyan-200 focus:border-amber-300 focus:outline-none"
                      />

                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={
                            state.speechSpotlight.photoUrl.startsWith('data:')
                              ? '[Uploaded Image]'
                              : state.speechSpotlight.photoUrl
                          }
                          onChange={(e) =>
                            updateSpeechField('photoUrl', e.target.value)
                          }
                          readOnly={state.speechSpotlight.photoUrl.startsWith('data:')}
                          placeholder="Or paste photo URL (https://...)"
                          className="flex-1 min-w-0 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono-tech text-[11px] text-slate-300 focus:border-amber-300 focus:outline-none"
                        />
                        {state.speechSpotlight.photoUrl && (
                          <button
                            type="button"
                            onClick={() => updateSpeechField('photoUrl', '')}
                            className="rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 text-[11px] text-slate-300 cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={showSpeechOnStage}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 py-2.5 px-4 text-xs font-bold text-slate-950 transition cursor-pointer"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      Show Speech Mode on Stage
                    </button>
                    <button
                      type="button"
                      onClick={returnToTimerMode}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Timer
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: JURY GRID */}
              {activeTab === 'jury' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={state.juryShowcase.heading}
                      onChange={(e) => updateJuryField('heading', e.target.value)}
                      placeholder="Panel Heading (e.g. Judging Panel)"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={state.juryShowcase.message}
                      onChange={(e) => updateJuryField('message', e.target.value)}
                      placeholder="Optional stage message (blank = hidden)"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none"
                    />
                  </div>

                  {/* Stored Website Photos (Drag onto any judge to assign/swap) */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono-tech text-slate-400">
                      Stored Photos (drag onto a judge or drop files):
                    </span>
                    {STORED_JURY_PHOTOS.map((pic) => (
                      <div
                        key={pic.url}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData(
                            'application/x-jury-photo',
                            JSON.stringify({ photoUrl: pic.url })
                          );
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 cursor-grab active:cursor-grabbing hover:border-cyan-400/50 transition"
                        title={`Drag ${pic.label} photo onto any judge card`}
                      >
                        <img
                          src={pic.url}
                          alt={pic.label}
                          className="h-5 w-5 rounded object-cover object-top"
                        />
                        <span className="text-[11px] text-slate-200">{pic.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono-tech uppercase tracking-wider text-slate-400">
                      Members ({state.juryShowcase.members.length}) • Drag cards or avatars to reorder / swap
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={resetDefaultJury}
                        className="rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition cursor-pointer"
                      >
                        Reset 5 Jury
                      </button>
                      <button
                        type="button"
                        onClick={addJuryMember}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-400/12 hover:bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-200 transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Member
                      </button>
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto pr-1 space-y-2.5">
                    {state.juryShowcase.members.map((member, index) => (
                      <div
                        key={member.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData(
                            'application/x-jury-order',
                            member.id
                          );
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragTarget(member.id);
                        }}
                        onDragLeave={() => setDragTarget(null)}
                        onDrop={(e) => void handleDropOnMember(member.id, e)}
                        className={`rounded-xl border bg-slate-900/60 p-3 flex gap-2.5 items-center transition ${
                          dragTarget === member.id
                            ? 'border-cyan-300 ring-2 ring-cyan-400/40'
                            : 'border-slate-800'
                        }`}
                      >
                        <span
                          className="text-slate-500 hover:text-slate-300 cursor-grab active:cursor-grabbing shrink-0"
                          title="Drag to reorder"
                        >
                          <GripVertical className="h-4 w-4" />
                        </span>

                        <label
                          draggable={Boolean(member.photoUrl)}
                          onDragStart={(e) => {
                            e.stopPropagation();
                            if (member.photoUrl) {
                              e.dataTransfer.setData(
                                'application/x-jury-photo',
                                JSON.stringify({
                                  photoUrl: member.photoUrl,
                                  sourceId: member.id,
                                })
                              );
                            }
                          }}
                          title="Click to upload, drop image file, or drag onto another judge to swap photos"
                          className="shrink-0 h-14 w-14 rounded-xl border border-cyan-400/35 bg-slate-950 overflow-hidden flex items-center justify-center cursor-pointer hover:border-cyan-300"
                        >
                          {member.photoUrl ? (
                            <img
                              src={member.photoUrl}
                              alt={member.name || `Judge ${index + 1}`}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Upload className="h-4 w-4 text-slate-400" />
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => void handleJuryPhotoUpload(member.id, e)}
                          />
                        </label>

                        <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={member.name}
                            onChange={(e) =>
                              updateJuryMember(member.id, { name: e.target.value })
                            }
                            placeholder="Jury Name"
                            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-cyan-400 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={member.role}
                            onChange={(e) =>
                              updateJuryMember(member.id, { role: e.target.value })
                            }
                            placeholder="Role (optional)"
                            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                          />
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
                            placeholder="Photo URL or click avatar to upload"
                            className="sm:col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono-tech text-[11px] text-cyan-200 focus:border-cyan-400 focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => removeJuryMember(member.id)}
                            title="Remove jury member"
                            aria-label="Remove jury member"
                            className="rounded-lg border border-slate-700 bg-slate-950 hover:border-rose-400/50 hover:text-rose-300 p-1.5 text-slate-400 transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          {member.photoUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                updateJuryMember(member.id, { photoUrl: '' })
                              }
                              className="rounded-lg border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-white cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={showJuryOnStage}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 py-2.5 px-4 text-xs font-bold text-slate-950 transition cursor-pointer"
                    >
                      <Award className="h-3.5 w-3.5" />
                      Show Jury Grid on Stage
                    </button>
                    <button
                      type="button"
                      onClick={returnToTimerMode}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Timer
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Right: Compact Status, Scenery & Text Controls */}
          <div className="lg:col-span-5 space-y-5">
            {/* Status + Weather + Props */}
            <section className="rounded-2xl border border-slate-800 bg-slate-950/85 p-5 space-y-4">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-white mb-2.5">
                  <Sparkles className="h-4 w-4 text-emerald-300" />
                  Status & Atmosphere
                </h2>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {QUICK_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateTextField('statusTag', st)}
                      className={`rounded-lg border px-2.5 py-1 font-mono-tech text-[11px] font-bold transition cursor-pointer ${
                        state.text.statusTag === st
                          ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={state.text.statusTag}
                  onChange={(e) => updateTextField('statusTag', e.target.value)}
                  placeholder="Custom status..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono-tech text-xs text-[#FB7185] focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-slate-800/80">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Snowfall
                  </label>
                  <select
                    value={state.snowIntensity}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        snowIntensity: e.target.value as SnowIntensity,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono-tech text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="off">Off</option>
                    <option value="gentle">Gentle</option>
                    <option value="medium">Medium</option>
                    <option value="blizzard">Blizzard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Top Fairy Lights
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        fairyLightsEnabled: !prev.fairyLightsEnabled,
                      }))
                    }
                    className={`w-full rounded-xl border py-1.5 font-mono-tech text-xs font-bold transition cursor-pointer ${
                      state.fairyLightsEnabled
                        ? 'border-amber-300/50 bg-amber-300/15 text-amber-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400'
                    }`}
                  >
                    {state.fairyLightsEnabled ? 'Lights: ON' : 'Lights: OFF'}
                  </button>
                </div>
              </div>

              <div className="pt-1 border-t border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Snowflake className="h-3.5 w-3.5 text-cyan-300" />
                    Stage Props
                  </span>
                  <div className="flex gap-1.5">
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
                      className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-200 cursor-pointer"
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
                      className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-300 cursor-pointer"
                    >
                      All Off
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      key: 'showFestiveProps' as const,
                      label: 'Santa Sleigh',
                      icon: Sparkles,
                      active: state.showFestiveProps,
                    },
                    {
                      key: 'showMountains' as const,
                      label: 'Mountains',
                      icon: Mountain,
                      active: state.showMountains,
                    },
                    {
                      key: 'showPineTrees' as const,
                      label: 'Pine Trees',
                      icon: Trees,
                      active: state.showPineTrees,
                    },
                    {
                      key: 'showHomesAndGifts' as const,
                      label: 'Homes & Gifts',
                      icon: Home,
                      active: state.showHomesAndGifts,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            [item.key]: !prev[item.key],
                          }))
                        }
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono-tech text-[11px] font-bold transition cursor-pointer ${
                          item.active
                            ? 'border-cyan-400/45 bg-cyan-400/12 text-cyan-100'
                            : 'border-slate-700 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="h-3.5 w-3.5" />
                          {item.label}
                        </span>
                        <span>{item.active ? 'ON' : 'OFF'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Compact Stage Text */}
            <section className="rounded-2xl border border-slate-800 bg-slate-950/85 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Type className="h-4 w-4 text-emerald-300" />
                  Stage Labels
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      text: { ...DEFAULT_STAGE_STATE.text },
                    }))
                  }
                  className="text-[11px] font-mono-tech text-slate-400 hover:text-white underline cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <input
                type="text"
                value={state.text.subtitle}
                onChange={(e) => updateTextField('subtitle', e.target.value)}
                placeholder="Edition Subtitle"
                aria-label="Edition Subtitle"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              <input
                type="text"
                value={state.text.tagline}
                onChange={(e) => updateTextField('tagline', e.target.value)}
                placeholder="Date / Tagline"
                aria-label="Date / Tagline"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              <input
                type="text"
                value={state.text.venue}
                onChange={(e) => updateTextField('venue', e.target.value)}
                placeholder="Venue"
                aria-label="Auditorium / Venue"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={state.text.hoursLabel}
                  onChange={(e) => updateTextField('hoursLabel', e.target.value)}
                  aria-label="Hours Label"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono-tech text-[11px] text-white text-center focus:border-cyan-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={state.text.minutesLabel}
                  onChange={(e) => updateTextField('minutesLabel', e.target.value)}
                  aria-label="Minutes Label"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono-tech text-[11px] text-white text-center focus:border-cyan-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={state.text.secondsLabel}
                  onChange={(e) => updateTextField('secondsLabel', e.target.value)}
                  aria-label="Seconds Label"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono-tech text-[11px] text-white text-center focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};
