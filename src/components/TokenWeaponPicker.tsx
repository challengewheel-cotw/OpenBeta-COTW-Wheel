import React, { useEffect, useMemo, useState } from 'react';
import { Check, Search, Sparkles, Volume2, X } from 'lucide-react';
import {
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

interface TokenWeaponPickerProps {
  open: boolean;
  t: Translations;
  x: ExtraTranslations;
  reserve: Reserve | null;
  equippedWeapons: Weapon[];
  sidearm: Weapon | null;
  customImages: Record<string, CustomImageRecord>;
  wikiCache: Record<string, WikiCacheEntry>;
  onSelect: (weapon: Weapon, target: { kind: 'slot'; index: number } | { kind: 'sidearm' }) => void;
  onClose: () => void;
}

const TYPE_FILTERS: Array<'ALL' | WeaponType> = ['ALL', 'G', 'S', 'H', 'B', 'A'];

export const TokenWeaponPicker: React.FC<TokenWeaponPickerProps> = ({
  open,
  t,
  x,
  reserve,
  equippedWeapons,
  sidearm,
  customImages,
  wikiCache,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | WeaponType>('ALL');
  const [targetKey, setTargetKey] = useState<string>(
    equippedWeapons.length > 0 ? 'slot-0' : 'sidearm'
  );

  useEffect(() => {
    if (!open) return;
    setTargetKey(equippedWeapons.length > 0 ? 'slot-0' : 'sidearm');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, equippedWeapons.length, onClose]);

  const reserveClasses = useMemo(
    () => (reserve ? getReserveClasses(reserve) : []),
    [reserve]
  );

  const filtered = useMemo(() => {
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
  }, [query, typeFilter, t]);

  if (!open) return null;

  const handleEquip = (weapon: Weapon) => {
    soundEngine.ensureContext();
    soundEngine.playSwapBoltSound();
    setTimeout(() => soundEngine.playWeaponSound(weapon), 260);
    if (targetKey.startsWith('slot-')) {
      const idx = Number(targetKey.replace('slot-', ''));
      if (Number.isInteger(idx) && idx >= 0 && idx < equippedWeapons.length) {
        onSelect(weapon, { kind: 'slot', index: idx });
        return;
      }
    }
    onSelect(weapon, { kind: 'sidearm' });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={x.pickWeaponTitle}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--brass)]/45 bg-[var(--canvas)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] bg-[var(--surface)] px-5 py-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brass)]">
              <Sparkles className="h-3.5 w-3.5" />
              {x.mythicTitle}
            </p>
            <h2 className="font-display mt-0.5 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              {x.pickWeaponTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{x.pickWeaponDesc}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={x.closeBtn}
            className="rounded-lg border border-[var(--line)] p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Target Slot Selector + Search + Type Filters */}
        <div className="space-y-3 border-b border-[var(--line)] bg-[var(--surface)]/70 px-5 py-3">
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
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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

            <div className="relative w-full sm:max-w-xs">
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
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--ink-muted)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Weapons Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((w) => {
              const accent = TYPE_ACCENTS[w.type];
              const matchCount = reserveClasses.filter((c) => weaponCoversClass(w, c)).length;
              return (
                <div
                  key={w.name}
                  className="flex flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] transition-colors hover:border-[var(--brass)]/65"
                >
                  <div className="h-24 w-full overflow-hidden">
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
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--canvas)] text-[var(--brass)] hover:bg-[var(--brass)] hover:text-[var(--brass-ink)]"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="font-mono-tab mt-0.5 text-xs text-[var(--ink-muted)]">
                      {t.typeNames[w.type]} · {t.classShort} {w.classes.replace('-', '–')}
                      {reserve ? ` · ${matchCount}/${reserveClasses.length}` : ''}
                    </p>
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

        {/* Footer */}
        <div className="flex justify-end border-t border-[var(--line)] bg-[var(--surface)] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--line)] px-4 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
          >
            {x.cancelBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
