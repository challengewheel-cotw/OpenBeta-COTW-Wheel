import React from 'react';
import {
  ArrowRight,
  Backpack,
  BookOpen,
  Crosshair,
  Dices,
  Flame,
  Grid3x3,
  Image as ImageIcon,
  Package,
  Skull,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ExtraTranslations } from '../data/extraI18n';
import { ModesTranslations } from '../data/modesI18n';
import { Translations } from '../data/i18n';
import { KillCountsMap } from './KillCounterPanel';
import { SpeedrunEntry } from '../utils/leaderboardStore';

export type DashboardViewTarget =
  | 'dashboard'
  | 'wheel'
  | 'bingo'
  | 'roguelike'
  | 'inventory'
  | 'species'
  | 'kills'
  | 'leaderboard'
  | 'armory'
  | 'images';

interface DashboardPanelProps {
  t: Translations;
  x: ExtraTranslations;
  m: ModesTranslations;
  hardcoreMode: boolean;
  killCounts: KillCountsMap;
  mythicTokens: number;
  mythicChanceText: string;
  mythicCompleted: number;
  speedruns: SpeedrunEntry[];
  ownedReservesCount: number;
  totalReservesCount: number;
  activeWeaponsCount: number;
  totalWeaponsCount: number;
  speciesCount: number;
  onNavigate: (view: DashboardViewTarget) => void;
  onPreviewStag: () => void;
}

const formatMs = (ms: number): string => {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  const ds = Math.floor((ms % 1000) / 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${ds}`;
};

export const DashboardPanel: React.FC<DashboardPanelProps> = ({
  t,
  x,
  m,
  hardcoreMode,
  killCounts,
  mythicTokens,
  mythicChanceText,
  mythicCompleted,
  speedruns,
  ownedReservesCount,
  totalReservesCount,
  activeWeaponsCount,
  totalWeaponsCount,
  speciesCount,
  onNavigate,
  onPreviewStag,
}) => {
  let totalKills = 0;
  let totalDiamonds = 0;
  let totalSuperRare = 0;
  let totalGreatOnes = 0;

  Object.values(killCounts).forEach((row) => {
    const n = row.normal || 0;
    const d = row.diamond || 0;
    const sr = row.superRare || 0;
    const go = row.greatOne || 0;
    totalKills += n + d + sr + go;
    totalDiamonds += d;
    totalSuperRare += sr;
    totalGreatOnes += go;
  });

  const bestSpeedrun = speedruns.length
    ? speedruns.reduce((min, e) => (e.elapsedMs < min.elapsedMs ? e : min), speedruns[0])
    : null;

  const kpis = [
    { label: x.killTotal, value: String(totalKills), sub: `${x.killDiamond}: ${totalDiamonds} · ${x.killSuperRare}: ${totalSuperRare}` },
    { label: x.killGreatOne, value: String(totalGreatOnes), sub: `${x.speciesFilterGO}` },
    { label: x.mythicTokensLabel, value: String(mythicTokens), sub: `${x.mythicChanceLabel}: ${mythicChanceText} · ${x.mythicCompletedLabel}: ${mythicCompleted}` },
    { label: x.dashPbLabel, value: bestSpeedrun ? formatMs(bestSpeedrun.elapsedMs) : '—', sub: bestSpeedrun ? `${bestSpeedrun.reserveName}` : x.dashNoPb },
  ];

  const quickLinks: Array<{
    key: DashboardViewTarget;
    title: string;
    meta: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'wheel',
      title: t.navWheel,
      meta: hardcoreMode ? 'Hardcore · 1 Waffe' : `${ownedReservesCount}/${totalReservesCount} Reviere · ${activeWeaponsCount} Waffen`,
      icon: <Dices className="h-5 w-5 text-[var(--brass)]" />,
    },
    {
      key: 'bingo',
      title: m.navBingo,
      meta: `150 · Multiplayer · Seed-Code`,
      icon: <Grid3x3 className="h-5 w-5 text-[var(--brass)]" />,
    },
    {
      key: 'roguelike',
      title: m.navRoguelike,
      meta: `160 Upgrades · Multiplayer`,
      icon: <Skull className="h-5 w-5 text-[var(--brass)]" />,
    },
    {
      key: 'inventory',
      title: x.navInventory,
      meta: `${x.mythicTokensLabel}: ${mythicTokens} · ${mythicChanceText}`,
      icon: <Backpack className="h-5 w-5 text-[var(--brass)]" />,
    },
    {
      key: 'species',
      title: x.navSpecies,
      meta: `${speciesCount} Tiere · Trophäen · Felle · Need Zones`,
      icon: <BookOpen className="h-5 w-5 text-[var(--brass)]" />,
    },
    {
      key: 'kills',
      title: x.navKills,
      meta: `${totalKills} ${x.killTotal} · ${totalDiamonds} ${x.killDiamond}`,
      icon: <Crosshair className="h-5 w-5 text-[var(--brass)]" />,
    },
    {
      key: 'leaderboard',
      title: 'Speedrun',
      meta: bestSpeedrun ? `PB ${formatMs(bestSpeedrun.elapsedMs)}` : `${speedruns.length} Runs`,
      icon: <Trophy className="h-5 w-5 text-[var(--brass)]" />,
    },
    {
      key: 'armory',
      title: t.navArmory,
      meta: `${activeWeaponsCount}/${totalWeaponsCount} Waffen · ${ownedReservesCount}/${totalReservesCount}`,
      icon: <Package className="h-5 w-5 text-[var(--brass)]" />,
    },
    {
      key: 'images',
      title: t.navImages,
      meta: `Wiki & lokale Uploads`,
      icon: <ImageIcon className="h-5 w-5 text-[var(--brass)]" />,
    },
  ];

  return (
    <section className="space-y-7">
      {/* Clean Page Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {x.dashTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{x.dashDesc}</p>
          <p className="mt-1.5 text-xs text-[var(--ink-muted)] tabular-nums">
            {x.dashActiveArsenal}: {ownedReservesCount}/{totalReservesCount} · {activeWeaponsCount}/{totalWeaponsCount} · {x.dashCatalogNote}
          </p>
        </div>

        <button
          type="button"
          onClick={onPreviewStag}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            hardcoreMode
              ? 'border-[#ef3f49]/60 bg-[#d42630]/18 text-[#ffb2b6] hover:bg-[#d42630]/28'
              : 'border-[var(--brass)]/45 bg-[var(--brass)]/12 text-[var(--brass)] hover:bg-[var(--brass)]/22'
          }`}
        >
          {hardcoreMode ? <Flame className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          {hardcoreMode ? x.mythicBoarTitle : x.mythicPreviewBtn}
        </button>
      </div>

      {/* Single-elevation Hairline KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4"
          >
            <p className="text-xs font-medium tracking-[0.06em] text-[var(--ink-muted)] uppercase">
              {kpi.label}
            </p>
            <p className="font-mono-tab mt-1.5 text-3xl font-bold tracking-tight text-[var(--ink)]">
              {kpi.value}
            </p>
            <p className="mt-1 truncate text-xs text-[var(--ink-muted)] tabular-nums">
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Launch Grid */}
      <div className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
          {x.dashQuickLaunch}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((tile) => (
            <button
              key={tile.key}
              type="button"
              onClick={() => onNavigate(tile.key)}
              className="group flex items-start justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 text-left transition-colors duration-150 hover:border-[var(--brass)]/50 hover:bg-[var(--surface-hover)]"
            >
              <div className="min-w-0 space-y-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--canvas)]">
                  {tile.icon}
                </div>
                <div>
                  <p className="font-display text-xl font-semibold leading-tight text-[var(--ink)]">
                    {tile.title}
                  </p>
                  <p className="mt-1 truncate text-xs text-[var(--ink-muted)] tabular-nums">
                    {tile.meta}
                  </p>
                </div>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[var(--brass)]" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
