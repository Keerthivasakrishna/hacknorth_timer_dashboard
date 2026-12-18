import {
  DEFAULT_STAGE_STATE,
  StageState,
  TimerState,
} from '../types/stage';

const STORAGE_KEY = 'hacknorth_polar_stage_state_v1';
const CHANNEL_NAME = 'hacknorth_polar_stage_v1';

let sharedChannel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  if (!sharedChannel) {
    sharedChannel = new BroadcastChannel(CHANNEL_NAME);
  }
  return sharedChannel;
}

export function loadStageState(): StageState {
  if (typeof window === 'undefined') return DEFAULT_STAGE_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STAGE_STATE;
    const parsed = JSON.parse(raw) as Partial<StageState>;
    return {
      timer: { ...DEFAULT_STAGE_STATE.timer, ...parsed.timer },
      text: { ...DEFAULT_STAGE_STATE.text, ...parsed.text },
      announcement: parsed.announcement ?? null,
      chimeNonce: typeof parsed.chimeNonce === 'number' ? parsed.chimeNonce : 0,
      sceneId: parsed.sceneId ?? DEFAULT_STAGE_STATE.sceneId,
      layoutMode: parsed.layoutMode ?? DEFAULT_STAGE_STATE.layoutMode,
      spotlightPlacement:
        parsed.spotlightPlacement ?? DEFAULT_STAGE_STATE.spotlightPlacement,
      digitStyle: parsed.digitStyle ?? DEFAULT_STAGE_STATE.digitStyle,
      snowIntensity: parsed.snowIntensity ?? DEFAULT_STAGE_STATE.snowIntensity,
      fairyLightsEnabled:
        typeof parsed.fairyLightsEnabled === 'boolean'
          ? parsed.fairyLightsEnabled
          : DEFAULT_STAGE_STATE.fairyLightsEnabled,
      sleighMode: parsed.sleighMode ?? DEFAULT_STAGE_STATE.sleighMode,
      sleighNonce: typeof parsed.sleighNonce === 'number' ? parsed.sleighNonce : 0,
      celebrationNonce:
        typeof parsed.celebrationNonce === 'number' ? parsed.celebrationNonce : 0,
      schedule: Array.isArray(parsed.schedule)
        ? parsed.schedule
        : DEFAULT_STAGE_STATE.schedule,
      qrOverlay: {
        ...DEFAULT_STAGE_STATE.qrOverlay,
        ...parsed.qrOverlay,
      },
      juryShowcase: {
        heading:
          typeof parsed.juryShowcase?.heading === 'string'
            ? parsed.juryShowcase.heading
            : DEFAULT_STAGE_STATE.juryShowcase.heading,
        message:
          typeof parsed.juryShowcase?.message === 'string'
            ? parsed.juryShowcase.message
            : DEFAULT_STAGE_STATE.juryShowcase.message,
        members:
          Array.isArray(parsed.juryShowcase?.members) &&
          !(
            parsed.juryShowcase.members.length === 3 &&
            parsed.juryShowcase.members[0]?.id === 'jury-1' &&
            parsed.juryShowcase.members[0]?.name === 'Jury Member 1'
          )
            ? parsed.juryShowcase.members
            : DEFAULT_STAGE_STATE.juryShowcase.members,
      },
      speechSpotlight:
        parsed.speechSpotlight &&
        parsed.speechSpotlight.name !== 'Speaker / Jury Name'
          ? {
              ...DEFAULT_STAGE_STATE.speechSpotlight,
              ...parsed.speechSpotlight,
            }
          : DEFAULT_STAGE_STATE.speechSpotlight,
      showHeaderLogos:
        typeof parsed.showHeaderLogos === 'boolean'
          ? parsed.showHeaderLogos
          : DEFAULT_STAGE_STATE.showHeaderLogos,
      showProgressBar:
        typeof parsed.showProgressBar === 'boolean'
          ? parsed.showProgressBar
          : DEFAULT_STAGE_STATE.showProgressBar,
      showFestiveProps:
        typeof parsed.showFestiveProps === 'boolean'
          ? parsed.showFestiveProps
          : DEFAULT_STAGE_STATE.showFestiveProps,
      showMountains:
        typeof parsed.showMountains === 'boolean'
          ? parsed.showMountains
          : DEFAULT_STAGE_STATE.showMountains,
      showPineTrees:
        typeof parsed.showPineTrees === 'boolean'
          ? parsed.showPineTrees
          : DEFAULT_STAGE_STATE.showPineTrees,
      showHomesAndGifts:
        typeof parsed.showHomesAndGifts === 'boolean'
          ? parsed.showHomesAndGifts
          : DEFAULT_STAGE_STATE.showHomesAndGifts,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return DEFAULT_STAGE_STATE;
  }
}

export function saveStageState(nextState: StageState): StageState {
  const stamped: StageState = {
    ...nextState,
    updatedAt: Date.now(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
  } catch {
    // Ignore storage quota errors
  }
  const ch = getChannel();
  if (ch) {
    ch.postMessage(stamped);
  }
  if (typeof fetch !== 'undefined') {
    void fetch('/api/stage-state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: stamped }),
    }).catch(() => {
      // Offline / Vite-only fallback
    });
  }
  return stamped;
}

export function subscribeStageState(
  onUpdate: (state: StageState) => void
): () => void {
  const ch = getChannel();

  const handleBroadcast = (event: MessageEvent<StageState>) => {
    if (event.data && typeof event.data === 'object') {
      onUpdate(event.data);
    }
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue) as StageState;
        onUpdate(parsed);
      } catch {
        // Ignore malformed JSON
      }
    }
  };

  ch?.addEventListener('message', handleBroadcast);
  window.addEventListener('storage', handleStorage);

  let eventSource: EventSource | null = null;
  if (typeof EventSource !== 'undefined') {
    try {
      eventSource = new EventSource('/api/stage-stream');
      eventSource.onmessage = (ev) => {
        try {
          const remote = JSON.parse(ev.data) as StageState;
          if (remote && typeof remote === 'object') {
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
            } catch {
              // ignore
            }
            onUpdate(remote);
          }
        } catch {
          // ignore
        }
      };
    } catch {
      eventSource = null;
    }
  }

  return () => {
    ch?.removeEventListener('message', handleBroadcast);
    window.removeEventListener('storage', handleStorage);
    eventSource?.close();
  };
}

export function getRemainingMs(timer: TimerState, now = Date.now()): number {
  if (timer.isRunning && timer.endTime !== null) {
    return Math.max(0, timer.endTime - now);
  }
  return Math.max(0, timer.remainingMs);
}

export function formatHMS(ms: number): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  const totalSeconds = Math.ceil(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return {
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
  };
}
