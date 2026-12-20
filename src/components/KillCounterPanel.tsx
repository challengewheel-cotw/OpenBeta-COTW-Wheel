import React, { useMemo, useRef, useState } from 'react';
import {
  Crown,
  Download,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { KILL_ANIMALS, Lang } from '../data/gameData';
import { EXTRA_I18N } from '../data/extraI18n';
import { Translations } from '../data/i18n';

export type KillTier = 'normal' | 'diamond' | 'superRare' | 'greatOne';

export interface AnimalKillCounts {
  normal: number;
  diamond: number;
  superRare: number;
  greatOne: number;
}

export type KillCountsMap = Record<string, AnimalKillCounts>;

interface KillCounterPanelProps {
  lang: Lang;
  t: Translations;
  counts: KillCountsMap;
  onUpdate: (animalId: string, tier: KillTier, delta: number) => void;
  onUndo: () => void;
  canUndo: boolean;
  onReplaceAll: (next: KillCountsMap) => void;
  onResetAll: () => void;
}

const ZERO: AnimalKillCounts = { normal: 0, diamond: 0, superRare: 0, greatOne: 0 };

const rowTotal = (c: AnimalKillCounts) =>
  c.normal + c.diamond + c.superRare + c.greatOne;

export const KillCounterPanel: React.FC<KillCounterPanelProps> = ({
  lang,
  t,
  counts,
  onUpdate,
  onUndo,
  canUndo,
  onReplaceAll,
  onResetAll,
}) => {
  const x = EXTRA_I18N[lang];
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'go'>('all');
  const [sort, setSort] = useState<'default' | 'kills' | 'class'>('default');
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const totals = useMemo(() => {
    let normal = 0;
    let diamond = 0;
    let superRare = 0;
    let greatOne = 0;
    KILL_ANIMALS.forEach((a) => {
      const c = counts[a.id] || ZERO;
      normal += c.normal;
      diamond += c.diamond;
      superRare += c.superRare;
      greatOne += c.greatOne;
    });
    return {
      normal,
      diamond,
      superRare,
      greatOne,
      total: normal + diamond + superRare + greatOne,
    };
  }, [counts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = KILL_ANIMALS.filter((a) => {
      const c = counts[a.id] || ZERO;
      if (filter === 'active' && rowTotal(c) === 0) return false;
      if (filter === 'go' && !a.hasGreatOne) return false;
      if (!q) return true;
      return (
        a.names[lang].toLowerCase().includes(q) ||
        a.names.en.toLowerCase().includes(q) ||
        a.reserves.toLowerCase().includes(q)
      );
    });
    if (sort === 'kills') {
      return [...list].sort(
        (a, b) => rowTotal(counts[b.id] || ZERO) - rowTotal(counts[a.id] || ZERO)
      );
    }
    if (sort === 'class') {
      return [...list].sort((a, b) => b.animalClass - a.animalClass);
    }
    return list;
  }, [counts, filter, lang, query, sort]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ version: 1, counts }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'thehunter-killcounter-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const raw = parsed.counts || parsed;
      if (typeof raw !== 'object' || !raw) throw new Error('bad');
      const cleaned: KillCountsMap = {};
      KILL_ANIMALS.forEach((a) => {
        const entry = raw[a.id];
        if (!entry) return;
        cleaned[a.id] = {
          normal: Math.max(0, Math.floor(Number(entry.normal) || 0)),
          diamond: Math.max(0, Math.floor(Number(entry.diamond) || 0)),
          superRare: Math.max(0, Math.floor(Number(entry.superRare) || 0)),
          greatOne: Math.max(0, Math.floor(Number(entry.greatOne) || 0)),
        };
      });
      onReplaceAll(cleaned);
      setToast(x.killImportOk);
      setTimeout(() => setToast(''), 2200);
    } catch {
      setToast(x.killImportErr);
      setTimeout(() => setToast(''), 2600);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header & Utilities */}
      <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)]">
            {x.killTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{x.killDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] disabled:opacity-40 whitespace-nowrap"
          >
            <Undo2 className="h-3.5 w-3.5" />
            {x.killUndo}
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            {x.killExport}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            {x.killImport}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) await handleImport(f);
              e.target.value = '';
            }}
          />
          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--miss)]/50 bg-[var(--miss-bg)] px-2.5 py-1.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="font-bold text-[var(--miss)] whitespace-nowrap"
              >
                {x.killResetAll} ✓
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
                aria-label="Cancel"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={totals.total === 0}
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--miss)] transition-colors hover:bg-[var(--miss-bg)] disabled:opacity-40 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {x.killResetAll}
            </button>
          )}
        </div>
      </div>

      {toast && (
        <p className="text-xs font-semibold text-[var(--brass)]">{toast}</p>
      )}

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">{x.killTotal}</p>
          <p className="font-mono-tab mt-1 text-3xl font-semibold text-[var(--ink)]">
            {totals.total}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">{x.killNormal}</p>
          <p className="font-mono-tab mt-1 text-3xl font-semibold text-[var(--ink)]">
            {totals.normal}
          </p>
        </div>
        <div className="rounded-xl border border-sky-500/35 bg-[var(--surface)] p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400">
            <Trophy className="h-3.5 w-3.5" />
            {x.killDiamond}
          </p>
          <p className="font-mono-tab mt-1 text-3xl font-semibold text-[var(--ink)]">
            {totals.diamond}
          </p>
        </div>
        <div className="rounded-xl border border-purple-400/35 bg-[var(--surface)] p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-300">
            <Sparkles className="h-3.5 w-3.5" />
            {x.killSuperRare}
          </p>
          <p className="font-mono-tab mt-1 text-3xl font-semibold text-[var(--ink)]">
            {totals.superRare}
          </p>
        </div>
        <div className="col-span-2 rounded-xl border border-[var(--brass)]/50 bg-[var(--surface)] p-4 sm:col-span-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brass)]">
            <Crown className="h-3.5 w-3.5" />
            {x.killGreatOne}
          </p>
          <p className="font-mono-tab mt-1 text-3xl font-semibold text-[var(--brass)]">
            {totals.greatOne}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-alt)] p-1">
            {(
              [
                ['all', x.killFilterAll],
                ['active', x.killFilterActive],
                ['go', x.killFilterGO],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === k
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'default' | 'kills' | 'class')}
            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--ink)]"
          >
            <option value="default">{x.killSortDefault}</option>
            <option value="kills">{x.killSortKills}</option>
            <option value="class">{x.killSortClass}</option>
          </select>
        </div>

        <div className="relative w-full md:max-w-xs">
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
              aria-label="Clear"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Animal Counter Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--ink-muted)]">
          {x.killNoMatches}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((animal) => {
            const c = counts[animal.id] || ZERO;
            const total = rowTotal(c);
            const tiers: Array<{
              key: KillTier;
              label: string;
              value: number;
              accent: string;
              disabled?: boolean;
            }> = [
              { key: 'normal', label: x.killNormal, value: c.normal, accent: 'text-[var(--ink)]' },
              { key: 'diamond', label: x.killDiamond, value: c.diamond, accent: 'text-sky-400' },
              { key: 'superRare', label: x.killSuperRare, value: c.superRare, accent: 'text-purple-300' },
              {
                key: 'greatOne',
                label: x.killGreatOne,
                value: c.greatOne,
                accent: 'text-[var(--brass)]',
                disabled: !animal.hasGreatOne,
              },
            ];

            return (
              <div
                key={animal.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 lg:w-64 lg:shrink-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display truncate text-xl font-semibold text-[var(--ink)]">
                      {animal.names[lang]}
                    </h3>
                    <span className="font-mono-tab text-xs font-semibold text-[var(--brass)]">
                      {total}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    {t.classShort} {animal.animalClass} · {animal.reserves}
                    {animal.hasGreatOne ? ` · ${x.killGoBadge}` : ''}
                  </p>
                </div>

                <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {tiers.map((tier) => (
                    <div
                      key={tier.key}
                      className={`flex flex-col justify-between rounded-lg border border-[var(--line)] bg-[var(--canvas)]/70 p-2 ${
                        tier.disabled ? 'opacity-35' : ''
                      }`}
                    >
                      <span className={`text-[11px] font-medium ${tier.accent}`}>
                        {tier.label}
                      </span>
                      <div className="mt-1.5 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          disabled={tier.disabled || tier.value <= 0}
                          onClick={() => onUpdate(animal.id, tier.key, -1)}
                          aria-label={`Remove ${tier.label} ${animal.names[lang]}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono-tab text-base font-semibold text-[var(--ink)]">
                          {tier.value}
                        </span>
                        <button
                          type="button"
                          disabled={tier.disabled}
                          onClick={() => onUpdate(animal.id, tier.key, 1)}
                          aria-label={`Add ${tier.label} ${animal.names[lang]}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--surface-alt)] text-[var(--ink)] transition-colors hover:bg-[var(--brass)] hover:text-[var(--brass-ink)] disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
