export type PresetStatusTag =
  | 'ready'
  | 'hacking_live'
  | 'mentoring_round'
  | 'judging_phase'
  | 'final_sprint'
  | 'completed';

export type SceneId =
  | 'nordic_polar_village'
  | 'glacier_frozen_lake'
  | 'terminal_matrix'
  | 'auditorium_finale'
  | 'starlight_aurora_ridge'
  | 'candy_cane_gala';

export type LayoutMode =
  | 'hero_countdown'
  | 'split_schedule'
  | 'spotlight_qr'
  | 'jury_showcase'
  | 'speech_mode';

export type SpotlightPlacement =
  | 'content_left_timer_right'
  | 'timer_left_content_right'
  | 'top_docked_center';

export type DigitStyle = 'soft_snow' | 'frosted_icicle' | 'minimal_glass';

export type SnowIntensity = 'off' | 'gentle' | 'medium' | 'blizzard';

export type SleighMode = 'off' | 'auto_30s';

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  active: boolean;
}

export interface TimerState {
  isRunning: boolean;
  /** Wall-clock epoch ms when timer reaches 00:00:00 (only set when isRunning is true) */
  endTime: number | null;
  /** Remaining ms snapshot when paused */
  remainingMs: number;
  /** Base configured duration in ms */
  durationMs: number;
}

export interface StageText {
  subtitle: string;
  statusTag: string;
  tagline: string;
  venue: string;
  hoursLabel: string;
  minutesLabel: string;
  secondsLabel: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  urgent: boolean;
  active: boolean;
  createdAt: number;
}

export interface QrOverlay {
  active: boolean;
  title: string;
  url: string;
  description?: string;
}

export interface JuryMember {
  id: string;
  name: string;
  role: string;
  photoUrl: string;
}

export interface JuryShowcase {
  heading: string;
  message: string;
  members: JuryMember[];
}

export interface SpeechSpotlight {
  badge: string;
  name: string;
  role: string;
  details: string;
  photoUrl: string;
}

export interface StageState {
  timer: TimerState;
  text: StageText;
  announcement: Announcement | null;
  /** Monotonic counter incremented when the festive chime is triggered */
  chimeNonce: number;
  /** Selected visual scene (4 completely distinct components) */
  sceneId: SceneId;
  /** Selected stage layout structure */
  layoutMode: LayoutMode;
  /** Placement of timer vs announcement/QR when spotlight mode is active */
  spotlightPlacement: SpotlightPlacement;
  /** Digit visual style */
  digitStyle: DigitStyle;
  /** Snowfall intensity */
  snowIntensity: SnowIntensity;
  /** Top fairy string lights toggle */
  fairyLightsEnabled: boolean;
  /** Santa sleigh mode */
  sleighMode: SleighMode;
  /** Monotonic counter incremented to trigger Santa's sleigh flight immediately */
  sleighNonce: number;
  /** Monotonic counter incremented to trigger a 5s celebration sparkle burst */
  celebrationNonce: number;
  /** Editable live event schedule for Split Schedule mode */
  schedule: ScheduleItem[];
  /** On-demand / Spotlight QR card */
  qrOverlay: QrOverlay;
  /** Jury Panel showcase (hides timer completely) */
  juryShowcase: JuryShowcase;
  /** Single-speaker / Jury speech spotlight (keeps HackNorth logo, hides timer) */
  speechSpotlight: SpeechSpotlight;
  /** Show/hide top partner logo bar */
  showHeaderLogos: boolean;
  /** Show 24h elapsed progress bar beneath clock */
  showProgressBar: boolean;
  /** Show/hide festive flying Santa sleigh */
  showFestiveProps: boolean;
  /** Show/hide layered polar mountains */
  showMountains: boolean;
  /** Show/hide pine trees with blinking fairy lights */
  showPineTrees: boolean;
  /** Show/hide cozy glowing cottages and wrapped gifts */
  showHomesAndGifts: boolean;
  updatedAt: number;
}

export const HACKATHON_TRACKS = [
  'AI & Machine Learning',
  'RAG & AI Agents',
  'Computer Vision',
  'Hardware',
  'Open Innovation',
];

export const SCENE_OPTIONS: {
  value: SceneId;
  label: string;
  description: string;
}[] = [
  {
    value: 'nordic_polar_village',
    label: 'Nordic Polar Village',
    description: 'Misty mountains, glowing cabins, snowman & penguins',
  },
  {
    value: 'glacier_frozen_lake',
    label: 'Glacier & Frozen Lake',
    description: 'Faceted ice cliffs, aurora lake reflection & icicles',
  },
  {
    value: 'terminal_matrix',
    label: 'HackNorth Terminal Matrix',
    description: 'Grid horizon, </> LED code tree & falling code bits',
  },
  {
    value: 'auditorium_finale',
    label: 'Auditorium Finale',
    description: 'Volumetric spotlights, 24h progress ring & crimson aurora',
  },
  {
    value: 'starlight_aurora_ridge',
    label: 'Starlight Aurora Ridge',
    description: 'Deep sapphire nebula, silver-violet aurora & crescent moon',
  },
  {
    value: 'candy_cane_gala',
    label: 'Winter Gala & Bokeh',
    description: 'Warm golden bokeh lights, evergreen silhouettes & festive glow',
  },
];

export const LAYOUT_OPTIONS: {
  value: LayoutMode;
  label: string;
  description: string;
}[] = [
  {
    value: 'hero_countdown',
    label: 'Hero Clock',
    description: 'Full-screen centered HH:MM:SS stage clock',
  },
  {
    value: 'split_schedule',
    label: 'Split Schedule & Tracks',
    description: 'Clock on left, 5 tracks & live timeline on right',
  },
  {
    value: 'spotlight_qr',
    label: 'Spotlight & QR',
    description: 'Top-docked timer + large announcement & QR card',
  },
];

export const DEFAULT_SCHEDULE: ScheduleItem[] = [
  { id: '1', time: '10:00 AM', title: 'Kickoff & Opening Ceremony', active: true },
  { id: '2', time: '03:00 PM', title: 'Mentoring Round 1', active: false },
  { id: '3', time: '08:30 PM', title: 'Dinner Served', active: false },
  { id: '4', time: '12:00 AM', title: 'Midnight Checkpoint', active: false },
  { id: '5', time: '09:00 AM', title: 'Final Submission & Pitching', active: false },
];

export const STORED_JURY_PHOTOS: { label: string; url: string }[] = [
  { label: 'Gowtham', url: '/jury/gowtham.jpeg' },
  { label: 'Vishal', url: '/jury/vishal.jpeg' },
  { label: 'Naveen', url: '/jury/naveen.jpeg' },
];

export const DEFAULT_DURATION_MS = 24 * 60 * 60 * 1000; // 24:00:00

export const DEFAULT_STAGE_STATE: StageState = {
  timer: {
    isRunning: false,
    endTime: null,
    remainingMs: DEFAULT_DURATION_MS,
    durationMs: DEFAULT_DURATION_MS,
  },
  text: {
    subtitle: 'Polar Edition',
    statusTag: 'ready',
    tagline: '17 – 18 December 2026 • 24-Hour Hybrid Hackathon',
    venue: 'Kamaraj Auditorium, VIT Chennai',
    hoursLabel: 'HOURS',
    minutesLabel: 'MINUTES',
    secondsLabel: 'SECONDS',
  },
  announcement: null,
  chimeNonce: 0,
  sceneId: 'nordic_polar_village',
  layoutMode: 'hero_countdown',
  spotlightPlacement: 'content_left_timer_right',
  digitStyle: 'soft_snow',
  snowIntensity: 'medium',
  fairyLightsEnabled: true,
  sleighMode: 'auto_30s',
  sleighNonce: 0,
  celebrationNonce: 0,
  schedule: DEFAULT_SCHEDULE,
  qrOverlay: {
    active: false,
    title: 'Submit on Devfolio',
    url: 'https://devfolio.co',
    description: 'Scan with your phone camera to open the portal.',
  },
  juryShowcase: {
    heading: 'Judging Panel',
    message: 'Welcome to the HackNorth: Polar Edition Final Evaluation.',
    members: [
      {
        id: 'jury-gowtham',
        name: 'Gowtham',
        role: 'Business Analyst, Wipro Technologies',
        photoUrl: '/jury/gowtham.jpeg',
      },
      {
        id: 'jury-vishal',
        name: 'Vishal',
        role: 'Python Developer, Cognizant Technologies',
        photoUrl: '/jury/vishal.jpeg',
      },
      {
        id: 'jury-venkataramana',
        name: 'Venkataramana',
        role: 'Engineer, R&AE, Renault Nissan Technology',
        photoUrl: '',
      },
      {
        id: 'jury-dhanasekaran',
        name: 'Dhanasekaran Srinivasan',
        role: 'DFIR Analyst, Innefu Labs, LEA',
        photoUrl: '',
      },
      {
        id: 'jury-naveen',
        name: 'Naveen Nithya Kalyan',
        role: 'Deep Tech Builder, Qbulgaria',
        photoUrl: '/jury/naveen.jpeg',
      },
    ],
  },
  speechSpotlight: {
    badge: 'JURY ADDRESS',
    name: 'Gowtham',
    role: 'Business Analyst, Wipro Technologies',
    details:
      'Evaluating problem clarity, product viability, and real-world impact across HackNorth Polar Edition tracks.',
    photoUrl: '/jury/gowtham.jpeg',
  },
  showHeaderLogos: true,
  showProgressBar: false,
  showFestiveProps: true,
  showMountains: true,
  showPineTrees: true,
  showHomesAndGifts: true,
  updatedAt: Date.now(),
};

export const STATUS_PRESETS: { value: PresetStatusTag; label: string }[] = [
  { value: 'ready', label: 'ready' },
  { value: 'hacking_live', label: 'hacking_live' },
  { value: 'mentoring_round', label: 'mentoring_round' },
  { value: 'judging_phase', label: 'judging_phase' },
  { value: 'final_sprint', label: 'final_sprint' },
  { value: 'completed', label: 'completed' },
];

export const ANNOUNCEMENT_PRESETS: {
  label: string;
  title: string;
  message: string;
  urgent: boolean;
}[] = [
  {
    label: 'HACKING BEGINS',
    title: 'HACKING BEGINS',
    message: 'The 24-hour clock is live! Pick your track, open your repo, and start building.',
    urgent: true,
  },
  {
    label: 'MENTORING ROUND',
    title: 'MENTORING ROUND',
    message: 'Mentors are now circulating across the auditorium. Keep your pitch & architecture ready.',
    urgent: false,
  },
  {
    label: 'DINNER SERVED',
    title: 'DINNER SERVED',
    message: 'Hot dinner is now being served at the dining bay. Please take turns by team.',
    urgent: false,
  },
  {
    label: 'MIDNIGHT COFFEE',
    title: 'MIDNIGHT COFFEE',
    message: 'Midnight coffee & snacks are now served! Refuel and keep shipping.',
    urgent: false,
  },
  {
    label: '1 HOUR LEFT',
    title: '1 HOUR LEFT',
    message: 'Final 60 minutes remaining! Freeze new features, polish your demo, and prepare Devfolio submission.',
    urgent: true,
  },
  {
    label: 'HANDS OFF KEYBOARDS',
    title: 'HANDS OFF KEYBOARDS',
    message: 'Time is up! Please step away from your keyboards and prepare for judging.',
    urgent: true,
  },
];
