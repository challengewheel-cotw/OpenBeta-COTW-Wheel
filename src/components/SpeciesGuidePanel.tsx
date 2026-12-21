import React, { useEffect, useMemo, useState } from 'react';
import { Award, Clock, Crown, Droplets, Flame, Leaf, Moon, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { Lang } from '../data/gameData';
import { ExtraTranslations } from '../data/extraI18n';
import {
  NeedZoneSchedule,
  NeedZoneType,
  NeedZoneWindow,
  SPECIES_GUIDE,
  SpeciesGuideEntry,
  formatHour,
  formatWindows,
  getActiveZonesAtHour,
  getZonesForReserve,
  isHourInWindows,
} from '../data/speciesGuide';

interface SpeciesGuidePanelProps {
  lang: Lang;
  x: ExtraTranslations;
  classShortLabel: string;
}

type CategoryFilter = 'all' | 'great_one' | 'predator' | 'big_game' | 'small_game' | 'bird';
type SortMode = 'default' | 'name' | 'class_desc' | 'class_asc' | 'diamond_desc';
type ZoneFilter = 'any' | NeedZoneType;

const ZONE_META: Record<NeedZoneType, { color: string; bg: string; labelKey: 'speciesZoneDrink' | 'speciesZoneFeed' | 'speciesZoneRest' }> = {
  drink: { color: '#3b82f6', bg: 'bg-[#3b82f6]', labelKey: 'speciesZoneDrink' },
  feed: { color: '#d97706', bg: 'bg-[#d97706]', labelKey: 'speciesZoneFeed' },
  rest: { color: '#4d8b6f', bg: 'bg-[#4d8b6f]', labelKey: 'speciesZoneRest' },
};

function expandWindowSegments(win: NeedZoneWindow): Array<[number, number]> {
  const [start, end] = win;
  if (start === 0 && end >= 24) return [[0, 24]];
  if (start < end) return [[start, end]];
  // Wrap across midnight
  return [
    [start, 24],
    [0, end],
  ];
}

interface TimelineBarProps {
  schedule: NeedZoneSchedule;
  clockHour: number | null;
  large?: boolean;
  x: ExtraTranslations;
}

const TimelineBar: React.FC<TimelineBarProps> = ({ schedule, clockHour, large = false, x }) => {
  const markerPct = clockHour !== null ? ((((clockHour % 24) + 24) % 24) / 24) * 100 : null;
  const rows: NeedZoneType[] = ['drink', 'feed', 'rest'];

  if (large) {
    return (
      <div className="space-y-2.5">
        {rows.map((type) => {
          const wins = schedule[type];
          const meta = ZONE_META[type];
          return (
            <div key={type} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                  {type === 'drink' && <Droplets className="h-3.5 w-3.5 text-[#60a5fa]" />}
                  {type === 'feed' && <Leaf className="h-3.5 w-3.5 text-[#f59e0b]" />}
                  {type === 'rest' && <Moon className="h-3.5 w-3.5 text-[#6ee7b7]" />}
                  {x[meta.labelKey]}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                  {wins.length === 1 && wins[0][0] === 0 && wins[0][1] >= 24
                    ? x.speciesAllDay
                    : formatWindows(wins)}
                </span>
              </div>
              <div className="relative h-3.5 w-full overflow-hidden rounded bg-[var(--surface-2)]">
                {wins.flatMap((w, idx) =>
                  expandWindowSegments(w).map(([s, e], subIdx) => (
                    <div
                      key={`${idx}-${subIdx}`}
                      style={{
                        left: `${(s / 24) * 100}%`,
                        width: `${Math.max(1.5, ((e - s) / 24) * 100)}%`,
                        backgroundColor: meta.color,
                      }}
                      className="absolute inset-y-0 opacity-90"
                    />
                  ))
                )}
                {markerPct !== null && (
                  <div
                    style={{ left: `${markerPct}%` }}
                    className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-[#fff6dc] shadow-[0_0_6px_rgba(255,246,220,0.8)]"
                  />
                )}
              </div>
            </div>
          );
        })}
        <div className="flex justify-between pt-0.5 font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>24:00</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="relative h-4 w-full overflow-hidden rounded bg-[var(--surface-2)]">
        {/* Subtle 6h hairlines */}
        <div className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-white/5" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/10" />
        <div className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-white/5" />

        {/* Stacked 3-band compact tracks: Drink (top), Feed (mid), Rest (bottom) */}
        {rows.map((type, rowIdx) => {
          const wins = schedule[type];
          const meta = ZONE_META[type];
          return wins.flatMap((w, idx) =>
            expandWindowSegments(w).map(([s, e], subIdx) => (
              <div
                key={`${type}-${idx}-${subIdx}`}
                style={{
                  left: `${(s / 24) * 100}%`,
                  width: `${Math.max(1.2, ((e - s) / 24) * 100)}%`,
                  top: `${rowIdx * 33.33}%`,
                  height: '33.34%',
                  backgroundColor: meta.color,
                }}
                className="absolute opacity-90"
              />
            ))
          );
        })}

        {markerPct !== null && (
          <div
            style={{ left: `${markerPct}%` }}
            className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-[#fff6dc] shadow-[0_0_5px_rgba(255,246,220,0.85)]"
          />
        )}
      </div>
    </div>
  );
};

export const SpeciesGuidePanel: React.FC<SpeciesGuidePanelProps> = ({
  lang,
  x,
  classShortLabel,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [reserveFilter, setReserveFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [clockEnabled, setClockEnabled] = useState(false);
  const [clockHour, setClockHour] = useState(6);
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('any');
  const [selected, setSelected] = useState<SpeciesGuideEntry | null>(null);
  const [activeReserveTab, setActiveReserveTab] = useState<string>('');
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const openDetail = (sp: SpeciesGuideEntry) => {
    setSelected(sp);
    if (reserveFilter !== 'all' && sp.reserves.includes(reserveFilter)) {
      setActiveReserveTab(reserveFilter);
    } else {
      setActiveReserveTab(sp.reserves[0] || '');
    }
  };

  const handleZoneClick = (zf: ZoneFilter) => {
    setZoneFilter(zf);
    if (zf !== 'any' && !clockEnabled) {
      setClockEnabled(true);
    }
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setClassFilter('all');
    setReserveFilter('all');
    setSortMode('default');
    setClockEnabled(false);
    setZoneFilter('any');
  };

  const allReserves = useMemo(() => {
    const s = new Set<string>();
    SPECIES_GUIDE.forEach((sp) => sp.reserves.forEach((r) => s.add(r)));
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, []);

  const allClasses = useMemo(() => {
    const s = new Set<number>();
    SPECIES_GUIDE.forEach((sp) => s.add(sp.animalClass));
    return Array.from(s).sort((a, b) => a - b);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SPECIES_GUIDE.filter((sp) => {
      if (category === 'great_one' && !sp.isGreatOne) return false;
      if (category === 'predator' && !sp.isPredator) return false;
      if (category === 'big_game' && sp.animalClass < 7) return false;
      if (category === 'small_game' && sp.category !== 'small_game') return false;
      if (category === 'bird' && sp.category !== 'bird') return false;
      if (classFilter !== 'all' && sp.animalClass !== Number(classFilter)) return false;
      if (reserveFilter !== 'all' && !sp.reserves.includes(reserveFilter)) return false;

      if (clockEnabled && zoneFilter !== 'any') {
        const sched = getZonesForReserve(sp, reserveFilter !== 'all' ? reserveFilter : undefined);
        if (!isHourInWindows(clockHour, sched[zoneFilter])) return false;
      }

      if (!q) return true;
      const haystack = [
        sp.names[lang],
        sp.names.en,
        sp.names.de,
        ...sp.rareFurs,
        ...sp.veryRareFurs,
        ...sp.fabledFurs,
        ...sp.reserves,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortMode === 'name') {
      return [...list].sort((a, b) => a.names[lang].localeCompare(b.names[lang]));
    }
    if (sortMode === 'class_desc') {
      return [...list].sort((a, b) => b.animalClass - a.animalClass || b.trophy.diamond - a.trophy.diamond);
    }
    if (sortMode === 'class_asc') {
      return [...list].sort((a, b) => a.animalClass - b.animalClass || b.trophy.diamond - a.trophy.diamond);
    }
    if (sortMode === 'diamond_desc') {
      return [...list].sort((a, b) => b.trophy.diamond - a.trophy.diamond);
    }
    return list;
  }, [category, classFilter, clockEnabled, clockHour, lang, query, reserveFilter, sortMode, zoneFilter]);

  const fmtScore = (val: number) => (lang === 'en' ? val.toFixed(2) : val.toFixed(2).replace('.', ','));

  const hasActiveFilter =
    query.trim() !== '' ||
    category !== 'all' ||
    classFilter !== 'all' ||
    reserveFilter !== 'all' ||
    sortMode !== 'default' ||
    clockEnabled ||
    zoneFilter !== 'any';

  const activeModalSchedule = selected
    ? getZonesForReserve(selected, activeReserveTab || selected.reserves[0])
    : null;

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {x.speciesTitle}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-[var(--ink-muted)]">{x.speciesDesc}</p>
        </div>
        <div className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
          {x.speciesCountLabel(filtered.length, SPECIES_GUIDE.length)}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['all', x.speciesFilterAll],
              ['great_one', x.speciesFilterGO],
              ['predator', x.speciesFilterPredator],
              ['big_game', x.speciesFilterBigGame],
              ['small_game', x.speciesFilterSmallGame],
              ['bird', x.speciesFilterBird],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === key
                  ? 'border-[var(--brass)] bg-[var(--brass)] text-[var(--brass-ink)]'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={x.speciesSearchPlaceholder}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] py-2 pr-3 pl-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--brass)] focus:outline-none"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
          >
            <option value="all">{x.speciesClassAll}</option>
            {allClasses.map((c) => (
              <option key={c} value={String(c)}>
                {classShortLabel} {c}
              </option>
            ))}
          </select>

          <select
            value={reserveFilter}
            onChange={(e) => setReserveFilter(e.target.value)}
            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
          >
            <option value="all">{x.speciesReserveAll}</option>
            {allReserves.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
          >
            <option value="default">{x.killSortDefault}</option>
            <option value="name">{x.speciesSortName}</option>
            <option value="class_desc">{x.speciesSortClass}</option>
            <option value="class_asc">{x.speciesSortClassAsc}</option>
            <option value="diamond_desc">{x.speciesSortDiamond}</option>
          </select>
        </div>

        {/* In-Game Clock & Need Zone Filter Bar */}
        <div className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setClockEnabled((v) => !v)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                clockEnabled
                  ? 'border-[var(--brass)] bg-[var(--brass)]/15 text-[var(--brass)]'
                  : 'border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{x.speciesClockLabel}:</span>
              <span className="font-mono tabular-nums">
                {clockEnabled ? formatHour(clockHour) : x.speciesClockOff}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setClockEnabled(true);
                  setClockHour((h) => (h + 23) % 24);
                }}
                aria-label="Minus 1 hour"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--brass)]"
              >
                −1
              </button>
              <input
                type="range"
                min={0}
                max={23}
                step={1}
                value={clockHour}
                onChange={(e) => {
                  setClockEnabled(true);
                  setClockHour(Number(e.target.value));
                }}
                className="h-1.5 w-32 cursor-pointer accent-[#c8a35a] sm:w-44"
                aria-label={x.speciesClockLabel}
              />
              <button
                type="button"
                onClick={() => {
                  setClockEnabled(true);
                  setClockHour((h) => (h + 1) % 24);
                }}
                aria-label="Plus 1 hour"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--brass)]"
              >
                +1
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['any', x.speciesZoneAny],
                ['drink', x.speciesZoneDrink],
                ['feed', x.speciesZoneFeed],
                ['rest', x.speciesZoneRest],
              ] as const
            ).map(([key, label]) => {
              const active = zoneFilter === key;
              const colorStyle =
                key !== 'any' && active
                  ? { borderColor: ZONE_META[key].color, backgroundColor: `${ZONE_META[key].color}22`, color: '#f8fafc' }
                  : undefined;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleZoneClick(key)}
                  style={colorStyle}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? key === 'any'
                        ? 'border-[var(--brass)] bg-[var(--brass)]/15 text-[var(--brass)]'
                        : ''
                      : 'border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {key === 'drink' && <Droplets className="h-3.5 w-3.5 text-[#60a5fa]" />}
                  {key === 'feed' && <Leaf className="h-3.5 w-3.5 text-[#f59e0b]" />}
                  {key === 'rest' && <Moon className="h-3.5 w-3.5 text-[#6ee7b7]" />}
                  {label}
                </button>
              );
            })}

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1 rounded-lg border border-[var(--line)] bg-transparent px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:border-[var(--brass)] hover:text-[var(--ink)] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {x.speciesResetFilters}
              </button>
            )}
          </div>
        </div>

        {/* Subtle Color Legend (color + text always paired) */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--ink-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-4 rounded-sm bg-[#3b82f6]" />
            {x.speciesZoneDrink}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-4 rounded-sm bg-[#d97706]" />
            {x.speciesZoneFeed}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-4 rounded-sm bg-[#4d8b6f]" />
            {x.speciesZoneRest}
          </span>
          {reserveFilter === 'all' && <span className="opacity-75">· {x.speciesMapScheduleHint}</span>}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-12 text-center">
          <p className="text-sm text-[var(--ink-muted)]">{x.speciesNoResults}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border border-[var(--brass)] bg-[var(--brass)]/15 px-4 py-2 text-xs font-semibold text-[var(--brass)] hover:bg-[var(--brass)]/25"
          >
            {x.speciesResetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((sp) => {
            const imgFailed = failedImgs[sp.id] || !sp.imageUrl;
            const rareCount = sp.rareFurs.length + sp.veryRareFurs.length;
            const cardSchedule = getZonesForReserve(
              sp,
              reserveFilter !== 'all' ? reserveFilter : undefined
            );
            const activeAtHour = clockEnabled ? getActiveZonesAtHour(cardSchedule, clockHour) : [];
            const hasDrink = cardSchedule.drink.length > 0;
            const isDrinkAllDay =
              cardSchedule.drink.length === 1 &&
              cardSchedule.drink[0][0] === 0 &&
              cardSchedule.drink[0][1] >= 24;

            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => openDetail(sp)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] text-left transition-colors hover:border-[var(--brass)]/60"
              >
                {/* Image */}
                <div className="relative h-44 w-full overflow-hidden bg-[var(--surface-2)]">
                  {!imgFailed ? (
                    <img
                      src={sp.imageUrl}
                      alt={sp.names[lang]}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImgs((p) => ({ ...p, [sp.id]: true }))}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#232018] to-[#12110e] px-3 text-center text-[var(--ink-muted)]">
                      {sp.isGreatOne ? (
                        <Crown className="h-8 w-8 text-[var(--brass)]" />
                      ) : sp.isPredator ? (
                        <Flame className="h-8 w-8 text-[#d46b5c]" />
                      ) : (
                        <Award className="h-8 w-8 text-[var(--ink-muted)]" />
                      )}
                      <span className="text-xs font-medium text-[var(--ink)]">{sp.names[lang]}</span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                  <div className="absolute right-3 bottom-2 left-3 flex items-end justify-between gap-2">
                    <span className="font-display text-xl leading-tight font-semibold text-white drop-shadow">
                      {sp.names[lang]}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#e5c278]">
                      {classShortLabel} {sp.animalClass}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col gap-3 p-4">
                  {/* Unboxed Metadata Kicker */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                    <span>
                      {x.speciesMaxLevel} {sp.maxLevel}
                    </span>
                    {sp.isGreatOne && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[var(--brass)]">Great One</span>
                      </>
                    )}
                    {sp.isPredator && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#ef8f86]">{x.speciesFilterPredator}</span>
                      </>
                    )}
                    {sp.category === 'bird' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{x.speciesFilterBird}</span>
                      </>
                    )}
                    {activeAtHour.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[var(--ink)]">
                          {formatHour(clockHour)}:{' '}
                          {activeAtHour.map((t) => x[ZONE_META[t].labelKey]).join(' / ')}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Trophy Scores */}
                  <div className="grid grid-cols-3 gap-2 border-y border-[var(--line)] py-2.5 text-center">
                    <div>
                      <div className="text-[11px] text-[#b4bcc5]">{x.speciesSilver}</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--ink)]">
                        {fmtScore(sp.trophy.silver)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#e6bd64]">{x.speciesGold}</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--ink)]">
                        {fmtScore(sp.trophy.gold)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#6ee7e0]">{x.speciesDiamond}</div>
                      <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#a5f3ee]">
                        {fmtScore(sp.trophy.diamond)}
                      </div>
                    </div>
                  </div>

                  {/* Compact 24h Need Zone Timeline */}
                  <div className="space-y-1.5">
                    <TimelineBar
                      schedule={cardSchedule}
                      clockHour={clockEnabled ? clockHour : null}
                      x={x}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                      <span>
                        <span className="text-[#60a5fa]">{x.speciesZoneDrink}:</span>{' '}
                        {!hasDrink ? '—' : isDrinkAllDay ? '00–24' : formatWindows(cardSchedule.drink)}
                      </span>
                      <span className="truncate">
                        {sp.reserveZones && reserveFilter === 'all'
                          ? `${sp.reserves.length} ${x.speciesReservesLabel}`
                          : reserveFilter !== 'all'
                            ? reserveFilter
                            : `${sp.reserves.length} ${x.speciesReservesLabel}`}
                      </span>
                    </div>
                  </div>

                  {/* Rare Furs Preview */}
                  <div className="mt-auto space-y-1 text-xs">
                    {sp.fabledFurs.length > 0 && (
                      <div className="flex items-start gap-1.5 text-[var(--brass)]">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span className="line-clamp-1">
                          {x.speciesFabledFurs}: {sp.fabledFurs.join(', ')}
                        </span>
                      </div>
                    )}
                    <div className="line-clamp-1 text-[var(--ink-muted)]">
                      {rareCount > 0
                        ? `${x.speciesRareFurs} / ${x.speciesVeryRareFurs}: ${[
                            ...sp.rareFurs,
                            ...sp.veryRareFurs,
                          ].join(', ')}`
                        : x.speciesNoRare}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && activeModalSchedule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 w-full overflow-hidden bg-[var(--surface-2)] sm:h-64">
              {!failedImgs[selected.id] && selected.imageUrl ? (
                <img
                  src={selected.imageUrl}
                  alt={selected.names[lang]}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImgs((p) => ({ ...p, [selected.id]: true }))}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#232018] to-[#12110e] text-[var(--ink-muted)]">
                  <Award className="h-12 w-12" />
                  <span className="text-sm font-medium text-[var(--ink)]">{selected.names[lang]}</span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--surface)] via-black/45 to-transparent" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={x.closeBtn}
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/60 text-white hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute right-5 bottom-3 left-5">
                <h2 className="font-display text-3xl font-semibold text-white">
                  {selected.names[lang]}
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-stone-200">
                  <span>{selected.names.en}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {classShortLabel} {selected.animalClass}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {x.speciesMaxLevel} {selected.maxLevel}
                  </span>
                  {selected.isGreatOne && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--brass)]">Great One (Lv. 10)</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              {/* Trophy Scores */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3">
                  <div className="text-xs text-[#b4bcc5]">{x.speciesSilver}</div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--ink)]">
                    {fmtScore(selected.trophy.silver)}
                  </div>
                </div>
                <div className="rounded-xl border border-[#e6bd64]/35 bg-[#e6bd64]/10 p-3">
                  <div className="text-xs text-[#e6bd64]">{x.speciesGold}</div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#f5d589]">
                    {fmtScore(selected.trophy.gold)}
                  </div>
                </div>
                <div className="rounded-xl border border-[#4dd4cc]/40 bg-[#4dd4cc]/10 p-3">
                  <div className="text-xs text-[#6ee7e0]">{x.speciesDiamond}</div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#a5f3ee]">
                    {fmtScore(selected.trophy.diamond)}
                  </div>
                </div>
              </div>

              {/* Need Zones with Selectable Reserve Tabs */}
              <div className="space-y-3 rounded-xl border border-[var(--line)] bg-[var(--bg)]/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold tracking-wider text-[var(--ink)] uppercase">
                    {x.speciesZonesTitle}
                  </h3>
                  {clockEnabled && (
                    <span className="font-mono text-xs tabular-nums text-[var(--brass)]">
                      {x.speciesClockLabel}: {formatHour(clockHour)}
                    </span>
                  )}
                </div>

                {/* Reserve Tabs */}
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {selected.reserves.map((r) => {
                    const isActive = (activeReserveTab || selected.reserves[0]) === r;
                    const hasCustom = Boolean(selected.reserveZones && selected.reserveZones[r]);
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setActiveReserveTab(r)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'border-[var(--brass)] bg-[var(--brass)] text-[var(--brass-ink)]'
                            : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {r}
                        {hasCustom ? ' *' : ''}
                      </button>
                    );
                  })}
                </div>

                <TimelineBar
                  schedule={activeModalSchedule}
                  clockHour={clockEnabled ? clockHour : null}
                  large
                  x={x}
                />
              </div>

              {/* Furs */}
              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-xs font-semibold text-[var(--brass)]">{x.speciesFabledFurs}</div>
                  <div className="mt-1 text-[var(--ink)]">
                    {selected.fabledFurs.length > 0 ? selected.fabledFurs.join(' · ') : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#d9847c]">{x.speciesVeryRareFurs}</div>
                  <div className="mt-1 text-[var(--ink)]">
                    {selected.veryRareFurs.length > 0 ? selected.veryRareFurs.join(' · ') : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#a5b4fc]">{x.speciesRareFurs}</div>
                  <div className="mt-1 text-[var(--ink)]">
                    {selected.rareFurs.length > 0 ? selected.rareFurs.join(' · ') : '—'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
