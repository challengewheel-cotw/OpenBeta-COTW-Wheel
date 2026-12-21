import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Crosshair,
  Dices,
  FastForward,
  Flame,
  Grid3x3,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  Moon,
  Package,
  RotateCcw,
  Skull,
  Square,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import hardcoreAntlerCrestImg from './assets/images/hardcore_antler_crest_1797786438124.jpg';
import {
  BASE_RESERVES,
  DEFAULT_OFF_DLCS,
  HERO_BACKDROP,
  Lang,
  Reserve,
  WEAPONS,
  Weapon,
  findBestReplacementIndex,
  getReserveClasses,
  getSmartReplacementPool,
  slugify,
  weaponCoversClass,
} from './data/gameData';
import { TRANSLATIONS } from './data/i18n';
import { EXTRA_I18N } from './data/extraI18n';
import { soundEngine } from './utils/audio';
import {
  CustomImageRecord,
  clearAllCustomImages,
  deleteCustomImage,
  loadAllCustomImages,
  saveCustomImageBlob,
  saveCustomImageUrl,
} from './utils/imageStore';
import {
  DEFAULT_WIKI_IMAGES,
  WikiCacheEntry,
  clearWikiCache,
  fetchWikiImagesBatch,
  loadWikiCache,
  retryMissingWikiImages,
} from './utils/wikiImages';
import { WheelItem } from './components/CardArt';
import { WheelCarousel, WheelCarouselHandle } from './components/WheelCarousel';
import { LoadoutPanel, ReplacementRecord } from './components/LoadoutPanel';
import { DlcArmoryPanel } from './components/DlcArmoryPanel';
import { CustomImageManager } from './components/CustomImageManager';
import {
  KillCounterPanel,
  KillCountsMap,
  KillTier,
} from './components/KillCounterPanel';
import { MythicStagOverlay } from './components/MythicStagOverlay';
import { InventoryPanel } from './components/InventoryPanel';
import { BingoPanel } from './components/BingoPanel';
import { RoguelikePanel } from './components/RoguelikePanel';
import { BingoCategory, BingoDifficulty } from './data/bingoData';
import { MODES_I18N } from './data/modesI18n';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { AuthBar } from './components/AuthBar';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SidebarDrawer } from './components/SidebarDrawer';
import { DashboardPanel } from './components/DashboardPanel';
import { SpeciesGuidePanel } from './components/SpeciesGuidePanel';
import { SPECIES_GUIDE } from './data/speciesGuide';
import { APP_I18N } from './data/hardcoreChallenges';
import {
  HunterProfile,
  SpeedrunEntry,
  loadHunterProfile,
  loadSpeedrunEntries,
  saveHunterProfile,
  saveSpeedrunEntries,
} from './utils/leaderboardStore';

type ViewMode = 'dashboard' | 'wheel' | 'bingo' | 'roguelike' | 'inventory' | 'species' | 'kills' | 'leaderboard' | 'armory' | 'images';

interface RunState {
  reserve: Reserve | null;
  weapons: Weapon[];
  replacements: Record<number, ReplacementRecord>;
  replacedIndices: number[];
  skippedClasses: number[];
  sidearm: Weapon | null;
  challenge: string | null;
  challengeId: string | null;
  handicap: string;
}

const STORAGE_KEY = 'hcw_settings_v4';
const KILLS_KEY = 'hcw_kills_v1';
const MYTHIC_KEY = 'hcw_mythic_v1';
const TEST_TOKEN_GRANT_KEY = 'hcw_test_token_granted_v1';

// Exact integer milli-percent math (zero floating-point drift):
// 500 = 0.500%, 320 = +0.320% (Normal), 800 = +0.800% (Hardcore), 49500 max bonus => 50000 = 50.000%
const BASE_MILLI_PCT = 500;
const NORMAL_STEP_MILLI_PCT = 320;
const HARDCORE_STEP_MILLI_PCT = 800;
const MAX_BONUS_MILLI_PCT = 49500;
const MAX_CHANCE_PCT = (BASE_MILLI_PCT + MAX_BONUS_MILLI_PCT) / 1000; // 50.000%

interface MythicState {
  tokens: number;
  bonusMilliPct: number; // integer 0..49500 (thousandths of a percent)
  totalCompleted: number;
  totalTokensWon: number;
}

const getMythicChancePct = (bonusMilliPct: number): number => {
  const safeBonus = Math.min(MAX_BONUS_MILLI_PCT, Math.max(0, Math.round(bonusMilliPct)));
  return Math.min(MAX_CHANCE_PCT, (BASE_MILLI_PCT + safeBonus) / 1000);
};

const formatChance = (pct: number, lang: Lang): string => {
  const raw = pct.toFixed(3);
  return lang === 'en' ? `${raw}%` : `${raw.replace('.', ',')} %`;
};

function loadMythic(): { state: MythicState; grantedTestToken: boolean } {
  const defaults: MythicState = {
    tokens: 0,
    bonusMilliPct: 0,
    totalCompleted: 0,
    totalTokensWon: 0,
  };
  let state = defaults;
  try {
    const raw = localStorage.getItem(MYTHIC_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const migratedBonus = Number.isFinite(p.bonusMilliPct)
        ? Math.min(MAX_BONUS_MILLI_PCT, Math.max(0, Math.round(p.bonusMilliPct)))
        : Number.isFinite(p.pitySteps)
          ? Math.min(MAX_BONUS_MILLI_PCT, Math.max(0, Math.floor(p.pitySteps)) * 30)
          : 0;
      state = {
        tokens: Number.isFinite(p.tokens) ? Math.max(0, Math.floor(p.tokens)) : 0,
        bonusMilliPct: migratedBonus,
        totalCompleted: Number.isFinite(p.totalCompleted) ? Math.max(0, Math.floor(p.totalCompleted)) : 0,
        totalTokensWon: Number.isFinite(p.totalTokensWon) ? Math.max(0, Math.floor(p.totalTokensWon)) : 0,
      };
    }
  } catch {
    state = defaults;
  }

  // One-time local browser test token grant (writes immediately so StrictMode cannot double-grant)
  let grantedTestToken = false;
  try {
    if (!localStorage.getItem(TEST_TOKEN_GRANT_KEY)) {
      state = {
        ...state,
        tokens: state.tokens + 1,
      };
      localStorage.setItem(TEST_TOKEN_GRANT_KEY, '1');
      localStorage.setItem(MYTHIC_KEY, JSON.stringify(state));
      grantedTestToken = true;
    }
  } catch {
    // ignore storage errors
  }

  return { state, grantedTestToken };
}

interface PersistedSettings {
  lang: Lang;
  theme: 'dark' | 'light';
  offDlcs: string[];
  customReserves: Reserve[];
  weaponCount: number;
  handicapEnabled: boolean;
  hardcoreMode: boolean;
  muted: boolean;
}

function loadSettings(): PersistedSettings {
  const defaults: PersistedSettings = {
    lang: 'de',
    theme: 'dark',
    offDlcs: DEFAULT_OFF_DLCS,
    customReserves: [],
    weaponCount: 3,
    handicapEnabled: true,
    hardcoreMode: false,
    muted: false,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('hcw_settings_v3');
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      lang: ['de', 'en', 'fr', 'es', 'ru'].includes(parsed.lang) ? parsed.lang : 'de',
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      offDlcs: Array.isArray(parsed.offDlcs) ? parsed.offDlcs : DEFAULT_OFF_DLCS,
      customReserves: Array.isArray(parsed.customReserves) ? parsed.customReserves : [],
      weaponCount:
        Number.isInteger(parsed.weaponCount) && parsed.weaponCount >= 2 && parsed.weaponCount <= 6
          ? parsed.weaponCount
          : 3,
      handicapEnabled: typeof parsed.handicapEnabled === 'boolean' ? parsed.handicapEnabled : true,
      hardcoreMode: Boolean(parsed.hardcoreMode),
      muted: Boolean(parsed.muted),
    };
  } catch {
    return defaults;
  }
}

function loadKills(): KillCountsMap {
  try {
    const raw = localStorage.getItem(KILLS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed ? parsed : {};
  } catch {
    return {};
  }
}

function emptyRun(): RunState {
  return {
    reserve: null,
    weapons: [],
    replacements: {},
    replacedIndices: [],
    skippedClasses: [],
    sidearm: null,
    challenge: null,
    challengeId: null,
    handicap: '',
  };
}

function buildStrip(pool: WheelItem[], winner: WheelItem, total = 44, winnerIdx = 34): WheelItem[] {
  const out: WheelItem[] = [];
  for (let i = 0; i < total; i++) {
    out.push(i === winnerIdx ? winner : pool[Math.floor(Math.random() * pool.length)]);
  }
  return out;
}

export default function App() {
  const initial = useMemo(() => loadSettings(), []);
  const parsedUrlBingo = useMemo(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const seed = sp.get('bingo');
      if (!seed) return null;
      const d = sp.get('d');
      const c = sp.get('c');
      const f = sp.get('f');
      return {
        seed: seed.toUpperCase().slice(0, 24),
        diff: (['all', 'easy', 'medium', 'hard'].includes(d || '') ? d : 'all') as 'all' | BingoDifficulty,
        cat: (['all', 'trophy', 'distance', 'weapon', 'species', 'stealth', 'tactical'].includes(c || '') ? c : 'all') as 'all' | BingoCategory,
        freeCenter: f !== '0',
      };
    } catch {
      return null;
    }
  }, []);
  const parsedUrlBingoRoom = useMemo(() => {
    try {
      const val = new URLSearchParams(window.location.search).get('bingoRoom');
      return val ? val.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24) : null;
    } catch {
      return null;
    }
  }, []);
  const parsedUrlRogueRoom = useMemo(() => {
    try {
      const val = new URLSearchParams(window.location.search).get('rogueRoom');
      return val ? val.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24) : null;
    } catch {
      return null;
    }
  }, []);
  const [urlBingoSeed, setUrlBingoSeed] = useState(parsedUrlBingo);
  const [urlBingoRoom, setUrlBingoRoom] = useState<string | null>(parsedUrlBingoRoom);
  const [urlRogueRoom, setUrlRogueRoom] = useState<string | null>(parsedUrlRogueRoom);
  const [view, setView] = useState<ViewMode>(
    parsedUrlBingo || parsedUrlBingoRoom ? 'bingo' : parsedUrlRogueRoom ? 'roguelike' : 'wheel'
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lang, setLang] = useState<Lang>(initial.lang);
  const [theme, setTheme] = useState<'dark' | 'light'>(initial.theme);
  const [offDlcs, setOffDlcs] = useState<Set<string>>(() => new Set(initial.offDlcs));
  const [customReserves, setCustomReserves] = useState<Reserve[]>(initial.customReserves);
  const [weaponCount, setWeaponCount] = useState<number>(initial.weaponCount);
  const [handicapEnabled, setHandicapEnabled] = useState<boolean>(initial.handicapEnabled);
  const [hardcoreMode, setHardcoreMode] = useState<boolean>(initial.hardcoreMode);
  const [muted, setMuted] = useState<boolean>(initial.muted);

  const [profile, setProfile] = useState<HunterProfile | null>(() => loadHunterProfile());
  const [speedruns, setSpeedruns] = useState<SpeedrunEntry[]>(() => loadSpeedrunEntries());

  const [killCounts, setKillCounts] = useState<KillCountsMap>(() => loadKills());
  const [killUndoStack, setKillUndoStack] = useState<KillCountsMap[]>([]);

  const initialMythic = useMemo(() => loadMythic(), []);
  const [mythic, setMythic] = useState<MythicState>(initialMythic.state);
  const [testTokenBanner, setTestTokenBanner] = useState<boolean>(initialMythic.grantedTestToken);
  const [challengeClaimed, setChallengeClaimed] = useState(false);
  const [mythicFeedback, setMythicFeedback] = useState('');
  const [stagOverlayOpen, setStagOverlayOpen] = useState(false);
  const [stagOverlayPreview, setStagOverlayPreview] = useState(false);
  const [inventoryTokenActive, setInventoryTokenActive] = useState(false);
  const [redeemToast, setRedeemToast] = useState('');

  const [run, setRun] = useState<RunState>(emptyRun);
  const [spinning, setSpinning] = useState(false);
  const [autoRolling, setAutoRolling] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const [customImages, setCustomImages] = useState<Record<string, CustomImageRecord>>({});
  const [wikiCache, setWikiCache] = useState<Record<string, WikiCacheEntry>>(() => loadWikiCache());
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiProgress, setWikiProgress] = useState<{ done: number; total: number } | null>(null);
  const [wikiFeedback, setWikiFeedback] = useState('');

  const wheelRef = useRef<WheelCarouselHandle | null>(null);
  const autoAbortRef = useRef(false);
  const runRef = useRef<RunState>(run);
  runRef.current = run;
  const busyRef = useRef(false);

  const t = TRANSLATIONS[lang];
  const x = EXTRA_I18N[lang];
  const a = APP_I18N[lang];
  const m = MODES_I18N[lang];
  const effectiveWeaponCount = hardcoreMode ? 1 : weaponCount;

  const allChallenges = useMemo(
    () => (hardcoreMode ? a.hardcoreChallenges.map((c) => c.text) : [...x.epicChallenges, ...t.challenges]),
    [hardcoreMode, a.hardcoreChallenges, x.epicChallenges, t.challenges]
  );

  // Sync html dark class, Hardcore mode attribute, lang, and PWA theme-color
  useEffect(() => {
    document.documentElement.classList.toggle('dark', hardcoreMode || theme === 'dark');
    if (hardcoreMode) {
      document.documentElement.setAttribute('data-mode', 'hardcore');
    } else {
      document.documentElement.removeAttribute('data-mode');
    }
    document.documentElement.lang = lang;
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', hardcoreMode ? '#120608' : theme === 'dark' ? '#0d120e' : '#efeae0');
    }
  }, [theme, lang, hardcoreMode]);

  // Sync sound engine mute state
  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  // Persist user settings
  useEffect(() => {
    try {
      const payload: PersistedSettings = {
        lang,
        theme,
        offDlcs: [...offDlcs],
        customReserves,
        weaponCount,
        handicapEnabled,
        hardcoreMode,
        muted,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [lang, theme, offDlcs, customReserves, weaponCount, handicapEnabled, hardcoreMode, muted]);

  useEffect(() => {
    saveHunterProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveSpeedrunEntries(speedruns);
  }, [speedruns]);

  // Persist kill counter
  useEffect(() => {
    try {
      localStorage.setItem(KILLS_KEY, JSON.stringify(killCounts));
    } catch {
      // ignore
    }
  }, [killCounts]);

  // Persist mythic token state
  useEffect(() => {
    try {
      localStorage.setItem(MYTHIC_KEY, JSON.stringify(mythic));
    } catch {
      // ignore
    }
  }, [mythic]);

  // Safety gate: never leave token selector activated if user runs out of tokens
  useEffect(() => {
    if (mythic.tokens <= 0 && inventoryTokenActive) {
      setInventoryTokenActive(false);
    }
  }, [mythic.tokens, inventoryTokenActive]);

  // Load IndexedDB custom images on mount
  useEffect(() => {
    loadAllCustomImages().then((loaded) => setCustomImages(loaded));
  }, []);

  const allReserves = useMemo(
    () => [...BASE_RESERVES, ...customReserves],
    [customReserves]
  );

  const activeReserves = useMemo(
    () => allReserves.filter((r) => !r.dlcKey || !offDlcs.has(r.dlcKey)),
    [allReserves, offDlcs]
  );

  const activeWeapons = useMemo(
    () => WEAPONS.filter((w) => !w.dlcKey || !offDlcs.has(w.dlcKey)),
    [offDlcs]
  );

  const loadIdleWheel = useCallback(() => {
    const pool = activeReserves.length > 0 ? activeReserves : allReserves;
    const strip: WheelItem[] = Array.from({ length: 14 }, (_, i) => ({
      kind: 'reserve' as const,
      data: pool[i % pool.length],
    }));
    wheelRef.current?.setIdleStrip(strip);
  }, [activeReserves, allReserves]);

  useEffect(() => {
    if (view === 'wheel' && !run.reserve && !run.weapons.length) {
      loadIdleWheel();
    }
  }, [view, activeReserves.length, loadIdleWheel, run.reserve, run.weapons.length]);

  // Lightweight background wiki thumbnail fetch only for items missing both cache and built-in official URLs
  useEffect(() => {
    const names = [...BASE_RESERVES.map((r) => r.name), ...WEAPONS.map((w) => w.name)];
    const needsFetch = names.some((n) => {
      const sl = slugify(n);
      return !wikiCache[sl]?.url && !DEFAULT_WIKI_IMAGES[sl];
    });
    if (!needsFetch) return;
    let cancelled = false;
    setWikiLoading(true);
    fetchWikiImagesBatch(
      names,
      wikiCache,
      (updated, done, total) => {
        if (cancelled) return;
        setWikiCache(updated);
        setWikiProgress({ done, total });
      },
      { forceMissingOnly: true }
    ).finally(() => {
      if (!cancelled) {
        setWikiLoading(false);
        setWikiProgress(null);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFetchWikiAll = async () => {
    if (wikiLoading) return;
    setWikiFeedback('');
    const names = [...allReserves.map((r) => r.name), ...WEAPONS.map((w) => w.name)];
    setWikiLoading(true);
    setWikiProgress({ done: 0, total: names.length });
    const result = await fetchWikiImagesBatch(names, wikiCache, (updated, done, total) => {
      setWikiCache(updated);
      setWikiProgress({ done, total });
    });
    setWikiCache(result);
    setWikiLoading(false);
    setWikiProgress(null);
  };

  const handleRetryMissingWiki = async () => {
    if (wikiLoading) return;
    setWikiFeedback('');
    const names = [...allReserves.map((r) => r.name), ...WEAPONS.map((w) => w.name)];
    setWikiLoading(true);
    setWikiProgress({ done: 0, total: names.length });
    const res = await retryMissingWikiImages(names, wikiCache, (updated, done, total) => {
      setWikiCache(updated);
      setWikiProgress({ done, total });
    });
    setWikiCache(res.cache);
    setWikiLoading(false);
    setWikiProgress(null);
    setWikiFeedback(x.wikiRetryResult(res.found, res.remaining));
  };

  const handleResetWikiCache = () => {
    clearWikiCache();
    setWikiCache({});
    setWikiFeedback('');
  };

  const handleReset = useCallback(() => {
    autoAbortRef.current = true;
    setAutoRolling(false);
    wheelRef.current?.cancelSpin();
    busyRef.current = false;
    setSpinning(false);
    setStatusMessage('');
    setChallengeClaimed(false);
    setMythicFeedback('');
    const blank = emptyRun();
    runRef.current = blank;
    setRun(blank);
    loadIdleWheel();
  }, [loadIdleWheel]);

  const getUncoveredClasses = (state: RunState): number[] => {
    if (!state.reserve) return [];
    const rClasses = getReserveClasses(state.reserve);
    const cov = new Set<number>();
    state.weapons.forEach((w) => {
      rClasses.forEach((c) => {
        if (weaponCoversClass(w, c)) cov.add(c);
      });
    });
    return rClasses.filter((c) => !cov.has(c) && !state.skippedClasses.includes(c));
  };

  const getAvailablePool = (state: RunState): Weapon[] =>
    activeWeapons.filter((w) => !state.weapons.includes(w) && state.sidearm !== w);

  const runSingleStep = async (opts?: { durationMs?: number }): Promise<boolean> => {
    if (busyRef.current || !wheelRef.current) return false;
    busyRef.current = true;
    setSpinning(true);
    soundEngine.ensureContext();
    setStatusMessage('');

    try {
      const cur = runRef.current;

      // Step 1: Reserve
      if (!cur.reserve) {
        if (activeReserves.length === 0) {
          setStatusMessage(t.noReserveOwned);
          return false;
        }
        const winner = activeReserves[Math.floor(Math.random() * activeReserves.length)];
        const strip = buildStrip(
          activeReserves.map((data) => ({ kind: 'reserve', data })),
          { kind: 'reserve', data: winner }
        );
        const ok = await wheelRef.current.spinTo(strip, 34, opts);
        if (!ok) return false;
        soundEngine.playFlagshipCall(winner.callId);
        const next: RunState = { ...cur, reserve: winner };
        runRef.current = next;
        setRun(next);
        return true;
      }

      // Step 2: Roll weapon slots up to effectiveWeaponCount (1 in Hardcore Mode!)
      if (cur.weapons.length < effectiveWeaponCount) {
        const pool = getAvailablePool(cur);
        if (pool.length === 0) {
          setStatusMessage(t.noWeaponPool);
          return false;
        }
        const winner = pool[Math.floor(Math.random() * pool.length)];
        const strip = buildStrip(
          pool.map((data) => ({ kind: 'weapon', data })),
          { kind: 'weapon', data: winner }
        );
        const ok = await wheelRef.current.spinTo(strip, 34, opts);
        if (!ok) return false;
        soundEngine.playWeaponSound(winner);
        const next: RunState = { ...cur, weapons: [...cur.weapons, winner] };
        runRef.current = next;
        setRun(next);
        return true;
      }

      // Step 3: SMART REPLACEMENT for missing classes (skipped in Hardcore Mode — strictly 1 weapon!)
      if (!hardcoreMode) {
        let unc = getUncoveredClasses(cur);
        let skipped = [...cur.skippedClasses];
        const rClasses = getReserveClasses(cur.reserve);

        while (unc.length > 0) {
          const targetCls = unc[0];
          const pool = getAvailablePool(cur);
          const coveringPool = pool.filter((w) => weaponCoversClass(w, targetCls));
          if (coveringPool.length === 0) {
            skipped = [...skipped, targetCls];
            const updatedSkip: RunState = { ...cur, skippedClasses: skipped };
            runRef.current = updatedSkip;
            setRun(updatedSkip);
            unc = unc.slice(1);
            continue;
          }

          const replaceIdx = findBestReplacementIndex(
            cur.weapons,
            rClasses,
            targetCls,
            pool,
            new Set(cur.replacedIndices)
          );
          const oldWeapon = cur.weapons[replaceIdx];
          const remaining = cur.weapons.filter((_, i) => i !== replaceIdx);
          const smartPool = getSmartReplacementPool(pool, unc, oldWeapon, remaining, rClasses);
          const chosenPool = smartPool.length > 0 ? smartPool : coveringPool;
          const winner = chosenPool[Math.floor(Math.random() * chosenPool.length)];

          const visualPool = coveringPool.length >= 4 ? coveringPool : pool;
          const strip = buildStrip(
            visualPool.map((data) => ({ kind: 'weapon', data })),
            { kind: 'weapon', data: winner }
          );
          const ok = await wheelRef.current.spinTo(strip, 34, opts);
          if (!ok) return false;
          soundEngine.playSwapBoltSound();
          setTimeout(() => soundEngine.playWeaponSound(winner), 380);

          const nextWeapons = [...cur.weapons];
          nextWeapons[replaceIdx] = winner;
          const next: RunState = {
            ...cur,
            skippedClasses: skipped,
            weapons: nextWeapons,
            replacedIndices: cur.replacedIndices.includes(replaceIdx)
              ? cur.replacedIndices
              : [...cur.replacedIndices, replaceIdx],
            replacements: {
              ...cur.replacements,
              [replaceIdx]: {
                from: oldWeapon.name,
                to: winner.name,
                reasonClass: targetCls,
              },
            },
          };
          runRef.current = next;
          setRun(next);
          return true;
        }
      }

      // Step 4: Bonus Sidearm (skipped in Hardcore Mode — strictly 1 weapon!)
      if (!hardcoreMode && !cur.sidearm) {
        const sidePool = getAvailablePool(cur).filter((w) => 'HSBA'.includes(w.type));
        if (sidePool.length > 0) {
          const winner = sidePool[Math.floor(Math.random() * sidePool.length)];
          const strip = buildStrip(
            sidePool.map((data) => ({ kind: 'weapon', data })),
            { kind: 'weapon', data: winner }
          );
          const ok = await wheelRef.current.spinTo(strip, 34, opts);
          if (!ok) return false;
          soundEngine.playWeaponSound(winner);
          const next: RunState = { ...cur, sidearm: winner };
          runRef.current = next;
          setRun(next);
          return true;
        } else {
          setStatusMessage(t.noSidearmPool);
        }
      }

      // Step 5: Challenge (+ optional Handicap)
      if (!cur.challenge) {
        const winnerIdx = Math.floor(Math.random() * allChallenges.length);
        const winner = allChallenges[winnerIdx];
        const challengeId = hardcoreMode
          ? a.hardcoreChallenges[winnerIdx]?.id || `hc_${winnerIdx}`
          : `std_${winnerIdx}`;
        const hc = handicapEnabled
          ? t.handicaps[Math.floor(Math.random() * t.handicaps.length)]
          : '';
        const strip = buildStrip(
          allChallenges.map((text) => ({ kind: 'challenge', text })),
          { kind: 'challenge', text: winner }
        );
        const ok = await wheelRef.current.spinTo(strip, 34, opts);
        if (!ok) return false;
        soundEngine.playLockChime('challenge');
        const next: RunState = { ...cur, challenge: winner, challengeId, handicap: hc };
        runRef.current = next;
        setRun(next);
        return false;
      }

      return false;
    } finally {
      busyRef.current = false;
      setSpinning(false);
    }
  };

  const handleQuickRollAll = async () => {
    if (autoRolling) {
      autoAbortRef.current = true;
      setAutoRolling(false);
      wheelRef.current?.cancelSpin();
      return;
    }
    soundEngine.ensureContext();
    autoAbortRef.current = false;
    setAutoRolling(true);

    if (runRef.current.challenge) {
      setChallengeClaimed(false);
      setMythicFeedback('');
      const blank = emptyRun();
      runRef.current = blank;
      setRun(blank);
      await new Promise((r) => setTimeout(r, 80));
    }

    let safety = 0;
    while (!autoAbortRef.current && safety < 24) {
      safety++;
      const more = await runSingleStep({ durationMs: 1350 });
      if (!more || runRef.current.challenge) break;
      await new Promise((r) => setTimeout(r, 480));
    }

    setAutoRolling(false);
    autoAbortRef.current = false;
  };

  const nextInfo = useMemo(() => {
    if (!run.reserve) return { label: t.spinReserve, step: 0, isReset: false };
    if (run.weapons.length < effectiveWeaponCount) {
      return {
        label: t.spinWeapon(run.weapons.length + 1, effectiveWeaponCount),
        step: 1,
        isReset: false,
      };
    }
    if (!hardcoreMode) {
      const unc = getUncoveredClasses(run);
      const fixable = unc.find((cls) =>
        getAvailablePool(run).some((w) => weaponCoversClass(w, cls))
      );
      if (fixable !== undefined) {
        return { label: t.replaceClass(fixable), step: 2, isReset: false };
      }
      if (!run.sidearm) return { label: t.spinSidearm, step: 3, isReset: false };
    }
    if (!run.challenge) return { label: t.spinChallenge, step: hardcoreMode ? 2 : 4, isReset: false };
    return { label: t.newRound, step: hardcoreMode ? 3 : 5, isReset: true };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, effectiveWeaponCount, hardcoreMode, t, activeWeapons]);

  const handleToggleDlc = (key: string) => {
    setOffDlcs((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    handleReset();
  };

  const handleBulkUpload = async (files: FileList | File[]) => {
    const allItems = [...allReserves, ...WEAPONS];
    let ok = 0;
    const bad: string[] = [];
    const updates: Record<string, CustomImageRecord> = {};

    for (const file of Array.from(files)) {
      const cleaned = slugify(file.name.replace(/\.[^.]+$/, ''));
      const exactMatches = allItems
        .filter((item) => cleaned.includes(slugify(item.name)))
        .sort((a, b) => slugify(b.name).length - slugify(a.name).length);
      const matched =
        exactMatches[0] ||
        (cleaned.length > 4
          ? allItems.find((item) => slugify(item.name).includes(cleaned))
          : undefined);
      if (!matched) {
        bad.push(file.name);
        continue;
      }
      const key = slugify(matched.name);
      const url = await saveCustomImageBlob(key, file);
      updates[key] = { url, source: 'blob' };
      ok++;
    }
    if (Object.keys(updates).length > 0) {
      setCustomImages((prev) => ({ ...prev, ...updates }));
    }
    return { ok, bad };
  };

  const handleUpdateKill = (animalId: string, tier: KillTier, delta: number) => {
    setKillUndoStack((prev) => [...prev.slice(-19), killCounts]);
    setKillCounts((prev) => {
      const cur = prev[animalId] || { normal: 0, diamond: 0, superRare: 0, greatOne: 0 };
      const nextVal = Math.max(0, cur[tier] + delta);
      return {
        ...prev,
        [animalId]: {
          ...cur,
          [tier]: nextVal,
        },
      };
    });
  };

  const handleUndoKill = () => {
    setKillUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setKillCounts(last);
      return prev.slice(0, -1);
    });
  };

  const handleCompleteChallenge = () => {
    if (challengeClaimed || !run.challenge) return;
    setChallengeClaimed(true);
    const currentChance = getMythicChancePct(mythic.bonusMilliPct);
    const roll = Math.random() * 100;
    const won = roll < currentChance;

    if (won) {
      setMythic((prev) => ({
        tokens: prev.tokens + 1,
        bonusMilliPct: 0,
        totalCompleted: prev.totalCompleted + 1,
        totalTokensWon: prev.totalTokensWon + 1,
      }));
      setMythicFeedback(hardcoreMode ? x.mythicBoarRollWin : x.mythicRollWin);
      setStagOverlayPreview(false);
      setStagOverlayOpen(true);
    } else {
      const step = hardcoreMode ? HARDCORE_STEP_MILLI_PCT : NORMAL_STEP_MILLI_PCT;
      const nextBonus = Math.min(MAX_BONUS_MILLI_PCT, mythic.bonusMilliPct + step);
      const nextChanceText = formatChance(getMythicChancePct(nextBonus), lang);
      setMythic((prev) => ({
        ...prev,
        bonusMilliPct: nextBonus,
        totalCompleted: prev.totalCompleted + 1,
      }));
      setMythicFeedback(
        hardcoreMode ? x.mythicBoarRollMiss(nextChanceText) : x.mythicRollMiss(nextChanceText)
      );
      soundEngine.ensureContext();
      soundEngine.playLockChime('reserve');
    }
  };

  const handleRedeemToken = (
    weapon: Weapon,
    target: { kind: 'slot'; index: number } | { kind: 'sidearm' }
  ) => {
    if (mythic.tokens <= 0 || !inventoryTokenActive) return;
    setMythic((prev) => ({ ...prev, tokens: Math.max(0, prev.tokens - 1) }));
    setRun((prev) => {
      if (target.kind === 'slot' && target.index >= 0 && target.index < prev.weapons.length) {
        const old = prev.weapons[target.index];
        const nextWeapons = [...prev.weapons];
        nextWeapons[target.index] = weapon;
        const next: RunState = {
          ...prev,
          weapons: nextWeapons,
          replacements: {
            ...prev.replacements,
            [target.index]: { from: `${old.name} (${x.mythicTitle})`, to: weapon.name, reasonClass: 0 },
          },
        };
        runRef.current = next;
        return next;
      }
      const next: RunState = { ...prev, sidearm: weapon };
      runRef.current = next;
      return next;
    });
    setInventoryTokenActive(false);
    setView('wheel');
    setRedeemToast(x.invRedeemedToast(weapon.name));
    window.setTimeout(() => setRedeemToast(''), 4500);
  };

  const handleSaveSpeedrun = (elapsedMs: number): { isPb: boolean } => {
    const hunterName = profile?.name || a.authGuestLabel;
    const mode: 'normal' | 'hardcore' = hardcoreMode ? 'hardcore' : 'normal';
    const cId = run.challengeId || `${mode}_${slugify(run.challenge || 'run').slice(0, 24)}`;
    const prevBest = speedruns
      .filter((e) => e.hunter.toLowerCase() === hunterName.toLowerCase() && e.mode === mode && e.challengeId === cId)
      .reduce<number | null>((min, e) => (min === null || e.elapsedMs < min ? e.elapsedMs : min), null);
    const entry: SpeedrunEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      hunter: hunterName,
      mode,
      reserveId: run.reserve?.id || 'custom',
      reserveName: run.reserve?.name || '—',
      challengeId: cId,
      challengeText: `${t.challengePrefix} ${run.challenge || ''}.`,
      weapons: [...run.weapons.map((w) => w.name), ...(run.sidearm ? [run.sidearm.name] : [])],
      elapsedMs: Math.round(elapsedMs),
      createdAt: Date.now(),
    };
    setSpeedruns((prev) => [entry, ...prev].sort((m, n) => m.elapsedMs - n.elapsedMs).slice(0, 300));
    soundEngine.ensureContext();
    soundEngine.playLockChime('challenge');
    return { isPb: prevBest === null || entry.elapsedMs < prevBest };
  };

  const handleToggleHardcore = () => {
    setHardcoreMode((prev) => !prev);
    handleReset();
  };

  const navigateTo = (key: ViewMode) => {
    if (key !== 'wheel') {
      wheelRef.current?.cancelSpin();
      busyRef.current = false;
      setSpinning(false);
    }
    if (key !== 'inventory') {
      setInventoryTokenActive(false);
    }
    setView(key);
  };

  const navItems: Array<{ key: ViewMode; label: string; icon: React.ReactNode; badge?: string | number }> = [
    { key: 'dashboard', label: x.navDashboard, icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'wheel', label: t.navWheel, icon: <Dices className="h-4 w-4" /> },
    { key: 'bingo', label: m.navBingo, icon: <Grid3x3 className="h-4 w-4" />, badge: m.bingoNavBadge },
    { key: 'roguelike', label: m.navRoguelike, icon: <Skull className="h-4 w-4" />, badge: m.rogueNavBadge },
    {
      key: 'inventory',
      label: x.navInventory,
      icon: <Backpack className="h-4 w-4" />,
      badge: mythic.tokens > 0 ? mythic.tokens : undefined,
    },
    { key: 'species', label: x.navSpecies, icon: <BookOpen className="h-4 w-4" />, badge: SPECIES_GUIDE.length },
    { key: 'kills', label: x.navKills, icon: <Crosshair className="h-4 w-4" /> },
    { key: 'leaderboard', label: a.navLeaderboard, icon: <Trophy className="h-4 w-4" />, badge: speedruns.length || undefined },
    { key: 'armory', label: t.navArmory, icon: <Package className="h-4 w-4" />, badge: WEAPONS.length },
    { key: 'images', label: t.navImages, icon: <ImageIcon className="h-4 w-4" /> },
  ];

  const steps = hardcoreMode
    ? [t.stepReserve, `1 ${t.stepWeapons}`, t.stepChallenge]
    : [t.stepReserve, t.stepWeapons, t.stepBalance, t.stepSidearm, t.stepChallenge];

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] transition-colors duration-300">
      {/* Subtle pulsing crimson edge vignette when Hardcore Mode is active */}
      {hardcoreMode && (
        <div
          aria-hidden="true"
          className="hardcore-ember-vignette pointer-events-none fixed inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,transparent_54%,rgba(130,10,18,0.42)_100%)]"
        />
      )}

      {/* Clean App Top Bar with Unified Left Hamburger Drawer Trigger */}
      <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--canvas)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={x.openMenuLabel}
              aria-expanded={drawerOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--brass)]/55 hover:bg-[var(--surface-hover)]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="font-display flex items-center gap-1.5 truncate text-xl font-bold tracking-tight text-[var(--ink)] whitespace-nowrap sm:text-2xl"
            >
              <span>
                theHunter <span className="text-[var(--brass)]">{t.appSubtitle}</span>
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleHardcore}
              aria-pressed={hardcoreMode}
              title={a.hardcoreRuleHint}
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs font-bold transition-all whitespace-nowrap ${
                hardcoreMode
                  ? 'border-[#ef3f49] bg-[#d42630] text-white shadow-[0_0_16px_rgba(212,38,48,0.55)]'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[#d42630]/60 hover:text-[#ef4b54]'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{a.hardcoreToggle}</span>
            </button>

            <PWAInstallButton a={a} closeLabel={x.closeBtn} />

            <AuthBar
              profile={profile}
              a={a}
              closeLabel={x.closeBtn}
              onSignIn={(name) => setProfile({ name, signedInAt: Date.now() })}
              onSignOut={() => setProfile(null)}
            />

            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              aria-label="Language"
              className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-1.5 py-1.5 text-xs font-semibold text-[var(--ink)] uppercase"
            >
              <option value="de">DE</option>
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="es">ES</option>
              <option value="ru">RU</option>
            </select>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title={muted ? t.soundOff : t.soundOn}
              aria-label={muted ? t.soundOff : t.soundOn}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[var(--ink-muted)]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[var(--brass)]" />
              )}
            </button>

            {!hardcoreMode && (
              <button
                type="button"
                onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
                title={theme === 'dark' ? t.themeLight : t.themeDark}
                aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)]"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
        {view === 'dashboard' && (
          <DashboardPanel
            t={t}
            x={x}
            m={m}
            hardcoreMode={hardcoreMode}
            killCounts={killCounts}
            mythicTokens={mythic.tokens}
            mythicChanceText={formatChance(getMythicChancePct(mythic.bonusMilliPct), lang)}
            mythicCompleted={mythic.totalCompleted}
            speedruns={speedruns}
            ownedReservesCount={allReserves.filter((r) => !r.dlcKey || !offDlcs.has(r.dlcKey)).length}
            totalReservesCount={allReserves.length}
            activeWeaponsCount={WEAPONS.filter((w) => !w.dlcKey || !offDlcs.has(w.dlcKey)).length}
            totalWeaponsCount={WEAPONS.length}
            speciesCount={SPECIES_GUIDE.length}
            onNavigate={(nextView) => navigateTo(nextView)}
            onPreviewStag={() => {
              setStagOverlayPreview(true);
              setStagOverlayOpen(true);
            }}
          />
        )}

        {view === 'bingo' && (
          <BingoPanel
            lang={lang}
            m={m}
            hunterName={profile?.name}
            initialUrlSeed={urlBingoSeed}
            initialUrlRoom={urlBingoRoom}
            onConsumeUrlSeed={() => setUrlBingoSeed(null)}
            onConsumeUrlRoom={() => setUrlBingoRoom(null)}
          />
        )}

        {view === 'roguelike' && (
          <RoguelikePanel
            lang={lang}
            m={m}
            hunterName={profile?.name}
            initialUrlRoom={urlRogueRoom}
            onConsumeUrlRoom={() => setUrlRogueRoom(null)}
          />
        )}

        {view === 'inventory' && (
          <InventoryPanel
            t={t}
            x={x}
            lang={lang}
            hardcoreMode={hardcoreMode}
            mythicTokens={mythic.tokens}
            chancePct={getMythicChancePct(mythic.bonusMilliPct)}
            chanceText={formatChance(getMythicChancePct(mythic.bonusMilliPct), lang)}
            maxChancePct={MAX_CHANCE_PCT}
            normalStepText={formatChance(NORMAL_STEP_MILLI_PCT / 1000, lang)}
            hardcoreStepText={formatChance(HARDCORE_STEP_MILLI_PCT / 1000, lang)}
            totalCompleted={mythic.totalCompleted}
            totalTokensWon={mythic.totalTokensWon}
            tokenActivated={inventoryTokenActive}
            testTokenBanner={testTokenBanner}
            reserve={run.reserve}
            equippedWeapons={run.weapons}
            sidearm={run.sidearm}
            customImages={customImages}
            wikiCache={wikiCache}
            onActivateToken={() => {
              if (mythic.tokens > 0) setInventoryTokenActive(true);
            }}
            onDeactivateToken={() => setInventoryTokenActive(false)}
            onRedeemWeapon={handleRedeemToken}
            onDismissTestBanner={() => setTestTokenBanner(false)}
            onGoToWheel={() => navigateTo('wheel')}
          />
        )}

        {view === 'species' && (
          <SpeciesGuidePanel
            lang={lang}
            x={x}
            classShortLabel={t.classShort}
          />
        )}

        {view === 'wheel' && (
          <div className="space-y-8">
            {/* Prominent photorealistic Antler Crest banner when Hardcore Mode is active */}
            {hardcoreMode && (
              <div className="relative overflow-hidden rounded-2xl border border-[#d42630]/55 bg-[#120608] px-4 py-4 text-center shadow-[0_18px_50px_-15px_rgba(212,38,48,0.45)] sm:py-5">
                <img
                  src={hardcoreAntlerCrestImg}
                  alt=""
                  aria-hidden="true"
                  className="hardcore-antler-glow stag-photo-mask pointer-events-none mx-auto h-36 w-auto max-w-full object-contain mix-blend-screen sm:h-44"
                />
                <p className="font-display -mt-2 text-2xl font-bold tracking-[0.14em] text-[#ffecec] uppercase sm:text-3xl">
                  {a.hardcoreActiveBadge}
                </p>
                <p className="mt-1 text-xs font-medium text-[#d8a6a4] sm:text-sm">
                  {a.hardcoreRuleHint}
                </p>
              </div>
            )}

            <section
              className={`relative overflow-hidden rounded-2xl border p-5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.65)] sm:p-7 ${
                hardcoreMode
                  ? 'border-[#d42630]/55 bg-[#150709]'
                  : 'border-[var(--line)] bg-[#0f1511]'
              }`}
            >
              <img
                src={hardcoreMode ? hardcoreAntlerCrestImg : HERO_BACKDROP}
                alt=""
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
                  hardcoreMode ? 'opacity-20 mix-blend-screen' : 'opacity-35'
                }`}
              />
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${
                  hardcoreMode
                    ? 'from-[#1a0608]/80 via-[#120507]/62 to-[#120507]/94'
                    : 'from-[#0d120e]/75 via-[#0d120e]/55 to-[#0d120e]/92'
                }`}
              />

              <div className="relative z-10 space-y-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
                    {steps.map((label, i) => {
                      const done = i < nextInfo.step;
                      const current = i === nextInfo.step;
                      return (
                        <React.Fragment key={label}>
                          {i > 0 && (
                            <span aria-hidden="true" className="text-[#69736b]">
                              ·
                            </span>
                          )}
                          <span
                            className={
                              current
                                ? 'font-semibold text-[var(--brass)]'
                                : done
                                  ? 'text-[#e8e4da]'
                                  : 'text-[#879189]'
                            }
                          >
                            {i + 1}. {label}
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#d6d2c8]">
                    <label className="inline-flex items-center gap-2 whitespace-nowrap">
                      <span>{t.weaponsCountLabel}</span>
                      {hardcoreMode ? (
                        <span className="font-mono-tab rounded border border-[#d42630]/60 bg-[#2a0c10] px-2 py-1 text-xs font-bold text-[#ff888e]">
                          {a.hardcoreWeaponLocked}
                        </span>
                      ) : (
                        <select
                          value={weaponCount}
                          disabled={spinning || autoRolling}
                          onChange={(e) => setWeaponCount(Number(e.target.value))}
                          className="font-mono-tab rounded border border-white/15 bg-[#151c17] px-2 py-1 text-xs font-semibold text-[#ece7dc]"
                        >
                          {[2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      )}
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={handicapEnabled}
                        onChange={(e) => setHandicapEnabled(e.target.checked)}
                        className="h-4 w-4 accent-[var(--brass)]"
                      />
                      <span>{t.handicapToggle}</span>
                    </label>
                  </div>
                </div>

                <WheelCarousel
                  ref={wheelRef}
                  customImages={customImages}
                  wikiCache={wikiCache}
                  classShortLabel={t.classShort}
                  fairPlayHint={x.fairPlayHint}
                  lockedLabel={x.lockedSlotLabel}
                  onSpinStateChange={(s) => setSpinning(s)}
                />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    disabled={spinning || autoRolling}
                    onClick={() => {
                      if (nextInfo.isReset) handleReset();
                      else runSingleStep();
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brass)] px-6 py-3.5 text-base font-bold text-[var(--brass-ink)] transition-all duration-150 hover:bg-[var(--brass-bright)] active:scale-[0.99] disabled:opacity-55 whitespace-nowrap"
                  >
                    {nextInfo.isReset ? (
                      <RotateCcw className="h-5 w-5" />
                    ) : (
                      <Dices className="h-5 w-5" />
                    )}
                    {nextInfo.label}
                  </button>

                  <button
                    type="button"
                    disabled={spinning && !autoRolling}
                    onClick={handleQuickRollAll}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      autoRolling
                        ? 'border-[var(--miss)]/60 bg-[var(--miss)]/20 text-[#ffd7d3]'
                        : 'border-white/20 bg-white/10 text-[#f3efe6] hover:bg-white/15'
                    }`}
                  >
                    {autoRolling ? (
                      <>
                        <Square className="h-4 w-4" />
                        {t.stopAutoRoll}
                      </>
                    ) : (
                      <>
                        <FastForward className="h-4 w-4" />
                        {t.quickRollAll}
                      </>
                    )}
                  </button>
                </div>

                {statusMessage && (
                  <p className="text-center text-xs font-medium text-[#f2b3a8]">{statusMessage}</p>
                )}
              </div>
            </section>

            <LoadoutPanel
              t={t}
              x={x}
              a={a}
              hardcoreMode={hardcoreMode}
              onSaveSpeedrun={handleSaveSpeedrun}
              reserve={run.reserve}
              weapons={run.weapons}
              weaponCountTarget={effectiveWeaponCount}
              replacements={run.replacements}
              skippedClasses={run.skippedClasses}
              sidearm={run.sidearm}
              challenge={run.challenge}
              handicap={run.handicap}
              customImages={customImages}
              wikiCache={wikiCache}
              playShotLabel={x.playWeaponShot}
              onReset={handleReset}
              mythicTokens={mythic.tokens}
              mythicChanceText={formatChance(getMythicChancePct(mythic.bonusMilliPct), lang)}
              mythicCompleted={mythic.totalCompleted}
              challengeClaimed={challengeClaimed}
              mythicFeedback={mythicFeedback}
              onCompleteChallenge={handleCompleteChallenge}
              onOpenInventory={() => navigateTo('inventory')}
              onPreviewStag={() => {
                setStagOverlayPreview(true);
                setStagOverlayOpen(true);
              }}
            />
          </div>
        )}

        {view === 'leaderboard' && (
          <LeaderboardPanel
            a={a}
            entries={speedruns}
            profile={profile}
            onDeleteEntry={(id) => setSpeedruns((prev) => prev.filter((e) => e.id !== id))}
            onReplaceEntries={(next) => setSpeedruns(next)}
          />
        )}

        {view === 'kills' && (
          <KillCounterPanel
            lang={lang}
            t={t}
            counts={killCounts}
            onUpdate={handleUpdateKill}
            onUndo={handleUndoKill}
            canUndo={killUndoStack.length > 0}
            onReplaceAll={(next) => {
              setKillUndoStack((prev) => [...prev.slice(-19), killCounts]);
              setKillCounts(next);
            }}
            onResetAll={() => {
              setKillUndoStack((prev) => [...prev.slice(-19), killCounts]);
              setKillCounts({});
            }}
          />
        )}

        {view === 'armory' && (
          <DlcArmoryPanel
            t={t}
            x={x}
            allReserves={allReserves}
            offDlcs={offDlcs}
            onToggleDlc={handleToggleDlc}
            onSetOffDlcs={(next) => {
              setOffDlcs(next);
              handleReset();
            }}
            onAddCustomReserve={(entry) => {
              const id = `custom-${Date.now()}-${slugify(entry.name)}`;
              setCustomReserves((prev) => [...prev, { ...entry, id, dlcKey: '', isCustom: true }]);
            }}
            onRemoveCustomReserve={(id) => {
              setCustomReserves((prev) => prev.filter((r) => r.id !== id));
              handleReset();
            }}
            defaultOffDlcs={DEFAULT_OFF_DLCS}
          />
        )}

        {view === 'images' && (
          <CustomImageManager
            t={t}
            x={x}
            allReserves={allReserves}
            customImages={customImages}
            wikiCache={wikiCache}
            wikiLoading={wikiLoading}
            wikiProgress={wikiProgress}
            wikiFeedback={wikiFeedback}
            onFetchWikiAll={handleFetchWikiAll}
            onRetryMissingWiki={handleRetryMissingWiki}
            onResetWikiCache={handleResetWikiCache}
            onBulkUpload={handleBulkUpload}
            onUploadSingle={async (slug, file) => {
              const url = await saveCustomImageBlob(slug, file);
              setCustomImages((prev) => ({ ...prev, [slug]: { url, source: 'blob' } }));
            }}
            onSaveUrl={async (slug, url) => {
              await saveCustomImageUrl(slug, url);
              setCustomImages((prev) => ({ ...prev, [slug]: { url, source: 'url' } }));
            }}
            onDeleteSingle={async (slug) => {
              await deleteCustomImage(slug);
              setCustomImages((prev) => {
                const next = { ...prev };
                delete next[slug];
                return next;
              });
            }}
            onClearAllCustom={async () => {
              await clearAllCustomImages();
              setCustomImages({});
            }}
          />
        )}
      </main>

      <MythicStagOverlay
        open={stagOverlayOpen}
        isPreview={stagOverlayPreview}
        hardcoreMode={hardcoreMode}
        x={x}
        onClose={() => setStagOverlayOpen(false)}
        onRedeemNow={() => {
          setStagOverlayOpen(false);
          navigateTo('inventory');
        }}
      />

      <SidebarDrawer
        open={drawerOpen}
        activeKey={view}
        items={navItems}
        appTitle="theHunter"
        appSubtitle={t.appSubtitle}
        menuTitle={x.menuTitle}
        closeLabel={x.closeMenuLabel}
        hardcoreMode={hardcoreMode}
        hardcoreLabel={a.hardcoreActiveBadge}
        mythicChanceText={formatChance(getMythicChancePct(mythic.bonusMilliPct), lang)}
        mythicTokens={mythic.tokens}
        mythicChanceLabel={x.mythicChanceLabel}
        mythicTokensLabel={x.mythicTokensLabel}
        onSelect={navigateTo}
        onClose={() => setDrawerOpen(false)}
      />

      {redeemToast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-[100] max-w-sm rounded-xl border border-[var(--brass)]/60 bg-[var(--surface)] px-4 py-3 text-xs font-semibold text-[var(--ink)] shadow-2xl"
        >
          {redeemToast}
        </div>
      )}

      <OfflineIndicator message={a.offlineBanner} />
    </div>
  );
}
