import React, { useEffect, useState } from 'react';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import mythicStagCutout from '../assets/images/mythic_stag_cutout.png';
import mythicBoarCutout from '../assets/images/mythic_boar_cutout.png';
import { ExtraTranslations } from '../data/extraI18n';
import { soundEngine } from '../utils/audio';

interface MythicStagOverlayProps {
  open: boolean;
  isPreview?: boolean;
  hardcoreMode?: boolean;
  x: ExtraTranslations;
  onClose: () => void;
  onRedeemNow?: () => void;
}

const SPARKS = Array.from({ length: 18 }, (_, i) => ({
  angle: `${i * 20 + (i % 3) * 4}deg`,
  dist: `${76 + (i % 4) * 34}px`,
  color: i % 3 === 0 ? '#ef4444' : i % 3 === 1 ? '#facc15' : '#fff2cf',
  size: i % 2 === 0 ? 5 : 4,
}));

const MOTES = [
  { left: '16%', bottom: '28%', delay: '0.2s', size: 4 },
  { left: '28%', bottom: '36%', delay: '0.7s', size: 5 },
  { left: '41%', bottom: '24%', delay: '0.4s', size: 3 },
  { left: '53%', bottom: '42%', delay: '1.1s', size: 6 },
  { left: '64%', bottom: '30%', delay: '0.3s', size: 4 },
  { left: '76%', bottom: '38%', delay: '0.9s', size: 5 },
];

export const MythicStagOverlay: React.FC<MythicStagOverlayProps> = ({
  open,
  isPreview = false,
  hardcoreMode = false,
  x,
  onClose,
  onRedeemNow,
}) => {
  const [runId, setRunId] = useState(0);
  const [impact, setImpact] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (!open) {
      setImpact(false);
      setShowBanner(false);
      return;
    }

    setImpact(false);
    setShowBanner(false);
    soundEngine.ensureContext();
    soundEngine.playFlagshipCall(hardcoreMode ? 'wild_boar' : 'red_deer');

    // Mid-air magnum shot fired right as the stag reaches apex inside the crosshair
    const shotTimer = window.setTimeout(() => {
      setImpact(true);
      soundEngine.playMythicShotSound();
    }, 1420);

    const bannerTimer = window.setTimeout(() => {
      setShowBanner(true);
    }, 2350);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(shotTimer);
      window.clearTimeout(bannerTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, runId, hardcoreMode, onClose]);

  if (!open) return null;

  const activeTitle = hardcoreMode ? x.mythicBoarTitle : x.mythicTitle;
  const activeWinCopy = hardcoreMode ? x.mythicBoarRollWin : x.mythicRollWin;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeTitle}
      className={`mythic-backdrop fixed inset-0 z-[120] flex items-center justify-center overflow-hidden backdrop-blur-sm ${
        hardcoreMode
          ? 'bg-[radial-gradient(ellipse_at_50%_36%,rgba(128,22,28,0.68),rgba(26,8,10,0.94)_58%,rgba(10,3,4,0.99)_100%)]'
          : 'bg-[radial-gradient(ellipse_at_50%_36%,rgba(54,84,68,0.62),rgba(16,24,20,0.92)_58%,rgba(7,11,9,0.98)_100%)]'
      }`}
    >
      <div
        key={runId}
        className={`relative flex h-full w-full items-center justify-center overflow-hidden ${impact ? 'mythic-shake' : ''}`}
      >
        {/* Warm twilight moon glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[10%] left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(248,224,166,0.34)_0%,rgba(212,162,76,0.12)_48%,transparent_72%)] blur-2xl"
        />

        {/* Far mountain ridges */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[44vh] w-full opacity-60"
        >
          <path
            d="M0 230 L160 150 L290 198 L450 112 L620 185 L790 95 L980 170 L1140 120 L1290 180 L1440 135 L1440 320 L0 320 Z"
            fill="#16221b"
          />
          <path
            d="M0 268 Q240 222 480 250 T960 245 T1440 264 L1440 320 L0 320 Z"
            fill="#0d1510"
          />
        </svg>

        {/* Pine silhouettes */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[28vh] w-full opacity-85"
        >
          <g fill="#080e0a">
            <path d="M40 240 L58 145 L48 145 L66 92 L56 92 L74 44 L92 92 L82 92 L100 145 L90 145 L108 240 Z" />
            <path d="M118 240 L134 170 L126 170 L142 126 L134 126 L149 88 L164 126 L156 126 L172 170 L164 170 L180 240 Z" />
            <path d="M1215 240 L1232 162 L1222 162 L1238 112 L1228 112 L1246 60 L1264 112 L1254 112 L1270 162 L1260 162 L1277 240 Z" />
            <path d="M1308 240 L1324 166 L1316 166 L1332 118 L1324 118 L1340 68 L1356 118 L1348 118 L1364 166 L1356 166 L1372 240 Z" />
          </g>
        </svg>

        {/* Drifting twilight forest mist */}
        <div
          aria-hidden="true"
          className="mythic-mist pointer-events-none absolute right-[-12%] bottom-[12%] left-[-12%] h-40 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,224,200,0.26),transparent_68%)] blur-2xl"
        />

        {/* Ambient floating golden motes */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {MOTES.map((m, idx) => (
            <span
              key={idx}
              className="mythic-mote absolute rounded-full bg-[#f4cf7a]"
              style={{
                left: m.left,
                bottom: m.bottom,
                width: m.size,
                height: m.size,
                animationDelay: m.delay,
                boxShadow: '0 0 12px 3px rgba(244,207,122,0.75)',
              }}
            />
          ))}
        </div>

        {/* Ground shadow beneath the leaping stag */}
        <div
          aria-hidden="true"
          className="mythic-stag-shadow pointer-events-none absolute bottom-[18%] left-1/2 h-8 w-[340px] rounded-full bg-black/75 blur-xl"
        />

        {/* Leaping Stag (Normal) OR charging Wild Boar (Hardcore, flipped horizontally to charge left-to-right) */}
        <div
          aria-hidden="true"
          className="mythic-stag-shot pointer-events-none absolute top-1/2 left-1/2 w-[min(470px,78vw)]"
        >
          <img
            src={hardcoreMode ? mythicBoarCutout : mythicStagCutout}
            alt=""
            className={`block h-auto w-full select-none object-contain ${
              hardcoreMode
                ? '-scale-x-100 drop-shadow-[0_18px_36px_rgba(212,38,48,0.52)]'
                : 'drop-shadow-[0_18px_32px_rgba(0,0,0,0.68)]'
            }`}
          />
        </div>

        {/* Scope crosshair tracking & locking onto vital zone */}
        <div
          aria-hidden="true"
          className="mythic-reticle pointer-events-none absolute top-1/2 left-1/2 h-28 w-28"
        >
          <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible drop-shadow-[0_0_12px_rgba(239,68,68,0.8)]">
            <circle cx="60" cy="60" r="44" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="18 10" />
            <circle cx="60" cy="60" r="24" fill="none" stroke="#facc15" strokeWidth="1.6" opacity="0.85" />
            <line x1="60" y1="4" x2="60" y2="38" stroke="#fef08a" strokeWidth="2.2" />
            <line x1="60" y1="82" x2="60" y2="116" stroke="#fef08a" strokeWidth="2.2" />
            <line x1="4" y1="60" x2="38" y2="60" stroke="#fef08a" strokeWidth="2.2" />
            <line x1="82" y1="60" x2="116" y2="60" stroke="#fef08a" strokeWidth="2.2" />
            <circle cx="60" cy="60" r="4" fill="#ef4444" />
          </svg>
        </div>

        {/* Shot FX: muzzle flash, supersonic bullet tracer, shockwave, sparks */}
        {impact && (
          <>
            {/* Muzzle flash from bottom-left hunter vantage */}
            <div
              aria-hidden="true"
              className="mythic-muzzle pointer-events-none absolute bottom-[-30px] left-[-20px] h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,248,200,0.95)_0%,rgba(249,115,22,0.7)_38%,transparent_72%)] blur-md"
            />

            {/* Supersonic tracer streak straight into the stag */}
            <div
              aria-hidden="true"
              className="mythic-tracer pointer-events-none absolute bottom-[4%] left-[2%] h-[3px] w-[58vw] origin-left rounded-full bg-[linear-gradient(90deg,transparent,rgba(253,224,71,0.95),#ffffff)] shadow-[0_0_16px_4px_rgba(250,204,21,0.85)]"
            />

            {/* Impact core flash + expanding shockwave ring + crimson-gold spark burst */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[41%] left-[53%]"
            >
              <div className="mythic-impact-flash absolute h-28 w-28 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#facc15_32%,rgba(220,38,38,0.85)_64%,transparent_78%)]" />
              <div className="mythic-shockwave absolute h-24 w-24 rounded-full border-amber-200/95" />
              {SPARKS.map((sp, i) => (
                <span
                  key={i}
                  className="mythic-spark absolute -top-0.5 -left-0.5 rounded-full"
                  style={
                    {
                      width: sp.size,
                      height: sp.size,
                      backgroundColor: sp.color,
                      boxShadow: `0 0 10px ${sp.color}`,
                      '--ang': sp.angle,
                      '--dist': sp.dist,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          </>
        )}

        {/* Reward reveal card */}
        {showBanner && (
          <div className="mythic-banner relative z-10 mx-4 w-full max-w-md rounded-2xl border border-[#e5b864]/55 bg-[#101612]/94 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.88)] backdrop-blur-md">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#e5b864]/60 bg-[#d4a24c]/18 text-[#f2cb72]">
              <Sparkles className="h-6 w-6" />
            </div>
            <p className="mt-3 text-xs font-semibold tracking-[0.2em] text-[#e5b864] uppercase">
              {isPreview ? x.mythicPreviewBtn : '0,500 % → 50,000 %'}
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#f7f2e8] sm:text-4xl">
              {activeTitle}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#d7d2c6]">
              {activeWinCopy}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {!isPreview && onRedeemNow && (
                <button
                  type="button"
                  onClick={onRedeemNow}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#d4a24c] px-5 py-2.5 text-sm font-bold text-[#101410] transition-colors hover:bg-[#e5b864]"
                >
                  <Sparkles className="h-4 w-4" />
                  {x.invOpenBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => setRunId((r) => r + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5b864]/40 bg-[#d4a24c]/12 px-4 py-2.5 text-sm font-semibold text-[#f5d58b] transition-colors hover:bg-[#d4a24c]/22"
              >
                <RotateCcw className="h-4 w-4" />
                {x.mythicPreviewBtn}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-[#f3efe6] transition-colors hover:bg-white/15"
              >
                <X className="h-4 w-4" />
                {x.closeBtn}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Corner close trigger */}
      <button
        type="button"
        onClick={onClose}
        aria-label={x.closeBtn}
        className="absolute top-5 right-5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-[#ece7dc] transition-colors hover:bg-black/75"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
};
