import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Backpack,
  Check,
  Copy,
  Crosshair,
  RefreshCw,
  Sparkles,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import {
  Reserve,
  TYPE_ACCENTS,
  Weapon,
  formatClassList,
  getReserveClasses,
  weaponCoversClass,
} from '../data/gameData';
import { Translations } from '../data/i18n';
import { ExtraTranslations } from '../data/extraI18n';
import { AppStrings } from '../data/hardcoreChallenges';
import { CustomImageRecord } from '../utils/imageStore';
import { WikiCacheEntry } from '../utils/wikiImages';
import { soundEngine } from '../utils/audio';
import { CardArt } from './CardArt';
import { SpeedrunTimer } from './SpeedrunTimer';

export interface ReplacementRecord {
  from: string;
  to: string;
  reasonClass: number;
}

interface LoadoutPanelProps {
  t: Translations;
  x: ExtraTranslations;
  reserve: Reserve | null;
  weapons: Weapon[];
  weaponCountTarget: number;
  replacements: Record<number, ReplacementRecord>;
  skippedClasses: number[];
  sidearm: Weapon | null;
  challenge: string | null;
  handicap: string;
  customImages: Record<string, CustomImageRecord>;
  wikiCache: Record<string, WikiCacheEntry>;
  playShotLabel: string;
  onReset: () => void;
  mythicTokens: number;
  mythicChanceText: string;
  mythicCompleted: number;
  challengeClaimed: boolean;
  mythicFeedback: string;
  onCompleteChallenge: () => void;
  onOpenInventory: () => void;
  onPreviewStag: () => void;
  a: AppStrings;
  hardcoreMode: boolean;
  onSaveSpeedrun: (elapsedMs: number) => { isPb: boolean };
}

export const LoadoutPanel: React.FC<LoadoutPanelProps> = ({
  t,
  x,
  reserve,
  weapons,
  weaponCountTarget,
  replacements,
  skippedClasses,
  sidearm,
  challenge,
  handicap,
  customImages,
  wikiCache,
  playShotLabel,
  onReset,
  mythicTokens,
  mythicChanceText,
  mythicCompleted,
  challengeClaimed,
  mythicFeedback,
  onCompleteChallenge,
  onOpenInventory,
  onPreviewStag,
  a,
  hardcoreMode,
  onSaveSpeedrun,
}) => {
  const [hoveredWeapon, setHoveredWeapon] = useState<Weapon | null>(null);
  const [copied, setCopied] = useState(false);

  const reserveClasses = reserve ? getReserveClasses(reserve) : [];
  const coveredSet = new Set<number>();
  weapons.forEach((w) => {
    reserveClasses.forEach((c) => {
      if (weaponCoversClass(w, c)) coveredSet.add(c);
    });
  });

  const hasAnything = Boolean(reserve || weapons.length || sidearm || challenge);

  const handleCopy = async () => {
    const lines: string[] = ['theHunter: Call of the Wild — Challenge'];
    if (reserve) {
      lines.push(
        `• ${t.stepReserve}: ${reserve.name} (${t.classShort} ${formatClassList(reserveClasses)})`
      );
    }
    if (weapons.length) {
      lines.push(`• ${t.stepWeapons}:`);
      weapons.forEach((w, idx) => {
        const rep = replacements[idx];
        lines.push(
          `  ${idx + 1}. ${w.name} (${t.classShort} ${w.classes.replace('-', '–')})${
            rep ? ` [${t.replacedFrom(rep.from)}]` : ''
          }`
        );
      });
    }
    if (sidearm) {
      lines.push(`• ${t.sidearmHeading}: ${sidearm.name}`);
    }
    if (challenge) {
      lines.push(`• ${t.challengeHeading}: ${t.challengePrefix} ${challenge}.`);
    }
    if (handicap) {
      lines.push(`• ${t.handicapPrefix}: ${handicap}`);
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const mythicPanel = (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--brass)]/35 bg-[var(--surface)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--brass)]" />
          <span className="font-display text-lg font-semibold text-[var(--ink)]">
            {x.mythicTitle}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums">
          <span className="text-[var(--ink-muted)]">
            {x.mythicTokensLabel}:{' '}
            <strong className="font-mono-tab text-[var(--brass)]">{mythicTokens}</strong>
          </span>
          <span className="text-[var(--ink-muted)]">
            {x.mythicChanceLabel}:{' '}
            <strong className="font-mono-tab text-[var(--ink)]">{mythicChanceText}</strong>
          </span>
          <span className="text-[var(--ink-muted)]">
            {x.mythicCompletedLabel}:{' '}
            <strong className="font-mono-tab text-[var(--ink)]">{mythicCompleted}</strong>
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {mythicTokens > 0 && (
          <button
            type="button"
            onClick={onOpenInventory}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brass)] px-3 py-1.5 text-xs font-bold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)] whitespace-nowrap"
          >
            <Backpack className="h-3.5 w-3.5" />
            {x.invOpenBtn} ({mythicTokens})
          </button>
        )}
        <button
          type="button"
          onClick={onPreviewStag}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] whitespace-nowrap"
        >
          {x.mythicPreviewBtn}
        </button>
      </div>
    </div>
  );

  if (!hasAnything) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--surface)]/60 p-8 text-center">
          <Crosshair className="mx-auto h-7 w-7 text-[var(--brass)]/70" />
          <p className="mt-2.5 text-sm text-[var(--ink-muted)]">{t.emptyLoadout}</p>
        </div>
        {mythicPanel}
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
          {t.loadoutHeading}
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--ok)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? t.copied : t.copyLoadout}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.newRound}
          </button>
        </div>
      </div>

      {/* Reserve + Class Coverage Matrix */}
      {reserve && (
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 md:grid-cols-[240px_1fr] md:items-stretch">
          <div className="h-36 overflow-hidden rounded-lg md:h-full md:min-h-[148px]">
            <CardArt
              item={{ kind: 'reserve', data: reserve }}
              customImages={customImages}
              wikiCache={wikiCache}
            />
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  {t.stepReserve} · {t.biomeNames[reserve.biome]}
                </p>
                <h3 className="font-display text-3xl font-semibold leading-tight text-[var(--ink)]">
                  {reserve.name}
                </h3>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  {t.flagshipLabel}:{' '}
                  <span className="font-medium text-[var(--ink)]">
                    {t.animalNames[reserve.callId]}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.ensureContext();
                  soundEngine.playFlagshipCall(reserve.callId);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--brass)]/45 bg-[var(--brass)]/12 px-3 py-2 text-xs font-semibold text-[var(--brass)] transition-colors hover:bg-[var(--brass)]/20 whitespace-nowrap"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {t.playCall}
              </button>
            </div>

            {/* Class Matrix 1..9 */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>{t.classesHeading}</span>
                <span className="font-mono-tab">
                  {reserveClasses.filter((c) => coveredSet.has(c)).length}/{reserveClasses.length}{' '}
                  {t.classCovered}
                </span>
              </div>
              <div className="grid grid-cols-9 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((cls) => {
                  const inReserve = reserveClasses.includes(cls);
                  const covered = inReserve && coveredSet.has(cls);
                  const unavailable = inReserve && skippedClasses.includes(cls);
                  const hoveredHit = hoveredWeapon ? weaponCoversClass(hoveredWeapon, cls) : false;

                  if (!inReserve) {
                    return (
                      <div
                        key={cls}
                        title={t.classNotOnMap}
                        className="flex flex-col items-center justify-center rounded-md border border-dashed border-[var(--line)]/40 py-1.5 opacity-25"
                      >
                        <span className="font-mono-tab text-xs line-through">{cls}</span>
                        <span className="mt-1 text-[9px] leading-none">—</span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={cls}
                      title={
                        covered
                          ? t.classCovered
                          : unavailable
                            ? t.classUnavailable
                            : t.classMissing
                      }
                      className={`flex flex-col items-center justify-center rounded-md border py-1.5 transition-all duration-150 ${
                        hoveredHit ? 'ring-2 ring-[var(--brass)] scale-[1.04]' : ''
                      } ${
                        covered
                          ? 'border-[var(--ok)]/50 bg-[var(--ok-bg)] text-[var(--ok)]'
                          : unavailable
                            ? 'border-[var(--line)] bg-[var(--surface-alt)] text-[var(--ink-muted)]'
                            : 'border-[var(--miss)]/50 bg-[var(--miss-bg)] text-[var(--miss)]'
                      }`}
                    >
                      <span className="font-mono-tab text-sm font-semibold leading-none">{cls}</span>
                      <span className="mt-1 leading-none">
                        {covered ? (
                          <Check className="h-3 w-3" />
                        ) : unavailable ? (
                          <span className="text-[10px]">—</span>
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
              {skippedClasses.length > 0 && (
                <p className="mt-2 text-xs text-[var(--ink-muted)]">
                  {t.unownedClassNote(skippedClasses.join(', '))}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Weapon Rack */}
      {weapons.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
              {t.stepWeapons}
            </h3>
            <span className="font-mono-tab text-xs text-[var(--ink-muted)]">
              {weapons.length} / {weaponCountTarget}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {weapons.map((w, idx) => {
              const rep = replacements[idx];
              const accent = TYPE_ACCENTS[w.type];
              return (
                <div
                  key={`${idx}-${w.name}`}
                  onMouseEnter={() => setHoveredWeapon(w)}
                  onMouseLeave={() => setHoveredWeapon(null)}
                  className={`flex flex-col overflow-hidden rounded-xl border bg-[var(--surface)] transition-colors ${
                    rep ? 'border-[var(--brass)]/65' : 'border-[var(--line)]'
                  } hover:bg-[var(--surface-hover)]`}
                >
                  <div className="h-28 w-full overflow-hidden">
                    <CardArt
                      item={{ kind: 'weapon', data: w }}
                      customImages={customImages}
                      wikiCache={wikiCache}
                      compact
                    />
                  </div>
                  <div
                    className="flex flex-1 flex-col p-3"
                    style={{ borderTop: `2px solid ${accent}` }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-lg font-semibold leading-tight text-[var(--ink)]">
                        {w.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.ensureContext();
                          soundEngine.playWeaponSound(w);
                        }}
                        title={playShotLabel}
                        aria-label={`${playShotLabel} ${w.name}`}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--canvas)] text-[var(--brass)] transition-colors hover:bg-[var(--brass)] hover:text-[var(--brass-ink)]"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="font-mono-tab mt-0.5 text-xs text-[var(--ink-muted)]">
                      {t.typeNames[w.type]} · {t.classShort} {w.classes.replace('-', '–')}
                    </p>
                    {rep && (
                      <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--brass)]">
                        <ArrowRightLeft className="h-3 w-3 shrink-0" />
                        <span className="truncate">{t.replacedFrom(rep.from)}</span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sidearm + Challenge Mission Row */}
      {(sidearm || challenge) && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {sidearm && (
            <div className="flex flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
              <div className="h-32 w-full overflow-hidden">
                <CardArt
                  item={{ kind: 'weapon', data: sidearm }}
                  customImages={customImages}
                  wikiCache={wikiCache}
                  compact
                />
              </div>
              <div
                className="p-3.5"
                style={{ borderTop: `2px solid ${TYPE_ACCENTS[sidearm.type]}` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">{t.sidearmHeading}</p>
                    <p className="font-display mt-0.5 text-xl font-semibold text-[var(--ink)]">
                      {sidearm.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.ensureContext();
                      soundEngine.playWeaponSound(sidearm);
                    }}
                    title={playShotLabel}
                    aria-label={`${playShotLabel} ${sidearm.name}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--canvas)] text-[var(--brass)] transition-colors hover:bg-[var(--brass)] hover:text-[var(--brass-ink)]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="font-mono-tab text-xs text-[var(--ink-muted)]">
                  {t.typeNames[sidearm.type]} · {t.classShort} {sidearm.classes.replace('-', '–')}
                </p>
              </div>
            </div>
          )}

          {challenge && (
            <div
              className={`flex flex-col justify-center rounded-xl border border-[var(--brass)]/40 bg-[var(--surface)] p-5 ${
                sidearm ? 'lg:col-span-2' : 'lg:col-span-3'
              }`}
            >
              <p className="text-xs font-medium text-[var(--brass)]">{t.challengeHeading}</p>
              <p className="font-display mt-1.5 text-2xl font-semibold leading-snug text-[var(--ink)] sm:text-3xl">
                {t.challengePrefix} {challenge}.
              </p>
              {handicap && (
                <p className="mt-3 border-t border-[var(--line)] pt-3 text-sm text-[var(--ink-muted)]">
                  <span className="font-semibold text-[var(--miss)]">{t.handicapPrefix}:</span>{' '}
                  {handicap}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-3.5">
                <button
                  type="button"
                  disabled={challengeClaimed}
                  onClick={onCompleteChallenge}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
                    challengeClaimed
                      ? 'border border-[var(--ok)]/40 bg-[var(--ok-bg)] text-[var(--ok)] cursor-default'
                      : 'bg-[var(--brass)] text-[var(--brass-ink)] hover:bg-[var(--brass-bright)]'
                  }`}
                >
                  {challengeClaimed ? (
                    <>
                      <Check className="h-4 w-4" />
                      {x.challengeCompletedMsg}
                    </>
                  ) : (
                    <>
                      <Trophy className="h-4 w-4" />
                      {x.completeChallengeBtn}
                    </>
                  )}
                </button>
                {mythicFeedback && (
                  <p className="text-xs font-medium text-[var(--brass)]">{mythicFeedback}</p>
                )}
              </div>
              {hardcoreMode && (
                <p className="mt-2.5 text-xs font-semibold text-[#ff7c82]">
                  {a.hardcoreActiveBadge} — {a.hardcoreRuleHint}
                </p>
              )}
              <SpeedrunTimer a={a} onSaveTime={onSaveSpeedrun} />
            </div>
          )}
        </div>
      )}

      {mythicPanel}
    </section>
  );
};
