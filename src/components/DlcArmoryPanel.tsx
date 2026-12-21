import React, { useMemo, useState } from 'react';
import { Check, Plus, RotateCcw, Search, ShieldCheck, Trash2, X } from 'lucide-react';
import {
  AnimalCallId,
  BIOME_IMAGES,
  BiomeKey,
  Reserve,
  WEAPON_PACKS,
  WEAPONS,
  formatClassList,
  getReserveClasses,
  parseClassSpec,
} from '../data/gameData';
import { Translations } from '../data/i18n';
import { ExtraTranslations } from '../data/extraI18n';

interface DlcArmoryPanelProps {
  t: Translations;
  x: ExtraTranslations;
  allReserves: Reserve[];
  offDlcs: Set<string>;
  onToggleDlc: (key: string) => void;
  onSetOffDlcs: (next: Set<string>) => void;
  onAddCustomReserve: (entry: Omit<Reserve, 'id' | 'dlcKey' | 'isCustom'>) => void;
  onRemoveCustomReserve: (id: string) => void;
  defaultOffDlcs: string[];
}

const BIOME_OPTIONS: BiomeKey[] = ['f', 't', 's', 'm', 'c', 'd', 'w'];
const CALL_OPTIONS: AnimalCallId[] = [
  'red_deer',
  'whitetail',
  'brown_bear',
  'lion',
  'elk',
  'wolf',
  'bobcat',
  'alligator',
  'waterfowl',
  'moose',
  'crocodile',
  'tiger',
  'custom',
];

export const DlcArmoryPanel: React.FC<DlcArmoryPanelProps> = ({
  t,
  x,
  allReserves,
  offDlcs,
  onToggleDlc,
  onSetOffDlcs,
  onAddCustomReserve,
  onRemoveCustomReserve,
  defaultOffDlcs,
}) => {
  const [filter, setFilter] = useState<'all' | 'reserves' | 'packs'>('all');
  const [query, setQuery] = useState('');
  const [showVariants, setShowVariants] = useState(true);
  const [name, setName] = useState('');
  const [classes, setClasses] = useState('1-8');
  const [biome, setBiome] = useState<BiomeKey>('f');
  const [callId, setCallId] = useState<AnimalCallId>('red_deer');
  const [formError, setFormError] = useState('');

  const weaponsByPack = useMemo(() => {
    const map = new Map<string, number>();
    WEAPONS.forEach((w) => {
      const k = w.dlcKey || 'base';
      map.set(k, (map.get(k) || 0) + 1);
    });
    return map;
  }, []);

  const ownedReserveCount = allReserves.filter((r) => !r.dlcKey || !offDlcs.has(r.dlcKey)).length;
  const ownedPackCount = WEAPON_PACKS.filter((p) => !offDlcs.has(p.key)).length;

  const q = query.trim().toLowerCase();
  const filteredReserves = useMemo(
    () =>
      allReserves.filter((r) => {
        if (filter === 'packs') return false;
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          t.biomeNames[r.biome].toLowerCase().includes(q) ||
          t.animalNames[r.callId].toLowerCase().includes(q)
        );
      }),
    [allReserves, filter, q, t]
  );

  const matchingWeapons = useMemo(() => {
    if (!q) return [];
    return WEAPONS.filter((w) => {
      if (!showVariants && w.isVariant) return false;
      return w.name.toLowerCase().includes(q) || (w.baseModel?.toLowerCase().includes(q) ?? false);
    });
  }, [q, showVariants]);

  const getWeaponSourceLabel = (dlcKey: string) => {
    if (!dlcKey) return t.baseGameLabel;
    const res = allReserves.find((r) => r.dlcKey === dlcKey);
    if (res) return res.name;
    const pack = WEAPON_PACKS.find((p) => p.key === dlcKey);
    if (pack) return pack.name;
    return dlcKey.toUpperCase();
  };

  const filteredPacks = useMemo(
    () =>
      WEAPON_PACKS.filter((p) => {
        if (filter === 'reserves') return false;
        if (!q) return true;
        const weaponNames = WEAPONS.filter((w) => w.dlcKey === p.key && (showVariants || !w.isVariant))
          .map((w) => w.name.toLowerCase())
          .join(' ');
        return p.name.toLowerCase().includes(q) || weaponNames.includes(q);
      }),
    [filter, q, showVariants]
  );

  const handleEnableAll = () => onSetOffDlcs(new Set());
  const handleBaseOnly = () => {
    const next = new Set<string>();
    allReserves.forEach((r) => {
      if (r.dlcKey && !r.isCustom) next.add(r.dlcKey);
    });
    WEAPON_PACKS.forEach((p) => next.add(p.key));
    onSetOffDlcs(next);
  };
  const handleDefaultPreset = () => onSetOffDlcs(new Set(defaultOffDlcs));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const cls = classes.trim();
    if (!trimmed) return;
    const parsed = parseClassSpec(cls);
    if (!parsed) {
      setFormError(t.invalidRangeMsg);
      return;
    }
    setFormError('');
    onAddCustomReserve({
      name: trimmed,
      classes: formatClassList(parsed).replace(/–/g, '-'),
      animalClasses: parsed,
      biome,
      callId,
      regionCode: '★',
    });
    setName('');
    setClasses('1-6, 9');
  };

  return (
    <section className="space-y-6">
      {/* Header + Presets */}
      <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">
            {t.armoryTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{t.armoryDesc}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] tabular-nums">
            <span>{t.reservesCount(ownedReserveCount, allReserves.length)}</span>
            <span aria-hidden="true">·</span>
            <span>{t.packsCount(ownedPackCount, WEAPON_PACKS.length)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleEnableAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--brass)]" />
            {t.presetAll}
          </button>
          <button
            type="button"
            onClick={handleBaseOnly}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
          >
            {t.presetBase}
          </button>
          <button
            type="button"
            onClick={handleDefaultPreset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.presetDefault}
          </button>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-alt)] p-1 self-start">
          {(['all', 'reserves', 'packs'] as const).map((tab) => {
            const active = filter === tab;
            const label =
              tab === 'all' ? t.filterAll : tab === 'reserves' ? t.filterReserves : t.filterPacks;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto sm:justify-end">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink-muted)] whitespace-nowrap">
            <input
              type="checkbox"
              checked={showVariants}
              onChange={(e) => setShowVariants(e.target.checked)}
              className="h-4 w-4 accent-[var(--brass)]"
            />
            <span>{x.showVariantsLabel}</span>
          </label>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] py-2 pr-8 pl-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Direct Weapon Search Results (e.g. searching ".300 Canning Magnum") */}
      {matchingWeapons.length > 0 && (
        <div className="space-y-3 rounded-xl border border-[var(--brass)]/35 bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
              {x.weaponMatchesTitle} ({matchingWeapons.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {matchingWeapons.map((w) => {
              const isOwned = !w.dlcKey || !offDlcs.has(w.dlcKey);
              return (
                <div
                  key={w.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--ink)]">
                      {w.name}
                    </p>
                    <p className="mt-0.5 truncate text-[var(--ink-muted)] tabular-nums">
                      {t.classShort} {w.classes} · {getWeaponSourceLabel(w.dlcKey)}
                      {w.isVariant ? ` · ${x.variantBadge}` : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-semibold ${
                      isOwned ? 'text-[var(--brass)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {isOwned ? t.ownedStatus : t.notOwnedStatus}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reserves Grid */}
      {filteredReserves.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
            {t.filterReserves}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredReserves.map((r) => {
              const isBase = !r.dlcKey && !r.isCustom;
              const isOwned = isBase || r.isCustom || !offDlcs.has(r.dlcKey);
              const bonusWeaponCount = r.dlcKey ? weaponsByPack.get(r.dlcKey) || 0 : 0;

              return (
                <div
                  key={r.id}
                  onClick={() => {
                    if (!isBase && !r.isCustom) onToggleDlc(r.dlcKey);
                  }}
                  role={!isBase && !r.isCustom ? 'button' : undefined}
                  tabIndex={!isBase && !r.isCustom ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (!isBase && !r.isCustom && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onToggleDlc(r.dlcKey);
                    }
                  }}
                  className={`group flex items-center gap-3.5 rounded-xl border p-2.5 transition-all duration-150 ${
                    isOwned
                      ? 'border-[var(--brass)]/45 bg-[var(--surface)]'
                      : 'border-[var(--line)] bg-[var(--surface)]/55 opacity-65 hover:opacity-90'
                  } ${!isBase && !r.isCustom ? 'cursor-pointer hover:bg-[var(--surface-hover)]' : ''}`}
                >
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#121713]">
                    <img
                      src={BIOME_IMAGES[r.biome]}
                      alt={r.name}
                      className={`h-full w-full object-cover transition-transform duration-200 ${
                        isOwned ? 'group-hover:scale-105' : 'grayscale'
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display truncate text-lg font-semibold leading-tight text-[var(--ink)]">
                        {r.name}
                      </p>
                      {r.isCustom ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveCustomReserve(r.id);
                          }}
                          title={t.removeLabel}
                          className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--miss-bg)] hover:text-[var(--miss)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${
                            isOwned
                              ? 'border-[var(--brass)] bg-[var(--brass)] text-[var(--brass-ink)]'
                              : 'border-[var(--line)] text-transparent'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)] tabular-nums">
                      {t.classShort} {formatClassList(getReserveClasses(r))} · {t.animalNames[r.callId]}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                      {isBase
                        ? t.baseGameLabel
                        : isOwned
                          ? `${t.ownedStatus}${bonusWeaponCount ? ` · +${bonusWeaponCount} W.` : ''}`
                          : t.notOwnedStatus}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weapon Packs Grid */}
      {filteredPacks.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
            {t.filterPacks}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPacks.map((pack) => {
              const isOwned = !offDlcs.has(pack.key);
              const included = WEAPONS.filter((w) => w.dlcKey === pack.key && (showVariants || !w.isVariant));
              return (
                <button
                  key={pack.key}
                  type="button"
                  onClick={() => onToggleDlc(pack.key)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all duration-150 hover:bg-[var(--surface-hover)] ${
                    isOwned
                      ? 'border-[var(--brass)]/45 bg-[var(--surface)]'
                      : 'border-[var(--line)] bg-[var(--surface)]/55 opacity-65 hover:opacity-95'
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg font-semibold leading-tight text-[var(--ink)]">
                        {pack.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
                        {t.weaponsIncluded(included.length)} · {isOwned ? t.ownedStatus : t.notOwnedStatus}
                      </p>
                    </div>
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        isOwned
                          ? 'border-[var(--brass)] bg-[var(--brass)] text-[var(--brass-ink)]'
                          : 'border-[var(--line)] text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {included.map((w) => w.name).join(' · ')}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom Reserve Builder */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5"
      >
        <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
          {t.customReserveTitle}
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.customReserveName}
            className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] lg:col-span-2"
          />
          <input
            type="text"
            value={classes}
            onChange={(e) => {
              setClasses(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder={t.customReserveClasses}
            className="font-mono-tab rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
          />
          <select
            value={biome}
            onChange={(e) => setBiome(e.target.value as BiomeKey)}
            aria-label={t.customReserveBiome}
            className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)]"
          >
            {BIOME_OPTIONS.map((bk) => (
              <option key={bk} value={bk}>
                {t.biomeNames[bk]}
              </option>
            ))}
          </select>
          <select
            value={callId}
            onChange={(e) => setCallId(e.target.value as AnimalCallId)}
            aria-label={t.customReserveCall}
            className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)]"
          >
            {CALL_OPTIONS.map((cid) => (
              <option key={cid} value={cid}>
                {t.animalNames[cid]}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {formError ? (
            <p className="text-xs font-medium text-[var(--miss)]">{formError}</p>
          ) : (
            <span className="text-xs text-[var(--ink-muted)]">
              {t.classShort} 1–9
            </span>
          )}
          <button
            type="submit"
            disabled={!name.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brass)] px-4 py-2 text-sm font-semibold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)] disabled:opacity-40 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            {t.addReserveBtn}
          </button>
        </div>
      </form>
    </section>
  );
};
