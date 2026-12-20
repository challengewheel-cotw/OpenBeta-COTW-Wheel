import React, { useMemo, useRef, useState } from 'react';
import { Download, Flame, Trash2, Trophy, Upload } from 'lucide-react';
import { AppStrings } from '../data/hardcoreChallenges';
import {
  HunterProfile,
  SpeedrunEntry,
  formatElapsedMs,
  mergeImportedEntries,
} from '../utils/leaderboardStore';

interface LeaderboardPanelProps {
  a: AppStrings;
  entries: SpeedrunEntry[];
  profile: HunterProfile | null;
  onDeleteEntry: (id: string) => void;
  onReplaceEntries: (next: SpeedrunEntry[]) => void;
}

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({
  a,
  entries,
  profile,
  onDeleteEntry,
  onReplaceEntries,
}) => {
  const [modeFilter, setModeFilter] = useState<'all' | 'normal' | 'hardcore'>('all');
  const [reserveFilter, setReserveFilter] = useState<string>('all');
  const [mineOnly, setMineOnly] = useState(false);
  const [feedback, setFeedback] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const reserves = useMemo(() => {
    const names = new Set<string>();
    entries.forEach((e) => names.add(e.reserveName));
    return [...names].sort();
  }, [entries]);

  const filtered = useMemo(() => {
    const currentHunter = profile?.name.toLowerCase();
    return entries
      .filter((e) => {
        if (modeFilter !== 'all' && e.mode !== modeFilter) return false;
        if (reserveFilter !== 'all' && e.reserveName !== reserveFilter) return false;
        if (mineOnly && (!currentHunter || e.hunter.toLowerCase() !== currentHunter)) return false;
        return true;
      })
      .sort((x, y) => x.elapsedMs - y.elapsedMs);
  }, [entries, modeFilter, reserveFilter, mineOnly, profile]);

  const pbIds = useMemo(() => {
    const bestByKey = new Map<string, { id: string; ms: number }>();
    entries.forEach((e) => {
      const k = `${e.hunter.toLowerCase()}__${e.mode}__${e.challengeId}`;
      const cur = bestByKey.get(k);
      if (!cur || e.elapsedMs < cur.ms) {
        bestByKey.set(k, { id: e.id, ms: e.elapsedMs });
      }
    });
    return new Set([...bestByKey.values()].map((v) => v.id));
  }, [entries]);

  const hardcoreCount = entries.filter((e) => e.mode === 'hardcore').length;
  const fastestMs = entries.length
    ? Math.min(...entries.map((e) => e.elapsedMs))
    : null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cotw-speedruns-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const merged = mergeImportedEntries(entries, parsed);
      if (!merged) {
        setFeedback(a.lbImportErr);
        return;
      }
      onReplaceEntries(merged);
      setFeedback(a.lbImportOk(Array.isArray(parsed) ? parsed.length : 0));
    } catch {
      setFeedback(a.lbImportErr);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--ink)]">
            {a.lbTitle}
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{a.lbDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] disabled:opacity-45 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            {a.lbExportBtn}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--brass)]/45 bg-[var(--brass)]/12 px-3 py-2 text-xs font-semibold text-[var(--brass)] hover:bg-[var(--brass)]/22 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            {a.lbImportBtn}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {feedback && (
        <p className="text-xs font-semibold text-[var(--brass)]">{feedback}</p>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">{a.lbRunsCount}</p>
          <p className="font-mono-tab mt-1 text-2xl font-bold text-[var(--ink)]">{entries.length}</p>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">{a.lbHardcoreCount}</p>
          <p className="font-mono-tab mt-1 text-2xl font-bold text-[var(--miss)]">{hardcoreCount}</p>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">{a.lbFastestRun}</p>
          <p className="font-mono-tab mt-1 text-2xl font-bold text-[var(--brass)]">
            {fastestMs !== null ? formatElapsedMs(fastestMs) : '—'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)]">
          {([
            ['all', a.lbFilterAllModes],
            ['normal', a.lbFilterNormal],
            ['hardcore', a.lbFilterHardcore],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setModeFilter(key)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                modeFilter === key
                  ? 'bg-[var(--brass)] text-[var(--brass-ink)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          value={reserveFilter}
          onChange={(e) => setReserveFilter(e.target.value)}
          className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
        >
          <option value="all">{a.lbFilterAllReserves}</option>
          {reserves.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        {profile && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--ink-muted)]">
            <input
              type="checkbox"
              checked={mineOnly}
              onChange={(e) => setMineOnly(e.target.checked)}
              className="h-4 w-4 accent-[var(--brass)]"
            />
            <span>{a.lbFilterMineOnly}</span>
          </label>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)]/60 p-10 text-center">
          <Trophy className="mx-auto h-8 w-8 text-[var(--brass)]/70" />
          <p className="mt-3 text-sm text-[var(--ink-muted)]">{a.lbEmpty}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">{a.lbColRank}</th>
                <th className="px-4 py-3">{a.lbColHunter}</th>
                <th className="px-4 py-3">{a.lbColMode}</th>
                <th className="px-4 py-3">{a.lbColReserve}</th>
                <th className="px-4 py-3">{a.lbColChallenge}</th>
                <th className="px-4 py-3 text-right">{a.lbColTime}</th>
                <th className="px-2 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {filtered.map((entry, idx) => {
                const isPb = pbIds.has(entry.id);
                const rankColor =
                  idx === 0
                    ? 'text-[#f0c05a]'
                    : idx === 1
                      ? 'text-[#d2d7de]'
                      : idx === 2
                        ? 'text-[#c98a5b]'
                        : 'text-[var(--ink-muted)]';
                return (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-[var(--surface-hover)]/60"
                  >
                    <td className={`font-mono-tab px-4 py-3 font-bold ${rankColor}`}>
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[var(--ink)]">
                      <span>{entry.hunter}</span>
                      {isPb && (
                        <span className="ml-2 rounded border border-[var(--brass)]/50 bg-[var(--brass)]/14 px-1.5 py-0.5 text-[10px] font-bold text-[var(--brass)]">
                          {a.lbPersonalBest}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {entry.mode === 'hardcore' ? (
                        <span className="inline-flex items-center gap-1 rounded border border-[#d42630]/50 bg-[#d42630]/16 px-2 py-0.5 text-[11px] font-bold text-[#ff7379]">
                          <Flame className="h-3 w-3" />
                          {a.lbFilterHardcore}
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--ink-muted)]">{a.lbFilterNormal}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[var(--ink)]">
                      {entry.reserveName}
                    </td>
                    <td className="max-w-[260px] px-4 py-3 text-xs text-[var(--ink-muted)]">
                      <p className="line-clamp-2">{entry.challengeText}</p>
                      {entry.weapons.length > 0 && (
                        <p className="mt-0.5 truncate text-[10px] opacity-80">
                          {entry.weapons.join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="font-mono-tab px-4 py-3 text-right font-bold text-[var(--brass)]">
                      {formatElapsedMs(entry.elapsedMs)}
                    </td>
                    <td className="px-2 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={a.lbDeleteBtn}
                        title={a.lbDeleteBtn}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--miss-bg)] hover:text-[var(--miss)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
