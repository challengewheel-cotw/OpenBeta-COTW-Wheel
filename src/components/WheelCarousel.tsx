import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { CardArt, WheelItem } from './CardArt';
import { CustomImageRecord } from '../utils/imageStore';
import { WikiCacheEntry } from '../utils/wikiImages';
import { TYPE_ACCENTS } from '../data/gameData';
import { soundEngine } from '../utils/audio';

export interface WheelCarouselHandle {
  spinTo: (
    strip: WheelItem[],
    winnerIndex: number,
    options?: { durationMs?: number }
  ) => Promise<boolean>; // returns false if cancelled mid-spin
  setIdleStrip: (strip: WheelItem[]) => void;
  cancelSpin: () => void;
}

interface WheelCarouselProps {
  customImages: Record<string, CustomImageRecord>;
  wikiCache: Record<string, WikiCacheEntry>;
  classShortLabel: string;
  fairPlayHint: string;
  lockedLabel: string;
  onSpinStateChange?: (spinning: boolean) => void;
}

const CARD_W = 148;
const CARD_SPACING = 160;
const RADIUS = 320;
const MAX_ANGLE = 1.48;

export const WheelCarousel = forwardRef<WheelCarouselHandle, WheelCarouselProps>(
  (
    {
      customImages,
      wikiCache,
      classShortLabel,
      fairPlayHint,
      lockedLabel,
      onSpinStateChange,
    },
    ref
  ) => {
    const [items, setItems] = useState<WheelItem[]>([]);
    const [winnerIdx, setWinnerIdx] = useState<number | null>(null);

    const cardElsRef = useRef<(HTMLDivElement | null)[]>([]);
    const offsetRef = useRef<number>(0);
    const lastTickIndexRef = useRef<number>(0);
    const rafRef = useRef<number | null>(null);
    const spinResolveRef = useRef<((finished: boolean) => void) | null>(null);
    const itemsRef = useRef<WheelItem[]>([]);
    const pointerRef = useRef<HTMLDivElement | null>(null);
    const needleKickRef = useRef<number>(0);
    const reducedMotionRef = useRef<boolean>(false);

    useEffect(() => {
      reducedMotionRef.current =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }, []);

    itemsRef.current = items;

    const renderPositions = (offset: number, wrapMode: boolean) => {
      const list = itemsRef.current;
      const len = list.length;
      if (len === 0) return;
      const total = len * CARD_SPACING;

      for (let i = 0; i < len; i++) {
        const el = cardElsRef.current[i];
        if (!el) continue;
        let dx = i * CARD_SPACING - offset;
        if (wrapMode && len > 4) {
          if (dx > total / 2) dx -= total;
          if (dx < -total / 2) dx += total;
        }
        const t = dx / RADIUS;
        if (Math.abs(t) > MAX_ANGLE) {
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          continue;
        }
        const x = RADIUS * Math.sin(t);
        const z = RADIUS * (Math.cos(t) - 1);
        const scale = 0.88 + 0.14 * Math.max(0, Math.cos(t));
        const opacity = Math.max(0.22, Math.cos(t) ** 1.15);
        el.style.visibility = 'visible';
        el.style.pointerEvents = 'none';
        el.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${(
          t * 0.92
        ).toFixed(4)}rad) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(100 - Math.abs(t) * 50));
      }

      if (pointerRef.current) {
        needleKickRef.current *= 0.82;
        pointerRef.current.style.transform = `translateX(-50%) rotate(${needleKickRef.current.toFixed(
          2
        )}deg)`;
      }
    };

    const emitTickIfCrossed = (newOffset: number, oldOffset: number, speedPxPerSec: number) => {
      const idx = Math.round(newOffset / CARD_SPACING);
      if (idx !== lastTickIndexRef.current) {
        const dir = newOffset >= oldOffset ? 1 : -1;
        lastTickIndexRef.current = idx;
        needleKickRef.current = dir * Math.min(18, 6 + Math.abs(speedPxPerSec) / 220);
        const speedNorm = Math.min(1, Math.abs(speedPxPerSec) / 2600);
        soundEngine.playWheelTick(speedNorm, dir);
      }
    };

    const stopLoop = (notifyCancelled = false) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (notifyCancelled && spinResolveRef.current) {
        const r = spinResolveRef.current;
        spinResolveRef.current = null;
        onSpinStateChange?.(false);
        r(false);
      }
    };

    const wrapModeRef = useRef<boolean>(true);

    useImperativeHandle(ref, () => ({
      cancelSpin: () => {
        stopLoop(true);
      },
      setIdleStrip: (strip: WheelItem[]) => {
        stopLoop(true);
        wrapModeRef.current = true;
        setWinnerIdx(null);
        setItems(strip);
        itemsRef.current = strip;
        const startOffset =
          Math.min(Math.max(0, strip.length - 1), Math.floor(strip.length / 2)) * CARD_SPACING;
        offsetRef.current = startOffset;
        lastTickIndexRef.current = Math.round(startOffset / CARD_SPACING);
        requestAnimationFrame(() => renderPositions(offsetRef.current, true));
      },
      spinTo: (strip: WheelItem[], targetIdx: number, options?: { durationMs?: number }) => {
        stopLoop(true);
        return new Promise<boolean>((resolve) => {
          spinResolveRef.current = resolve;
          wrapModeRef.current = false;
          onSpinStateChange?.(true);
          setWinnerIdx(null);
          setItems(strip);
          itemsRef.current = strip;

          const startOffset = 2 * CARD_SPACING;
          const jitter = (Math.random() - 0.5) * CARD_SPACING * 0.24;
          const overshoot = CARD_SPACING * 0.22;
          const exactTarget = targetIdx * CARD_SPACING;
          const peakTarget = exactTarget + jitter + overshoot;
          const totalDuration = reducedMotionRef.current ? 450 : options?.durationMs ?? 3600;

          offsetRef.current = startOffset;
          lastTickIndexRef.current = Math.round(startOffset / CARD_SPACING);

          const startTime = performance.now();
          const phase1End = 0.84;
          let lastOffset = startOffset;

          const animate = (now: number) => {
            const elapsed = now - startTime;
            const p = Math.min(1, elapsed / totalDuration);

            let cur = startOffset;
            if (p <= phase1End) {
              const t = p / phase1End;
              const eased = 1 - Math.pow(1 - t, 3.8);
              cur = startOffset + (peakTarget - startOffset) * eased;
            } else {
              const t = (p - phase1End) / (1 - phase1End);
              const spring = 1 - Math.pow(1 - t, 2.4) * Math.cos(t * Math.PI * 1.15);
              cur = peakTarget + (exactTarget - peakTarget) * Math.min(1, spring);
            }

            const approxVel = (cur - lastOffset) * 60;
            emitTickIfCrossed(cur, lastOffset, approxVel);
            lastOffset = cur;
            offsetRef.current = cur;
            renderPositions(cur, false);

            if (p < 1) {
              rafRef.current = requestAnimationFrame(animate);
            } else {
              offsetRef.current = exactTarget;
              needleKickRef.current = 0;
              rafRef.current = null;
              renderPositions(exactTarget, false);
              setWinnerIdx(targetIdx);
              onSpinStateChange?.(false);
              const done = spinResolveRef.current;
              spinResolveRef.current = null;
              done?.(true);
            }
          };

          requestAnimationFrame(() => {
            renderPositions(startOffset, false);
            rafRef.current = requestAnimationFrame(animate);
          });
        });
      },
    }));

    useEffect(() => {
      renderPositions(offsetRef.current, wrapModeRef.current);
    }, [items]);

    useEffect(() => {
      return () => stopLoop(true);
    }, []);

    const renderCardMeta = (it: WheelItem) => {
      if (it.kind === 'reserve') {
        return {
          title: it.data.name,
          subtitle: `${classShortLabel} ${it.data.classes.replace('-', '–')}`,
          accent: '#d4a24c',
        };
      }
      if (it.kind === 'weapon') {
        return {
          title: it.data.name,
          subtitle: `${classShortLabel} ${it.data.classes.replace('-', '–')}`,
          accent: TYPE_ACCENTS[it.data.type],
        };
      }
      return {
        title: it.text,
        subtitle: '',
        accent: '#d4a24c',
      };
    };

    return (
      <div className="relative select-none">
        {/* Locked Fair-Play Carousel Stage (no dragging or manual rewinding) */}
        <div
          role="region"
          aria-label="Fair-Play Challenge Wheel"
          className="relative h-[226px] w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[#0f1410]/85"
          style={{ perspective: '760px' }}
        >
          {/* Side Vignettes */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[15%] bg-gradient-to-r from-[#0d120e] via-[#0d120e]/70 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[15%] bg-gradient-to-l from-[#0d120e] via-[#0d120e]/70 to-transparent" />

          {/* Brass Center Line & Hinged Flapper Pointer */}
          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-[2px] -translate-x-1/2 bg-[var(--brass)]/75 shadow-[0_0_16px_rgba(212,162,76,0.65)]" />
          <div
            ref={pointerRef}
            className="pointer-events-none absolute top-0 left-1/2 z-40 origin-top -translate-x-1/2"
            style={{ willChange: 'transform' }}
          >
            <svg width="24" height="20" viewBox="0 0 24 20" fill="none" aria-hidden="true">
              <path
                d="M12 19 L2 2 L22 2 Z"
                fill="var(--brass)"
                stroke="#0d120e"
                strokeWidth="1.5"
              />
            </svg>
          </div>
          <div className="pointer-events-none absolute bottom-0 left-1/2 z-40 -translate-x-1/2">
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden="true">
              <path d="M10 1 L19 13 L1 13 Z" fill="var(--brass)" opacity="0.9" />
            </svg>
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[190px] -translate-x-1/2 bg-gradient-to-b from-[var(--brass)]/12 via-transparent to-[var(--brass)]/10" />

          {/* 3D Card Track */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {items.map((it, i) => {
              const meta = renderCardMeta(it);
              const isWinner = winnerIdx === i;
              return (
                <div
                  key={`${i}-${it.kind}-${it.kind === 'challenge' ? it.text.slice(0, 12) : it.data.name}`}
                  ref={(el) => {
                    cardElsRef.current[i] = el;
                  }}
                  style={{
                    width: `${CARD_W}px`,
                    height: '176px',
                    position: 'absolute',
                    left: '50%',
                    marginLeft: `-${CARD_W / 2}px`,
                    willChange: 'transform, opacity',
                    borderColor: isWinner ? 'var(--brass-bright)' : 'rgba(255,255,255,0.12)',
                  }}
                  className={`flex flex-col overflow-hidden rounded-lg border bg-[#161c18] shadow-[0_10px_28px_-10px_rgba(0,0,0,0.8)] transition-[border-color] duration-200 ${
                    isWinner ? 'wheel-winner border-2' : ''
                  }`}
                >
                  <div className="h-[110px] w-full shrink-0 overflow-hidden">
                    <CardArt
                      item={it}
                      customImages={customImages}
                      wikiCache={wikiCache}
                      compact
                    />
                  </div>
                  <div
                    className="flex flex-1 flex-col justify-center px-2.5 py-1.5 text-center"
                    style={{ borderTop: `2px solid ${meta.accent}` }}
                  >
                    <p
                      className={`font-display leading-tight font-semibold tracking-wide text-[#f0ece2] ${
                        it.kind === 'challenge' ? 'line-clamp-3 text-[12px]' : 'line-clamp-2 text-[14px]'
                      }`}
                    >
                      {meta.title}
                    </p>
                    {meta.subtitle && (
                      <p className="font-mono-tab mt-0.5 text-[11px] text-[#a5b0a6]">
                        {meta.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fair-Play status line */}
        <div className="mt-2.5 flex items-center justify-center gap-2 text-xs text-[#a5b0a6]">
          <Lock className="h-3.5 w-3.5 text-[var(--brass)]" />
          <span>{winnerIdx !== null ? `${lockedLabel} · ${fairPlayHint}` : fairPlayHint}</span>
        </div>
      </div>
    );
  }
);

WheelCarousel.displayName = 'WheelCarousel';
