import React, { useMemo, useState } from 'react';
import {
  Check,
  Flame,
  Lock,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  Lang,
  Reserve,
  TYPE_ACCENTS,
  WEAPONS,
  Weapon,
  WeaponType,
  getReserveClasses,
  weaponCoversClass,
} from '../data/gameData';
import { Translations } from '../data/i18n';
import { ExtraTranslations } from '../data/extraI18n';
import { CustomImageRecord } from '../utils/imageStore';
import { WikiCacheEntry } from '../utils/wikiImages';
import { soundEngine } from '../utils/audio';
import { CardArt } from './CardArt';

interface InventoryPanelProps {
  t: Translations;
  x: ExtraTranslations;
  lang: Lang;
  hardcoreMode: boolean;
  mythicTokens: number;
  chancePct: number;
  chanceText: string;
  maxChancePct: number;
  normalStepText: string;
  hardcoreStepText: string;
  totalCompleted: number;
  totalTokensWon: number;
  tokenActivated: boolean;
  testTokenBanner: boolean;
  reserve: Reserve | null;
  equippedWeapons: Weapon[];
  sidearm: Weapon | null;
  customImages: Record<string, CustomImageRecord>;
  wikiCache: Record<string, WikiCacheEntry>;
  onActivateToken: () => void;
  onDeactivateToken: () => void;
  onRedeemWeapon: (
    weapon: Weapon,
    target: { kind: 'slot'; index: number } | { kind: 'sidearm' }
  ) => void;
  onDismissTestBanner: () => void;
  onGoToWheel: () => void;
}

const TYPE_FILTERS: Array<'ALL' | WeaponType> = ['ALL', 'G', 'S', 'H', 'B', 'A'];

export const InventoryPanel: React.FC<InventoryPanelProps> = ({
  t,
  x,
  lang,
  hardcoreMode,
  mythicTokens,
  chancePct,
  chanceText,
  maxChancePct,
  normalStepText,
  hardcoreStepText,
  totalCompleted,
  totalTokensWon,
  tokenActivated,
  testTokenBanner,
  reserve,
  equippedWeapons,
  sidearm,
  customImages,
  wikiCache,
  onActivateToken,
  onDeactivateToken,
  onRedeemWeapon,
  onDismissTestBanner,
  onGoToWheel,
}) => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | WeaponType>('ALL');
  const [targetKey, setTargetKey] = useState<string>(
    equippedWeapons.length > 0 ? 'slot-0' : 'sidearm'
  );

  // Strictly gate the weapon list: ONLY mounted/computed when user owns a token AND activated it here
  const isSelectorUnlocked = mythicTokens > 0 && tokenActivated;

  const reserveClasses = useMemo(
    () => (reserve ? getReserveClasses(reserve) : []),
    [reserve]
  );

  const filteredWeapons = useMemo(() => {
    if (!isSelectorUnlocked) return [];
    const q = query.trim().toLowerCase();
    return WEAPONS.filter((w) => {
      if (typeFilter !== 'ALL' && w.type !== typeFilter) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.classes.toLowerCase().includes(q) ||
        t.typeNames[w.type].toLowerCase().includes(q)
      );
    });
  }, [isSelectorUnlocked, query, typeFilter, t]);

  const progressPct = Math.min(100, Math.max(0, (chancePct / maxChancePct) * 100));
  const maxChanceText = useMemo(() => {
    const raw = maxChancePct.toFixed(3);
    return lang === 'en' ? `${raw}%` : `${raw.replace('.', ',')} %`;
  }, [maxChancePct, lang]);

  const handleEquip = (weapon: Weapon) => {
    if (!isSelectorUnlocked) return;
    soundEngine.ensureContext();
    soundEngine.playSwapBoltSound();
    setTimeout(() => soundEngine.playWeaponSound(weapon), 260);
    if (targetKey.startsWith('slot-')) {
      const idx = Number(targetKey.replace('slot-', ''));
      if (Number.isInteger(idx) && idx >= 0 && idx < equippedWeapons.length) {
        onRedeemWeapon(weapon, { kind: 'slot', index: idx });
        return;
      }
    }
    onRedeemWeapon(weapon, { kind: 'sidearm' });
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {x.invTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{x.invDesc}</p>
        </div>
        <button
          type="button"
          onClick={onGoToWheel}
          className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
        >
          {t.navWheel}
        </button>
      </div>

      {/* One-time local test token banner */}
      {testTokenBanner && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--brass)]/45 bg-[var(--brass)]/10 px-4 py-3 text-xs text-[var(--ink)]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[var(--brass)]" />
            <span>{x.invTestTokenNotice}</span>
          </div>
          <button
            type="button"
            onClick={onDismissTestBanner}
            aria-label={x.closeBtn}
            className="shrink-0 rounded p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Hairline KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--ink-muted)] uppercase">
            {x.mythicTokensLabel}
          </p>
          <p className="font-mono-tab mt-1.5 text-3xl font-bold tracking-tight text-[var(--brass)]">
            {mythicTokens}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
            {x.invWonLabel}: {totalTokensWon}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--ink-muted)] uppercase">
            {x.mythicChanceLabel}
          </p>
          <p className="font-mono-tab mt-1.5 text-3xl font-bold tracking-tight text-[var(--ink)]">
            {chanceText}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
            {x.invCapLabel}: {maxChanceText}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--ink-muted)] uppercase">
            {x.invNormalStepLabel}
          </p>
          <p className="font-mono-tab mt-1.5 text-2xl font-bold tracking-tight text-[var(--brass)] sm:text-3xl">
            +{normalStepText}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
            {x.mythicCompletedLabel}: {totalCompleted}
          </p>
        </div>

        <div
          className={`rounded-xl border p-4 ${
            hardcoreMode
              ? 'border-[#d42630]/55 bg-[#20090c]'
              : 'border-[var(--line)] bg-[var(--surface)]'
          }`}
        >
          <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.06em] text-[#ef5c64] uppercase">
            <Flame className="h-3.5 w-3.5" />
            {x.invHardcoreStepLabel}
          </p>
          <p className="font-mono-tab mt-1.5 text-2xl font-bold tracking-tight text-[#ff8d93] sm:text-3xl">
            +{hardcoreStepText}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
            {x.invNextRollLabel}: {hardcoreMode ? `+${hardcoreStepText}` : `+${normalStepText}`}
          </p>
        </div>
      </div>

      {/* Drop-Chance Progress Bar to 50% */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
          <span className="font-medium text-[var(--ink)]">{x.mythicChanceLabel}</span>
          <span className="font-mono-tab text-[var(--ink-muted)]">
            <strong className="text-[var(--brass)]">{chanceText}</strong> / {maxChanceText}
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-sm bg-[var(--surface-alt)]">
          <div
            className={`h-full transition-all duration-300 ${
              hardcoreMode ? 'bg-[#d42630]' : 'bg-[var(--brass)]'
            }`}
            style={{ width: `${Math.max(1.2, progressPct)}%` }}
          />
        </div>
      </div>

      {/* Token Gate Area */}
      {mythicTokens <= 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--surface)]/60 p-8 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)]">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="font-display mt-3 text-2xl font-semibold text-[var(--ink)]">
            {x.invEmptyTitle}
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)]">
            {x.invEmptyDesc}
          </p>
        </div>
      ) : !tokenActivated ? (
        <div className="flex flex-col gap-4 rounded-xl border border-[var(--brass)]/45 bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/50 bg-[var(--brass)]/14 text-[var(--brass)]">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
                {x.invTokenCardTitle}{' '}
                <span className="font-mono-tab text-[var(--brass)]">×{mythicTokens}</span>
              </h2>
              <p className="mt-1 max-w-xl text-sm text-[var(--ink-muted)]">
                {x.invTokenCardDesc}
              </p>
              <p className="mt-1.5 text-xs font-medium text-[var(--brass)]">
                {x.invRoundOnlyNote}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTargetKey(equippedWeapons.length > 0 ? 'slot-0' : 'sidearm');
              onActivateToken();
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brass)] px-5 py-3 text-sm font-bold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)] whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            {x.invActivateBtn}
          </button>
        </div>
      ) : (
        /* STRICTLY GATED: 125-weapon catalog is mounted ONLY when mythicTokens > 0 && tokenActivated */
        <div className="overflow-hidden rounded-2xl border border-[var(--brass)]/50 bg-[var(--canvas)]">
          {/* Active bar */}
          <div className="flex flex-col gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brass)]">
                <Sparkles className="h-3.5 w-3.5" />
                {x.invActivatedBanner}
              </p>
              <h2 className="font-display mt-0.5 text-2xl font-bold text-[var(--ink)]">
                {x.pickWeaponTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{x.invRoundOnlyNote}</p>
            </div>
            <button
              type="button"
              onClick={onDeactivateToken}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              {x.invDeactivateBtn}
            </button>
          </div>

          {/* Slot target + Filter + Search */}
          <div className="space-y-3 border-b border-[var(--line)] bg-[var(--surface)]/70 px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                {x.replaceSlotLabel}:
              </span>
              {equippedWeapons.map((w, idx) => (
                <button
                  key={`${idx}-${w.name}`}
                  type="button"
                  onClick={() => setTargetKey(`slot-${idx}`)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    targetKey === `slot-${idx}`
                      ? 'border-[var(--brass)] bg-[var(--brass)] text-[var(--brass-ink)]'
                      : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  #{idx + 1} {w.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTargetKey('sidearm')}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  targetKey === 'sidearm'
                    ? 'border-[var(--brass)] bg-[var(--brass)] text-[var(--brass-ink)]'
                    : 'border-[var(--line)] bg-[var(--canvas)] text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {x.bonusSlotLabel}
                {sidearm ? ` (${sidearm.name})` : ''}
              </button>
              {equippedWeapons.length === 0 && (
                <span className="text-[11px] text-[var(--ink-muted)]">{x.invNoRoundSlotNote}</span>
              )}
            </div>

            <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--surface-alt)] p-1">
                {TYPE_FILTERS.map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTypeFilter(tf)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      typeFilter === tf
                        ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {tf === 'ALL' ? t.filterAll : t.typeNames[tf]}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-tab shrink-0 text-xs text-[var(--ink-muted)]">
                  {x.invWeaponCountLabel(filteredWeapons.length, WEAPONS.length)}
                </span>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={x.pickWeaponSearch}
                    className="w-full rounded-lg border border-[var(--line)] bg-[var(--canvas)] py-1.5 pr-8 pl-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={x.closeBtn}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--ink-muted)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 125-Weapon Image Grid */}
          <div className="p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredWeapons.map((w) => {
                const accent = TYPE_ACCENTS[w.type];
                const matchCount = reserveClasses.filter((c) => weaponCoversClass(w, c)).length;
                return (
                  <div
                    key={w.name}
                    className="flex flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] transition-colors hover:border-[var(--brass)]/65"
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
                          title={x.playWeaponShot}
                          aria-label={`${x.playWeaponShot} ${w.name}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--canvas)] text-[var(--brass)] transition-colors hover:bg-[var(--brass)] hover:text-[var(--brass-ink)]"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="font-mono-tab mt-0.5 text-xs text-[var(--ink-muted)]">
                        {t.typeNames[w.type]} · {t.classShort} {w.classes.replace('-', '–')}
                        {reserve ? ` · ${matchCount}/${reserveClasses.length}` : ''}
                      </p>
                      {w.isVariant && (
                        <p className="mt-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                          {x.variantBadge}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => handleEquip(w)}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--brass)] px-3 py-1.5 text-xs font-bold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {x.redeemTokenBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
