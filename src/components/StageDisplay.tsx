import React, { useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  MapPin,
  Megaphone,
  Mic,
  QrCode,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useStageState } from '../hooks/useStageState';
import { formatHMS, getRemainingMs } from '../lib/stageSync';
import { JuryMember, SpeechSpotlight } from '../types/stage';
import { FairyLights } from './FairyLights';
import { PolarBackdropCanvas } from './PolarBackdropCanvas';
import { PolarSceneProps } from './PolarSceneProps';
import { SantaSleighFlyby } from './SantaSleighFlyby';
import { SnowCappedDigit } from './SnowCappedDigit';

const JuryCard: React.FC<{ member: JuryMember; compact: boolean }> = ({
  member,
  compact,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [member.photoUrl]);

  const showImg = Boolean(member.photoUrl.trim()) && !imgError;

  return (
    <article className="w-full flex flex-col items-center text-center">
      {showImg ? (
        <>
          <img
            src={member.photoUrl}
            alt={member.name || 'Jury Member'}
            onError={() => setImgError(true)}
            className={`block w-auto h-auto max-w-full rounded-2xl border border-cyan-300/35 shadow-[0_14px_38px_rgba(0,0,0,0.68)] object-contain ${
              compact
                ? 'max-h-[clamp(130px,24dvh,230px)]'
                : 'max-h-[clamp(175px,35dvh,355px)]'
            }`}
          />

          <h2
            className={`mt-2.5 font-bold tracking-tight text-white leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] ${
              compact
                ? 'text-[clamp(0.9rem,1.25vw,1.2rem)]'
                : 'text-[clamp(0.98rem,1.45vw,1.35rem)]'
            }`}
          >
            {member.name.trim() || 'Jury Member'}
          </h2>

          {member.role.trim() && (
            <p
              className={`mt-0.5 font-medium text-cyan-200/90 leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] ${
                compact
                  ? 'text-[clamp(0.7rem,0.9vw,0.88rem)]'
                  : 'text-[clamp(0.75rem,1vw,0.96rem)]'
              }`}
            >
              {member.role}
            </p>
          )}
        </>
      ) : (
        <div
          className={`w-full rounded-2xl border border-cyan-300/35 bg-gradient-to-br from-[#081f3a]/90 via-[#041122]/90 to-[#0a2740]/90 backdrop-blur-md shadow-[0_14px_38px_rgba(0,0,0,0.68)] px-4 py-5 flex flex-col items-center justify-center text-center ${
            compact
              ? 'h-[clamp(130px,24dvh,230px)] max-w-[clamp(140px,13vw,220px)]'
              : 'h-[clamp(175px,35dvh,355px)] max-w-[clamp(155px,16.5vw,260px)]'
          }`}
        >
          <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-amber-300/90">
            <Award className="h-3 w-3" />
            Jury
          </span>
          <div className="my-2.5 h-0.5 w-10 rounded-full bg-gradient-to-r from-cyan-400/70 to-emerald-400/70" />
          <h2
            className={`font-extrabold tracking-tight text-white leading-tight break-words ${
              compact
                ? 'text-[clamp(1rem,1.45vw,1.45rem)]'
                : 'text-[clamp(1.15rem,1.85vw,1.8rem)]'
            }`}
          >
            {member.name.trim() || 'Jury Member'}
          </h2>
          {member.role.trim() && (
            <p
              className={`mt-2.5 font-medium text-cyan-200/90 leading-snug ${
                compact
                  ? 'text-[clamp(0.7rem,0.9vw,0.88rem)]'
                  : 'text-[clamp(0.75rem,1.02vw,0.96rem)]'
              }`}
            >
              {member.role}
            </p>
          )}
        </div>
      )}
    </article>
  );
};

const SpeechSpotlightCard: React.FC<{ speech: SpeechSpotlight }> = ({
  speech,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [speech.photoUrl]);

  const showImg = Boolean(speech.photoUrl?.trim()) && !imgError;

  if (!showImg) {
    return (
      <section
        aria-label="Speaker Spotlight"
        className="w-full max-w-4xl flex flex-col items-center text-center space-y-3 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]"
      >
        {speech.badge?.trim() && (
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-[#041224]/70 px-4 py-1 font-mono-tech text-[clamp(10px,1.2dvh,12px)] uppercase tracking-[0.22em] text-amber-200 backdrop-blur-md">
            <Mic className="h-3.5 w-3.5 text-amber-300" />
            {speech.badge}
          </div>
        )}

        <h1 className="text-[clamp(2.25rem,4.8vw,4.5rem)] font-extrabold tracking-tight text-white leading-tight">
          {speech.name?.trim() || 'Speaker Name'}
        </h1>

        {speech.role?.trim() && (
          <p className="text-[clamp(1.1rem,2vw,1.75rem)] font-semibold text-cyan-300 leading-snug">
            {speech.role}
          </p>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Speaker Spotlight"
      className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-12 gap-[clamp(20px,3.5vw,48px)] items-center"
    >
      <div className="sm:col-span-5 flex justify-center sm:justify-end">
        <img
          src={speech.photoUrl}
          alt={speech.name || 'Speaker'}
          onError={() => setImgError(true)}
          className="block w-auto h-auto max-w-full max-h-[clamp(220px,42dvh,430px)] rounded-2xl border border-cyan-300/35 shadow-[0_22px_55px_rgba(0,0,0,0.75)] object-contain"
        />
      </div>

      <div className="sm:col-span-7 text-center sm:text-left space-y-2.5 drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]">
        {speech.badge?.trim() && (
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-[#041224]/70 px-3.5 py-1 font-mono-tech text-[clamp(10px,1.2dvh,12px)] uppercase tracking-[0.22em] text-amber-200 backdrop-blur-md">
            <Mic className="h-3.5 w-3.5 text-amber-300" />
            {speech.badge}
          </div>
        )}

        <h1 className="text-[clamp(1.85rem,3.6vw,3.4rem)] font-extrabold tracking-tight text-white leading-tight">
          {speech.name?.trim() || 'Speaker Name'}
        </h1>

        {speech.role?.trim() && (
          <p className="text-[clamp(1.05rem,1.6vw,1.45rem)] font-semibold text-cyan-300 leading-snug">
            {speech.role}
          </p>
        )}
      </div>
    </section>
  );
};

function getStatusDotColor(status: string): string {
  const s = status.toLowerCase();
  if (s.includes('live') || s.includes('hack'))
    return 'bg-emerald-400 shadow-[0_0_10px_#34d399]';
  if (s.includes('schedul') || s.includes('ready'))
    return 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]';
  if (s.includes('complete'))
    return 'bg-indigo-400 shadow-[0_0_10px_#818cf8]';
  return 'bg-rose-400 shadow-[0_0_10px_#fb7185]';
}

export const StageDisplay: React.FC = () => {
  const { state } = useStageState();
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    getRemainingMs(state.timer, Date.now())
  );

  // Strictly lock html/body overflow to prevent any scrollbars on /stage
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyMargin = body.style.margin;
    const prevBodyPadding = body.style.padding;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.margin = '0';
    body.style.padding = '0';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.margin = prevBodyMargin;
      body.style.padding = prevBodyPadding;
    };
  }, []);

  useEffect(() => {
    const syncNow = () => {
      setRemainingMs(getRemainingMs(state.timer, Date.now()));
    };
    syncNow();
    if (!state.timer.isRunning) return;
    const intervalId = window.setInterval(syncNow, 100);
    return () => window.clearInterval(intervalId);
  }, [state.timer]);

  const { hours, minutes, seconds } = formatHMS(remainingMs);
  const effectiveStatus = state.text.statusTag.trim() || 'ready';
  const dotClass = getStatusDotColor(effectiveStatus);
  const isAnnouncement = state.layoutMode === 'spotlight_qr' && state.announcement?.active;
  const isQr = state.layoutMode === 'spotlight_qr' && !state.announcement?.active;
  const placement = state.spotlightPlacement ?? 'content_left_timer_right';

  const renderSpotlightContent = (isSplit: boolean) => {
    if (isAnnouncement && state.announcement) {
      return (
        <section
          className={`w-full rounded-3xl border border-white/15 bg-[#041224]/82 backdrop-blur-2xl shadow-2xl ${
            isSplit
              ? 'p-[clamp(20px,3vw,44px)] text-left'
              : 'max-w-4xl p-[clamp(24px,3.2vw,48px)] text-center'
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/35 bg-rose-400/15 px-4 py-1 font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FB7185]">
            <Megaphone className="h-4 w-4" />
            Stage Announcement
          </div>
          <h1 className="mt-4 text-[clamp(1.65rem,3.4vw,3.35rem)] font-extrabold tracking-tight text-white leading-tight">
            {state.announcement.title}
          </h1>
          <p
            className={`mt-4 text-[clamp(1rem,1.45vw,1.35rem)] text-slate-200/90 leading-relaxed ${
              isSplit ? 'max-w-2xl' : 'max-w-2xl mx-auto'
            }`}
          >
            {state.announcement.message}
          </p>
        </section>
      );
    }

    if (isQr) {
      return (
        <section
          className={`w-full rounded-3xl border border-white/15 bg-[#041224]/82 backdrop-blur-2xl shadow-2xl grid grid-cols-1 sm:grid-cols-12 gap-[clamp(16px,2.5vw,32px)] items-center ${
            isSplit ? 'p-[clamp(20px,2.8vw,40px)]' : 'p-[clamp(24px,3vw,44px)]'
          }`}
        >
          <div className="sm:col-span-5 flex flex-col items-center justify-center">
            <div className="rounded-2xl bg-white p-3.5 shadow-[0_0_40px_rgba(34,211,238,0.25)]">
              <QRCodeSVG
                value={state.qrOverlay.url.trim() || 'https://devfolio.co'}
                size={isSplit ? 176 : 200}
                bgColor="#FFFFFF"
                fgColor="#020617"
                level="M"
              />
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-300">
              <QrCode className="h-4 w-4" />
              Scan QR Code
            </p>
          </div>

          <div className="sm:col-span-7 space-y-3 text-center sm:text-left">
            <h1 className="text-[clamp(1.5rem,3vw,3rem)] font-extrabold tracking-tight text-white leading-tight">
              {state.qrOverlay.title}
            </h1>
            <p className="text-[clamp(0.95rem,1.35vw,1.25rem)] text-slate-200/90 leading-relaxed">
              {state.qrOverlay.description?.trim() ||
                `${state.text.tagline} • ${state.text.venue}`}
            </p>
            <p className="font-mono-tech text-xs sm:text-sm text-cyan-300/85 break-all">
              {state.qrOverlay.url}
            </p>
          </div>
        </section>
      );
    }

    return null;
  };

  const renderSplitTimerColumn = () => (
    <div className="flex flex-col items-center text-center">
      <img
        src="/logos/hacknorth.png"
        alt="HackNorth"
        className="w-[clamp(200px,24vw,380px)] max-h-[11dvh] h-auto object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.5)]"
      />
      <p className="mt-[clamp(3px,0.6dvh,8px)] font-editorial italic text-[clamp(1.35rem,2.6vw,2.75rem)] leading-none tracking-wide text-[#FB7185] drop-shadow-[0_2px_16px_rgba(251,113,133,0.38)]">
        {state.text.subtitle}
        <span className="inline-block ml-1 font-mono-tech not-italic font-bold text-[#FB7185] animate-cursor-blink">
          _
        </span>
      </p>
      <div className="mt-[clamp(6px,1dvh,12px)] inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-[#03130e]/80 px-3.5 py-1 backdrop-blur-md shadow-lg">
        <span className={`h-2 w-2 rounded-full ${dotClass}`} />
        <span className="font-mono-tech text-[clamp(10px,1.2dvh,13px)] tracking-wide text-emerald-300">
          [+] status:{' '}
          <span className="font-semibold text-[#FB7185]">{effectiveStatus}</span>
        </span>
      </div>

      <section
        aria-label="Hackathon Countdown Timer"
        className="mt-[clamp(12px,2.2dvh,26px)] flex items-start justify-center gap-[clamp(2px,0.5vw,10px)]"
      >
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-[clamp(2px,0.4vw,6px)]">
            <SnowCappedDigit
              char={hours[0]}
              variant="soft_snow"
              className="h-[clamp(52px,11.5dvh,124px)] w-[clamp(34px,5.6vw,84px)]"
            />
            <SnowCappedDigit
              char={hours[1]}
              variant="soft_snow"
              className="h-[clamp(52px,11.5dvh,124px)] w-[clamp(34px,5.6vw,84px)]"
            />
          </div>
          <span className="mt-1.5 font-mono-tech text-[clamp(9px,1.1dvh,12px)] uppercase tracking-[0.22em] text-cyan-100/80">
            {state.text.hoursLabel}
          </span>
        </div>

        <SnowCappedDigit
          char=":"
          variant="soft_snow"
          className="h-[clamp(52px,11.5dvh,124px)] w-[clamp(10px,1.6vw,24px)]"
        />

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-[clamp(2px,0.4vw,6px)]">
            <SnowCappedDigit
              char={minutes[0]}
              variant="soft_snow"
              className="h-[clamp(52px,11.5dvh,124px)] w-[clamp(34px,5.6vw,84px)]"
            />
            <SnowCappedDigit
              char={minutes[1]}
              variant="soft_snow"
              className="h-[clamp(52px,11.5dvh,124px)] w-[clamp(34px,5.6vw,84px)]"
            />
          </div>
          <span className="mt-1.5 font-mono-tech text-[clamp(9px,1.1dvh,12px)] uppercase tracking-[0.22em] text-cyan-100/80">
            {state.text.minutesLabel}
          </span>
        </div>

        <SnowCappedDigit
          char=":"
          variant="soft_snow"
          className="h-[clamp(52px,11.5dvh,124px)] w-[clamp(10px,1.6vw,24px)]"
        />

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-[clamp(2px,0.4vw,6px)]">
            <SnowCappedDigit
              char={seconds[0]}
              variant="soft_snow"
              className="h-[clamp(52px,11.5dvh,124px)] w-[clamp(34px,5.6vw,84px)]"
            />
            <SnowCappedDigit
              char={seconds[1]}
              variant="soft_snow"
              className="h-[clamp(52px,11.5dvh,124px)] w-[clamp(34px,5.6vw,84px)]"
            />
          </div>
          <span className="mt-1.5 font-mono-tech text-[clamp(9px,1.1dvh,12px)] uppercase tracking-[0.22em] text-cyan-100/80">
            {state.text.secondsLabel}
          </span>
        </div>
      </section>
    </div>
  );

  return (
    <div className="stage-root relative h-dvh w-screen overflow-hidden select-none bg-[#020617] text-slate-100 flex flex-col justify-between">
      {/* Starry Arctic Night Sky, Flowing Aurora & Snowfall */}
      <PolarBackdropCanvas snowIntensity={state.snowIntensity} />

      {/* Toggleable Polar Scene Props (Mountains, Blinking Pine Trees, Cozy Homes & Gifts) */}
      <PolarSceneProps
        showMountains={state.showMountains}
        showPineTrees={state.showPineTrees}
        showHomesAndGifts={state.showHomesAndGifts}
      />

      {/* Delicate Top Fairy String Lights */}
      <FairyLights enabled={state.fairyLightsEnabled} />

      {/* Automatic Flying Santa Sleigh across the upper sky */}
      <SantaSleighFlyby enabled={state.showFestiveProps} />

      {/* Two-Tier Organizers & Sponsors Header */}
      <header className="relative z-20 shrink-0 w-full px-6 sm:px-12 pt-[clamp(12px,2dvh,22px)] pb-[clamp(4px,0.7dvh,8px)]">
        {/* Exact Two-Tier Organizers & Sponsors Header */}
        <div className="mx-auto max-w-5xl flex flex-col items-center gap-[clamp(6px,1dvh,12px)]">
          {/* Top Row: 3 Organizers (Centered Cluster with VIT in Middle) */}
          <div className="w-full grid grid-cols-3 items-center gap-4 sm:gap-8">
            <div className="flex justify-end">
              <img
                src="/logos/sscs.png"
                alt="IEEE Solid-State Circuits Society"
                className="h-[clamp(50px,6.8dvh,86px)] max-w-full w-auto object-contain"
              />
            </div>
            <div className="flex justify-center">
              <img
                src="/logos/vit.png"
                alt="VIT Chennai Office of Students' Welfare"
                className="h-[clamp(58px,7.8dvh,98px)] max-w-full w-auto object-contain"
              />
            </div>
            <div className="flex justify-start">
              <img
                src="/logos/ai-club.png"
                alt="Artificial Intelligence Club"
                className="h-[clamp(52px,7dvh,88px)] max-w-full w-auto object-contain"
              />
            </div>
          </div>

          {/* Divider Line with centered OUR SPONSORS */}
          <div className="w-full max-w-2xl flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-400/50" />
            <span className="font-sans text-[clamp(9px,1.1dvh,12px)] font-semibold tracking-[0.26em] text-slate-100/90 uppercase">
              OUR SPONSORS
            </span>
            <div className="h-px flex-1 bg-emerald-400/50" />
          </div>

          {/* Second Row: 4 Sponsors evenly spaced */}
          <div className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-4 items-center justify-items-center gap-6 sm:gap-10">
            <img
              src="/logos/ssojet.png"
              alt="SSOJet"
              className="h-[clamp(18px,2.3dvh,28px)] w-auto object-contain opacity-95"
            />
            <img
              src="/logos/devfolio.png"
              alt="Devfolio"
              className="h-[clamp(18px,2.3dvh,28px)] w-auto object-contain opacity-95"
            />
            <img
              src="/logos/codecrafters.png"
              alt="CodeCrafters"
              className="h-[clamp(18px,2.3dvh,28px)] w-auto object-contain opacity-95"
            />
            <img
              src="/logos/adaption.png"
              alt="adaption"
              className="h-[clamp(18px,2.3dvh,28px)] w-auto object-contain opacity-95"
            />
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* MODE 1: TIMER MODE (DEFAULT)                                      */}
      {/* ================================================================= */}
      {state.layoutMode !== 'spotlight_qr' &&
        state.layoutMode !== 'jury_showcase' &&
        state.layoutMode !== 'speech_mode' && (
        <main className="relative z-20 flex-1 min-h-0 flex flex-col items-center justify-center px-4 py-1">
          {/* Scaled-Up Bold Centerpiece HackNorth Title & Santa-Hat Lockup */}
          <div className="flex flex-col items-center text-center">
            <img
              src="/logos/hacknorth.png"
              alt="HackNorth"
              className="w-[clamp(280px,45vw,660px)] max-h-[15dvh] h-auto object-contain drop-shadow-[0_10px_32px_rgba(0,0,0,0.5)]"
            />
            <p className="mt-[clamp(4px,0.7dvh,10px)] font-editorial italic text-[clamp(1.75rem,3.8vw,3.85rem)] leading-none tracking-wide text-[#FB7185] drop-shadow-[0_2px_18px_rgba(251,113,133,0.38)]">
              {state.text.subtitle}
              <span className="inline-block ml-1.5 font-mono-tech not-italic font-bold text-[#FB7185] animate-cursor-blink">
                _
              </span>
            </p>
            <div className="mt-[clamp(6px,1.2dvh,14px)] inline-flex items-center gap-2.5 rounded-full border border-emerald-400/25 bg-[#03130e]/80 px-4 py-1.5 backdrop-blur-md shadow-lg">
              <span className={`h-2 w-2 rounded-full ${dotClass}`} />
              <span className="font-mono-tech text-[clamp(11px,1.4dvh,14px)] tracking-wide text-emerald-300">
                [+] status:{' '}
                <span className="font-semibold text-[#FB7185]">
                  {effectiveStatus}
                </span>
              </span>
            </div>
          </div>

          {/* Floating Snow-Capped Digits (Zero Boxes, Viewport-Locked Scaling) */}
          <section
            aria-label="Hackathon Countdown Timer"
            className="mt-[clamp(12px,2.8dvh,34px)] flex items-start justify-center gap-[clamp(4px,1vw,18px)]"
          >
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-[clamp(4px,0.6vw,10px)]">
                <SnowCappedDigit
                  char={hours[0]}
                  variant="soft_snow"
                  className="h-[clamp(64px,17dvh,188px)] w-[clamp(46px,10vw,138px)]"
                />
                <SnowCappedDigit
                  char={hours[1]}
                  variant="soft_snow"
                  className="h-[clamp(64px,17dvh,188px)] w-[clamp(46px,10vw,138px)]"
                />
              </div>
              <span className="mt-[clamp(6px,1.1dvh,13px)] font-mono-tech text-[clamp(10px,1.3dvh,14px)] uppercase tracking-[0.28em] text-cyan-100/80">
                {state.text.hoursLabel}
              </span>
            </div>

            <SnowCappedDigit
              char=":"
              variant="soft_snow"
              className="h-[clamp(64px,17dvh,188px)] w-[clamp(14px,2.8vw,42px)] mx-0.5 sm:mx-1"
            />

            <div className="flex flex-col items-center">
              <div className="flex items-center gap-[clamp(4px,0.6vw,10px)]">
                <SnowCappedDigit
                  char={minutes[0]}
                  variant="soft_snow"
                  className="h-[clamp(64px,17dvh,188px)] w-[clamp(46px,10vw,138px)]"
                />
                <SnowCappedDigit
                  char={minutes[1]}
                  variant="soft_snow"
                  className="h-[clamp(64px,17dvh,188px)] w-[clamp(46px,10vw,138px)]"
                />
              </div>
              <span className="mt-[clamp(6px,1.1dvh,13px)] font-mono-tech text-[clamp(10px,1.3dvh,14px)] uppercase tracking-[0.28em] text-cyan-100/80">
                {state.text.minutesLabel}
              </span>
            </div>

            <SnowCappedDigit
              char=":"
              variant="soft_snow"
              className="h-[clamp(64px,17dvh,188px)] w-[clamp(14px,2.8vw,42px)] mx-0.5 sm:mx-1"
            />

            <div className="flex flex-col items-center">
              <div className="flex items-center gap-[clamp(4px,0.6vw,10px)]">
                <SnowCappedDigit
                  char={seconds[0]}
                  variant="soft_snow"
                  className="h-[clamp(64px,17dvh,188px)] w-[clamp(46px,10vw,138px)]"
                />
                <SnowCappedDigit
                  char={seconds[1]}
                  variant="soft_snow"
                  className="h-[clamp(64px,17dvh,188px)] w-[clamp(46px,10vw,138px)]"
                />
              </div>
              <span className="mt-[clamp(6px,1.1dvh,13px)] font-mono-tech text-[clamp(10px,1.3dvh,14px)] uppercase tracking-[0.28em] text-cyan-100/80">
                {state.text.secondsLabel}
              </span>
            </div>
          </section>
        </main>
      )}

      {/* ================================================================= */}
      {/* MODE 2 & 3: SPOTLIGHT ANNOUNCEMENT OR QR (SPLIT OR TOP-DOCKED)    */}
      {/* ================================================================= */}
      {state.layoutMode === 'spotlight_qr' && (
        <main className="relative z-20 flex-1 min-h-0 mx-auto w-full max-w-7xl px-6 sm:px-12 py-2 flex flex-col items-center justify-center gap-4">
          {placement === 'top_docked_center' ? (
            <>
              <div className="inline-flex flex-wrap items-center justify-center gap-4 rounded-full border border-cyan-300/30 bg-[#03131e]/85 px-6 py-2 backdrop-blur-xl shadow-xl">
                <img
                  src="/logos/hacknorth.png"
                  alt="HackNorth"
                  className="h-6 w-auto object-contain"
                />
                <span className="h-5 w-px bg-white/15" />
                <span className="font-mono-tech text-2xl sm:text-3xl font-extrabold tracking-widest text-cyan-100">
                  {hours}:{minutes}:{seconds}
                </span>
                <span className="h-5 w-px bg-white/15" />
                <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-emerald-300">
                  <span className={`h-2 w-2 rounded-full ${dotClass}`} />
                  {effectiveStatus}
                </span>
              </div>
              {renderSpotlightContent(false)}
            </>
          ) : (
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-[clamp(18px,3vw,48px)] items-center">
              <div
                className={
                  placement === 'timer_left_content_right'
                    ? 'lg:col-span-7 lg:order-2'
                    : 'lg:col-span-7 lg:order-1'
                }
              >
                {renderSpotlightContent(true)}
              </div>
              <div
                className={
                  placement === 'timer_left_content_right'
                    ? 'lg:col-span-5 lg:order-1'
                    : 'lg:col-span-5 lg:order-2'
                }
              >
                {renderSplitTimerColumn()}
              </div>
            </div>
          )}
        </main>
      )}

      {/* ================================================================= */}
      {/* MODE 4: JURY SHOWCASE MODE (HACKNORTH CORNER LOGO + JURY, NO TIMER) */}
      {/* ================================================================= */}
      {state.layoutMode === 'jury_showcase' && (
        <main className="relative z-20 flex-1 min-h-0 mx-auto w-full max-w-7xl px-6 sm:px-10 py-1 flex flex-col items-center justify-center gap-[clamp(12px,2dvh,24px)]">
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <img
              src="/logos/hacknorth.png"
              alt="HackNorth"
              className="w-[clamp(125px,13.5vw,210px)] max-h-[5.5dvh] h-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
            />
            <div className="flex flex-wrap items-center justify-end gap-2.5 text-right">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-[#041224]/70 px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-cyan-200 backdrop-blur-md">
                <Award className="h-3 w-3 text-amber-300" />
                Jury
              </span>
              <h1 className="text-[clamp(1.05rem,1.75vw,1.6rem)] font-bold tracking-tight text-white/95 leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                {state.juryShowcase?.heading?.trim() || 'Judging Panel'}
              </h1>
              {state.juryShowcase?.message?.trim() && (
                <p className="text-[clamp(0.75rem,1vw,0.95rem)] text-slate-300/85 leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                  • {state.juryShowcase.message}
                </p>
              )}
            </div>
          </div>

          {(() => {
            const members = state.juryShowcase?.members ?? [];
            const count = members.length;
            const gridClass =
              count <= 1
                ? 'max-w-xs grid-cols-1'
                : count === 2
                  ? 'max-w-2xl grid-cols-2'
                  : count === 3
                    ? 'max-w-4xl grid-cols-1 sm:grid-cols-3'
                    : count === 4
                      ? 'max-w-5xl grid-cols-2 lg:grid-cols-4'
                      : count === 5
                        ? 'max-w-7xl grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                        : 'max-w-7xl grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';
            return (
              <section
                aria-label="Jury Members"
                className={`w-full grid ${gridClass} gap-[clamp(12px,1.8vw,26px)] items-start justify-items-center`}
              >
                {members.map((member) => (
                  <JuryCard
                    key={member.id}
                    member={member}
                    compact={count >= 6}
                  />
                ))}
              </section>
            );
          })()}
        </main>
      )}

      {/* ================================================================= */}
      {/* MODE 5: SPEECH MODE (HACKNORTH LOGO + SINGLE JURY/SPEAKER, NO TIMER) */}
      {/* ================================================================= */}
      {state.layoutMode === 'speech_mode' && (
        <main className="relative z-20 flex-1 min-h-0 mx-auto w-full max-w-6xl px-6 sm:px-12 py-1 flex flex-col items-center justify-center gap-[clamp(12px,2dvh,24px)]">
          <div className="flex flex-col items-center text-center">
            <img
              src="/logos/hacknorth.png"
              alt="HackNorth"
              className="w-[clamp(220px,30vw,420px)] max-h-[9.5dvh] h-auto object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.5)]"
            />
            <p className="mt-[clamp(2px,0.5dvh,6px)] font-editorial italic text-[clamp(1.25rem,2.4vw,2.4rem)] leading-none tracking-wide text-[#FB7185] drop-shadow-[0_2px_14px_rgba(251,113,133,0.35)]">
              {state.text.subtitle}
              <span className="inline-block ml-1 font-mono-tech not-italic font-bold text-[#FB7185] animate-cursor-blink">
                _
              </span>
            </p>
          </div>

          <SpeechSpotlightCard speech={state.speechSpotlight} />
        </main>
      )}

      {/* Bottom Event Metadata Footer */}
      <footer className="relative z-20 shrink-0 w-full px-6 sm:px-12 pb-[clamp(10px,1.8dvh,20px)] pt-1">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3 text-[clamp(11px,1.4dvh,14px)] text-slate-300/85 border-t border-white/10 pt-[clamp(6px,1dvh,12px)]">
          <span className="inline-flex items-center gap-2 font-medium text-slate-100/95">
            <Calendar className="h-4 w-4 text-emerald-400/90" />
            {state.text.tagline}
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-slate-100/95">
            <MapPin className="h-4 w-4 text-[#FB7185]" />
            {state.text.venue}
          </span>
        </div>
      </footer>
    </div>
  );
};
