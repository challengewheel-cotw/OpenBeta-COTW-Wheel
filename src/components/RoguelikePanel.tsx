import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Dices,
  Flame,
  Link2,
  Lock,
  LogIn,
  LogOut,
  RotateCcw,
  Search,
  Shield,
  Skull,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { Lang } from '../data/gameData';
import { ModesTranslations } from '../data/modesI18n';
import {
  ROGUELIKE_UPGRADES,
  RogueCategory,
  RogueRarity,
  RogueTaskTemplate,
  RogueUpgrade,
  pickRogueTask,
  rollUpgradeDraft,
} from '../data/roguelikeData';
import { soundEngine } from '../utils/audio';
import { useFirebaseAuth } from '../hooks/useFirebaseAuth';
import {
  RoguePlayerDoc,
  RogueRoomDoc,
  createRogueRoom,
  joinRogueRoom,
  leaveRogueRoom,
  sanitizeDisplayName,
  sanitizeRoomCode,
  subscribeRogueRoom,
  syncRoguePlayerProgress,
  updateRogueRoomStatus,
} from '../utils/multiplayerStore';

const ROGUE_RUN_KEY = 'hcw_roguelike_run_v1';
const ROGUE_SCORES_KEY = 'hcw_roguelike_scores_v1';
const ROGUE_DISCOVERED_KEY = 'hcw_roguelike_discovered_v1';

interface ActiveRogueRun {
  active: boolean;
  gameOver: boolean;
  difficulty: 'standard' | 'brutal';
  stage: number;
  score: number;
  jokers: number;
  shields: number;
  bonusPct: number;
  task: RogueTaskTemplate;
  pickedIds: string[];
  pendingDraft: RogueUpgrade[];
  cause: string;
  shieldMsg: string;
  startedAt: number;
}

export interface RogueScoreEntry {
  id: string;
  difficulty: 'standard' | 'brutal';
  stage: number;
  score: number;
  upgradesCount: number;
  cause: string;
  createdAt: number;
}

const RARITY_COLOR: Record<RogueRarity, string> = {
  common: '#34d399',
  rare: '#60a5fa',
  epic: '#a78bfa',
  legendary: '#e5b864',
};

function loadRun(): ActiveRogueRun | null {
  try {
    const raw = localStorage.getItem(ROGUE_RUN_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return p && typeof p.stage === 'number' ? p : null;
  } catch {
    return null;
  }
}

function loadScores(): RogueScoreEntry[] {
  try {
    const raw = localStorage.getItem(ROGUE_SCORES_KEY);
    if (!raw) return [];
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
}

function loadDiscovered(): string[] {
  try {
    const raw = localStorage.getItem(ROGUE_DISCOVERED_KEY);
    if (!raw) return [];
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
}

interface RoguelikePanelProps {
  lang: Lang;
  m: ModesTranslations;
  hunterName?: string;
  initialUrlRoom?: string | null;
  onConsumeUrlRoom?: () => void;
}

export const RoguelikePanel: React.FC<RoguelikePanelProps> = ({
  lang,
  m,
  hunterName,
  initialUrlRoom,
  onConsumeUrlRoom,
}) => {
  const [tab, setTab] = useState<'run' | 'codex' | 'scores'>('run');
  const [run, setRun] = useState<ActiveRogueRun | null>(loadRun);
  const [scores, setScores] = useState<RogueScoreEntry[]>(loadScores);
  const [discovered, setDiscovered] = useState<string[]>(loadDiscovered);
  const [selectedDiff, setSelectedDiff] = useState<'standard' | 'brutal'>('standard');
  const [showFailMenu, setShowFailMenu] = useState(false);

  // Firebase Live Multiplayer
  const { user, authReady, authBusy, authError, signIn, signOut } = useFirebaseAuth();
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [roomDoc, setRoomDoc] = useState<RogueRoomDoc | null>(null);
  const [roomPlayers, setRoomPlayers] = useState<RoguePlayerDoc[]>([]);
  const [joinInput, setJoinInput] = useState(initialUrlRoom || '');
  const [mpBusy, setMpBusy] = useState(false);
  const [mpError, setMpError] = useState('');
  const [mpToast, setMpToast] = useState('');
  const displayName = sanitizeDisplayName(hunterName || user?.displayName);
  const autoJoinedRef = React.useRef<string | null>(null);

  // Codex filters
  const [codexQ, setCodexQ] = useState('');
  const [codexRarity, setCodexRarity] = useState<'all' | RogueRarity>('all');
  const [codexCat, setCodexCat] = useState<'all' | RogueCategory>('all');

  useEffect(() => {
    try {
      if (run) localStorage.setItem(ROGUE_RUN_KEY, JSON.stringify(run));
      else localStorage.removeItem(ROGUE_RUN_KEY);
    } catch {
      // ignore
    }
  }, [run]);

  useEffect(() => {
    try {
      localStorage.setItem(ROGUE_SCORES_KEY, JSON.stringify(scores));
    } catch {
      // ignore
    }
  }, [scores]);

  useEffect(() => {
    try {
      localStorage.setItem(ROGUE_DISCOVERED_KEY, JSON.stringify(discovered));
    } catch {
      // ignore
    }
  }, [discovered]);

  const discoveredSet = useMemo(() => new Set(discovered), [discovered]);
  const upgradeById = useMemo(
    () => new Map(ROGUELIKE_UPGRADES.map((u) => [u.id, u])),
    []
  );

  const bestStage = useMemo(
    () => scores.reduce((max, s) => Math.max(max, s.stage), 0),
    [scores]
  );
  const bestScore = useMemo(
    () => scores.reduce((max, s) => Math.max(max, s.score), 0),
    [scores]
  );

  const rarityLabels: Record<'all' | RogueRarity, string> = {
    all: m.rogueRarityAll,
    common: m.rogueRarityCommon,
    rare: m.rogueRarityRare,
    epic: m.rogueRarityEpic,
    legendary: m.rogueRarityLegendary,
  };

  const catLabels: Record<'all' | RogueCategory, string> = {
    all: m.rogueCatAll,
    optics: m.rogueCatOptics,
    weapons: m.rogueCatWeapons,
    calls: m.rogueCatCalls,
    mobility: m.rogueCatMobility,
    joker: m.rogueCatJoker,
    tactics: m.rogueCatTactics,
  };

  const showMpToast = (msg: string) => {
    setMpToast(msg);
    window.setTimeout(() => setMpToast(''), 2200);
  };

  const getInitialSnapshot = (r: ActiveRogueRun | null) => ({
    stage: r?.stage || 1,
    score: r?.score || 0,
    jokers: r?.jokers || 0,
    shields: r && r.difficulty === 'brutal' ? 0 : r?.shields || 0,
    bonusPct: r?.bonusPct || 0,
    upgradesCount: r?.pickedIds.length || 0,
    alive: r ? !r.gameOver : true,
    cause: r?.cause || '',
  });

  const pushSync = (nextRun: ActiveRogueRun) => {
    if (!activeRoomId || !user) return;
    void syncRoguePlayerProgress({
      roomId: activeRoomId,
      displayName,
      stage: nextRun.stage,
      score: nextRun.score,
      jokers: nextRun.jokers,
      shields: nextRun.difficulty === 'brutal' ? 0 : nextRun.shields,
      bonusPct: nextRun.bonusPct,
      upgradesCount: nextRun.pickedIds.length,
      alive: !nextRun.gameOver,
      cause: nextRun.cause || '',
    });
  };

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !activeRoomId) return;
    const unsub = subscribeRogueRoom(
      activeRoomId,
      (nextRoom) => {
        setRoomDoc(nextRoom);
        if (!nextRoom) {
          setActiveRoomId(null);
          setRoomPlayers([]);
        }
      },
      (players) => setRoomPlayers(players)
    );
    return unsub;
  }, [authReady, uid, activeRoomId]);

  useEffect(() => {
    if (!initialUrlRoom) return;
    setJoinInput(initialUrlRoom);
    if (authReady && uid && autoJoinedRef.current !== initialUrlRoom) {
      autoJoinedRef.current = initialUrlRoom;
      void handleJoinRoom(initialUrlRoom);
      onConsumeUrlRoom?.();
    }
  }, [initialUrlRoom, authReady, uid]);

  const handleCreateRoom = async () => {
    if (!user) return;
    setMpBusy(true);
    setMpError('');
    try {
      const created = await createRogueRoom({
        difficulty: run?.difficulty || selectedDiff,
        displayName,
        initial: getInitialSnapshot(run),
      });
      setRoomDoc(created);
      setActiveRoomId(created.roomId);
      setJoinInput(created.roomId);
    } catch {
      setMpError(m.mpAuthError);
    } finally {
      setMpBusy(false);
    }
  };

  const handleJoinRoom = async (codeOverride?: string) => {
    if (!user) return;
    const clean = sanitizeRoomCode(codeOverride ?? joinInput);
    if (clean.length < 4) return;
    setMpBusy(true);
    setMpError('');
    try {
      const joined = await joinRogueRoom(clean, displayName, getInitialSnapshot(run));
      if (!joined) {
        setMpError(m.mpRoomNotFound);
        return;
      }
      setSelectedDiff(joined.difficulty);
      setRoomDoc(joined);
      setActiveRoomId(joined.roomId);
      setJoinInput(joined.roomId);
    } catch {
      setMpError(m.mpRoomNotFound);
    } finally {
      setMpBusy(false);
    }
  };

  const handleLeaveRoom = async () => {
    const id = activeRoomId;
    setActiveRoomId(null);
    setRoomDoc(null);
    setRoomPlayers([]);
    if (id && user) {
      try {
        await leaveRogueRoom(id);
      } catch {
        // ignore cleanup error
      }
    }
  };

  const startNewRun = (diff: 'standard' | 'brutal') => {
    soundEngine.ensureContext();
    soundEngine.playLockChime('reserve');
    setShowFailMenu(false);
    const nextRun: ActiveRogueRun = {
      active: true,
      gameOver: false,
      difficulty: diff,
      stage: 1,
      score: 0,
      jokers: 0,
      shields: 0,
      bonusPct: diff === 'brutal' ? 40 : 0,
      task: pickRogueTask(1),
      pickedIds: [],
      pendingDraft: [],
      cause: '',
      shieldMsg: '',
      startedAt: Date.now(),
    };
    setRun(nextRun);
    pushSync(nextRun);
    setTab('run');
  };

  const handleStageCleared = () => {
    if (!run || !run.active || run.gameOver || run.pendingDraft.length > 0) return;
    soundEngine.ensureContext();
    soundEngine.playLockChime('challenge');
    const basePts = 100 + run.stage * 50;
    const gained = Math.round(basePts * (1 + run.bonusPct / 100));
    const draft = rollUpgradeDraft(new Set(run.pickedIds), run.stage + 1, run.difficulty);
    const nextRun: ActiveRogueRun = {
      ...run,
      score: run.score + gained,
      pendingDraft: draft,
      shieldMsg: '',
    };
    setRun(nextRun);
    pushSync(nextRun);
    setShowFailMenu(false);
  };

  const handlePickUpgrade = (up: RogueUpgrade) => {
    if (!run) return;
    soundEngine.ensureContext();
    soundEngine.playLockChime('reserve');
    const nextStage = run.stage + 1;
    setDiscovered((prev) => (prev.includes(up.id) ? prev : [...prev, up.id]));
    const nextRun: ActiveRogueRun = {
      ...run,
      stage: nextStage,
      jokers: run.jokers + (up.jokerDelta || 0),
      shields: run.difficulty === 'brutal' ? 0 : run.shields + (up.shieldDelta || 0),
      bonusPct: run.bonusPct + (up.scoreBonusPct || 0),
      pickedIds: [...run.pickedIds, up.id],
      pendingDraft: [],
      task: pickRogueTask(nextStage, run.task.id),
      shieldMsg: '',
    };
    setRun(nextRun);
    pushSync(nextRun);
  };

  const handleUseJoker = () => {
    if (!run || run.jokers <= 0 || run.pendingDraft.length > 0) return;
    soundEngine.ensureContext();
    soundEngine.playSwapBoltSound();
    const nextRun: ActiveRogueRun = {
      ...run,
      jokers: run.jokers - 1,
      task: pickRogueTask(run.stage, run.task.id),
      shieldMsg: '',
    };
    setRun(nextRun);
    pushSync(nextRun);
  };

  const handleFail = (cause: string) => {
    if (!run || !run.active) return;
    setShowFailMenu(false);

    if (run.difficulty === 'standard' && run.shields > 0) {
      soundEngine.ensureContext();
      soundEngine.playLockChime('reserve');
      const savedRun: ActiveRogueRun = {
        ...run,
        shields: run.shields - 1,
        task: pickRogueTask(run.stage, run.task.id),
        shieldMsg: m.rogueShieldSavedMsg,
      };
      setRun(savedRun);
      pushSync(savedRun);
      return;
    }

    // True Perma-Death
    soundEngine.ensureContext();
    soundEngine.playFlagshipCall('wild_boar');
    const entry: RogueScoreEntry = {
      id: `rg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      difficulty: run.difficulty,
      stage: run.stage,
      score: run.score,
      upgradesCount: run.pickedIds.length,
      cause,
      createdAt: Date.now(),
    };
    setScores((prev) =>
      [entry, ...prev]
        .sort((a, b) => b.score - a.score || b.stage - a.stage)
        .slice(0, 100)
    );
    const deadRun: ActiveRogueRun = {
      ...run,
      active: false,
      gameOver: true,
      pendingDraft: [],
      cause,
      shieldMsg: '',
    };
    setRun(deadRun);
    pushSync(deadRun);
  };

  const filteredCodex = useMemo(() => {
    const q = codexQ.trim().toLowerCase();
    return ROGUELIKE_UPGRADES.filter((u) => {
      if (codexRarity !== 'all' && u.rarity !== codexRarity) return false;
      if (codexCat !== 'all' && u.cat !== codexCat) return false;
      if (!q) return true;
      return (
        u.title[lang].toLowerCase().includes(q) ||
        u.desc[lang].toLowerCase().includes(q)
      );
    });
  }, [codexQ, codexRarity, codexCat, lang]);

  return (
    <section className="space-y-6">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {m.rogueTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{m.rogueDesc}</p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl bg-[var(--surface-alt)] p-1">
          {([
            ['run', m.rogueTabRun],
            ['codex', m.rogueTabCodex],
            ['scores', `${m.rogueTabScores} (${scores.length})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === key
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Multiplayer Lobby (Firebase Firestore) */}
      <div className="space-y-3 rounded-xl border border-[var(--brass)]/40 bg-[var(--surface)] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--brass)]/40 bg-[var(--brass)]/12 text-[var(--brass)]">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold leading-tight text-[var(--ink)]">
                {m.mpTitle}
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                {activeRoomId && roomDoc
                  ? `${m.mpSyncedHint} · ${roomDoc.roomId}`
                  : m.mpSubtitle}
              </p>
            </div>
          </div>

          {!user ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={signIn}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brass)] px-4 py-2 text-xs font-bold text-[var(--brass-ink)] hover:bg-[var(--brass-bright)] disabled:opacity-50 whitespace-nowrap"
            >
              <LogIn className="h-3.5 w-3.5" />
              {m.mpSignInBtn}
            </button>
          ) : !activeRoomId ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={mpBusy}
                onClick={handleCreateRoom}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brass)] px-3.5 py-2 text-xs font-bold text-[var(--brass-ink)] hover:bg-[var(--brass-bright)] disabled:opacity-50 whitespace-nowrap"
              >
                <Users className="h-3.5 w-3.5" />
                {m.mpCreateRoomBtn}
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleJoinRoom();
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                  placeholder={m.mpRoomCodePlaceholder}
                  maxLength={24}
                  className="font-mono-tab w-32 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] uppercase"
                />
                <button
                  type="submit"
                  disabled={mpBusy || joinInput.trim().length < 4}
                  className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] disabled:opacity-40 whitespace-nowrap"
                >
                  {m.mpJoinRoomBtn}
                </button>
              </form>
              <button
                type="button"
                onClick={signOut}
                title={m.mpSignOutBtn}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tab rounded-lg border border-[var(--brass)]/50 bg-[var(--brass)]/14 px-2.5 py-1.5 text-xs font-bold text-[var(--brass)]">
                {activeRoomId}
              </span>
              <span className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                {roomDoc?.status === 'finished'
                  ? m.mpStatusFinished
                  : roomDoc?.status === 'playing'
                    ? m.mpStatusPlaying
                    : m.mpStatusWaiting}
              </span>
              {roomDoc && roomDoc.hostUid === user.uid && roomDoc.status === 'waiting' && (
                <button
                  type="button"
                  onClick={() => void updateRogueRoomStatus(activeRoomId, 'playing')}
                  className="rounded-lg bg-[var(--ok)] px-3 py-1.5 text-xs font-bold text-[#09150d] hover:opacity-90 whitespace-nowrap"
                >
                  {m.mpStartMatchBtn}
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(activeRoomId);
                    showMpToast(m.mpRoomCodeCopied);
                  } catch {
                    showMpToast(activeRoomId);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5" />
                {m.mpCopyRoomCode}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const url = new URL(window.location.href);
                  url.searchParams.set('rogueRoom', activeRoomId);
                  try {
                    await navigator.clipboard.writeText(url.toString());
                    showMpToast(m.mpRoomLinkCopied);
                  } catch {
                    showMpToast(activeRoomId);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] whitespace-nowrap"
              >
                <Link2 className="h-3.5 w-3.5" />
                {m.mpCopyRoomLink}
              </button>
              <button
                type="button"
                onClick={() => void handleLeaveRoom()}
                className="rounded-lg border border-[#d42630]/50 bg-[#d42630]/12 px-2.5 py-1.5 text-xs font-semibold text-[#ff9aa0] hover:bg-[#d42630]/22 whitespace-nowrap"
              >
                {m.mpLeaveRoomBtn}
              </button>
            </div>
          )}
        </div>

        {(mpError || authError) && (
          <p className="text-xs font-semibold text-[#ff8b92]">
            {mpError || m.mpAuthError}
          </p>
        )}

        {activeRoomId && roomPlayers.length > 0 && (
          <div className="overflow-x-auto border-t border-[var(--line)] pt-2.5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] text-[var(--ink-muted)] uppercase">
                  <th className="py-1 pr-2">#</th>
                  <th className="py-1 pr-2">{m.mpPlayersLabel} ({roomPlayers.length})</th>
                  <th className="py-1 pr-2">{m.rogueStageLabel}</th>
                  <th className="py-1 pr-2">{m.rogueScoreLabel}</th>
                  <th className="py-1 pr-2">Perks</th>
                  <th className="py-1 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {roomPlayers.map((p, idx) => (
                  <tr key={p.playerUid} className="border-t border-[var(--line)]/40">
                    <td className="font-mono-tab py-1.5 pr-2 text-[var(--ink-muted)]">{idx + 1}</td>
                    <td className="py-1.5 pr-2 font-semibold text-[var(--ink)]">
                      {p.displayName}
                      {roomDoc?.hostUid === p.playerUid && (
                        <span className="ml-1.5 rounded bg-[var(--brass)]/20 px-1.5 py-0.5 text-[10px] text-[var(--brass)]">
                          {m.mpHostBadge}
                        </span>
                      )}
                      {user?.uid === p.playerUid && (
                        <span className="ml-1.5 rounded bg-[var(--surface-alt)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)]">
                          {m.mpYouBadge}
                        </span>
                      )}
                    </td>
                    <td className="font-mono-tab py-1.5 pr-2 font-bold text-[var(--brass)]">{p.stage}</td>
                    <td className="font-mono-tab py-1.5 pr-2 font-bold text-[var(--ink)]">{p.score}</td>
                    <td className="font-mono-tab py-1.5 pr-2 text-[var(--ink-muted)]">{p.upgradesCount}</td>
                    <td className="py-1.5 text-right font-semibold">
                      {p.alive ? (
                        <span className="text-[var(--ok)]">{m.mpAlive}</span>
                      ) : (
                        <span className="text-[#ff8b92]">
                          {m.mpEliminated}{p.cause ? ` · ${p.cause}` : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {mpToast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-[100] rounded-xl border border-[var(--brass)]/60 bg-[var(--surface)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] shadow-2xl"
        >
          {mpToast}
        </div>
      )}

      {/* TAB 1: RUN */}
      {tab === 'run' && (
        <div className="space-y-5">
          {/* No active run & not game over -> Start Screen */}
          {!run && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <div className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 lg:col-span-2">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDiff('standard')}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      selectedDiff === 'standard'
                        ? 'border-[var(--brass)] bg-[var(--brass)]/12'
                        : 'border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <p className="font-display text-xl font-bold text-[var(--ink)]">{m.rogueDiffStandard}</p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">{m.rogueDiffStandardHint}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDiff('brutal')}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      selectedDiff === 'brutal'
                        ? 'border-[#ef3f49] bg-[#d42630]/18'
                        : 'border-[var(--line)] bg-[var(--canvas)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <p className="inline-flex items-center gap-1.5 font-display text-xl font-bold text-[#ff8b92]">
                      <Flame className="h-4 w-4" />
                      {m.rogueDiffBrutal}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">{m.rogueDiffBrutalHint}</p>
                  </button>
                </div>

                <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-4">
                  <p className="text-xs font-semibold tracking-[0.06em] text-[var(--ink-muted)] uppercase">
                    {m.rogueStarterTitle}
                  </p>
                  <ul className="mt-2.5 grid grid-cols-1 gap-1.5 text-sm text-[var(--ink)] sm:grid-cols-2">
                    {m.rogueStarterItems.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brass)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => startNewRun(selectedDiff)}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold transition-colors ${
                    selectedDiff === 'brutal'
                      ? 'bg-[#d42630] text-white hover:bg-[#e53640]'
                      : 'bg-[var(--brass)] text-[var(--brass-ink)] hover:bg-[var(--brass-bright)]'
                  }`}
                >
                  {selectedDiff === 'brutal' ? <Skull className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
                  {m.rogueStartBtn}
                </button>
              </div>

              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
                  <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--ink-muted)] uppercase">
                    {m.rogueBestStageLabel}
                  </p>
                  <p className="font-mono-tab mt-1 text-3xl font-bold text-[var(--brass)]">{bestStage || '—'}</p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
                  <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--ink-muted)] uppercase">
                    {m.rogueBestScoreLabel}
                  </p>
                  <p className="font-mono-tab mt-1 text-3xl font-bold text-[var(--ink)]">{bestScore || '—'}</p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
                  <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--ink-muted)] uppercase">
                    {m.rogueTabCodex}
                  </p>
                  <p className="font-mono-tab mt-1 text-2xl font-bold text-[var(--ok)]">
                    {m.rogueDiscoveredLabel(discovered.length, ROGUELIKE_UPGRADES.length)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Game Over (Perma-Death) */}
          {run && run.gameOver && (
            <div className="space-y-4 rounded-2xl border border-[#d42630]/65 bg-[#1a0709] p-6 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#ef3f49]/50 bg-[#d42630]/20 text-[#ff8b92]">
                <Skull className="h-7 w-7" />
              </div>
              <h2 className="font-display text-3xl font-bold tracking-wide text-[#ffecec]">
                {m.rogueGameOverTitle}
              </h2>
              <p className="text-sm text-[#e0b8ba]">
                {m.rogueGameOverDesc(run.stage, run.score)}
              </p>
              <p className="text-xs font-semibold text-[#ff8b92]">
                {m.rogueCauseLabel}: {run.cause}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startNewRun(run.difficulty)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--brass)] px-5 py-2.5 text-sm font-bold text-[var(--brass-ink)] hover:bg-[var(--brass-bright)]"
                >
                  <RotateCcw className="h-4 w-4" />
                  {m.rogueNewRunBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setRun(null)}
                  className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-[#f3efe6] hover:bg-white/15"
                >
                  {m.rogueTabScores}
                </button>
              </div>
            </div>
          )}

          {/* Active Run */}
          {run && run.active && (
            <>
              {/* Run KPIs */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
                  <p className="text-[11px] text-[var(--ink-muted)] uppercase">{m.rogueStageLabel}</p>
                  <p className="font-mono-tab mt-1 text-2xl font-bold text-[var(--brass)]">{run.stage}</p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
                  <p className="text-[11px] text-[var(--ink-muted)] uppercase">{m.rogueScoreLabel}</p>
                  <p className="font-mono-tab mt-1 text-2xl font-bold text-[var(--ink)]">{run.score}</p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
                  <p className="text-[11px] text-[var(--ink-muted)] uppercase">{m.rogueJokersLabel}</p>
                  <p className="font-mono-tab mt-1 text-2xl font-bold text-[#60a5fa]">{run.jokers}</p>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
                  <p className="text-[11px] text-[var(--ink-muted)] uppercase">{m.rogueShieldsLabel}</p>
                  <p className="font-mono-tab mt-1 text-2xl font-bold text-[var(--ok)]">
                    {run.difficulty === 'brutal' ? '0' : run.shields}
                  </p>
                </div>
                <div className="col-span-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 lg:col-span-1">
                  <p className="text-[11px] text-[var(--ink-muted)] uppercase">{m.rogueBonusLabel}</p>
                  <p className="font-mono-tab mt-1 text-2xl font-bold text-[var(--brass)]">+{run.bonusPct}%</p>
                </div>
              </div>

              {run.shieldMsg && (
                <div className="flex items-center gap-2.5 rounded-xl border border-[var(--ok)]/50 bg-[var(--ok-bg)] px-4 py-3 text-xs font-semibold text-[var(--ok)]">
                  <Shield className="h-4 w-4 shrink-0" />
                  <span>{run.shieldMsg}</span>
                </div>
              )}

              {/* 1-of-3 Upgrade Draft */}
              {run.pendingDraft.length > 0 ? (
                <div className="space-y-4 rounded-2xl border border-[var(--brass)]/50 bg-[var(--surface)] p-5">
                  <div className="text-center">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brass)] uppercase">
                      <Sparkles className="h-3.5 w-3.5" />
                      {m.rogueStageLabel} {run.stage} ✓
                    </p>
                    <h2 className="font-display mt-1 text-3xl font-bold text-[var(--ink)]">
                      {m.rogueDraftTitle}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">{m.rogueDraftDesc}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {run.pendingDraft.map((up) => {
                      const col = RARITY_COLOR[up.rarity];
                      return (
                        <button
                          key={up.id}
                          type="button"
                          onClick={() => handlePickUpgrade(up)}
                          style={{ borderLeft: `4px solid ${col}` }}
                          className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-4 text-left transition-all hover:border-[var(--brass)] hover:bg-[var(--surface-hover)]"
                        >
                          <div>
                            <p className="text-[11px] font-bold tracking-[0.08em] uppercase" style={{ color: col }}>
                              {rarityLabels[up.rarity]} · {catLabels[up.cat]}
                            </p>
                            <h3 className="font-display mt-1.5 text-2xl font-bold leading-tight text-[var(--ink)]">
                              {up.title[lang]}
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                              {up.desc[lang]}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3 text-xs">
                            <span className="font-mono-tab font-semibold text-[var(--brass)]">
                              {[
                                up.jokerDelta ? `+${up.jokerDelta} ${m.rogueJokersLabel}` : '',
                                up.shieldDelta ? `+${up.shieldDelta} ${m.rogueShieldsLabel}` : '',
                                up.scoreBonusPct ? `+${up.scoreBonusPct}%` : '',
                              ].filter(Boolean).join(' · ') || 'Perk'}
                            </span>
                            <span className="font-bold text-[var(--ink)]">{m.roguePickUpgradeBtn} →</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Active Task Card */
                <div className="space-y-4 rounded-2xl border border-[var(--brass)]/45 bg-[var(--surface)] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-[0.08em] text-[var(--brass)] uppercase">
                      {m.rogueActiveTaskTitle} · {m.rogueStageLabel} {run.stage}
                    </span>
                    <span className={`font-mono-tab text-xs font-bold ${run.difficulty === 'brutal' ? 'text-[#ff8b92]' : 'text-[var(--ink-muted)]'}`}>
                      {run.difficulty === 'brutal' ? m.rogueDiffBrutal : m.rogueDiffStandard}
                    </span>
                  </div>

                  <p className="font-display text-2xl font-bold leading-snug text-[var(--ink)] sm:text-3xl">
                    {run.task.text[lang]}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleStageCleared}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--brass)] px-5 py-3 text-sm font-bold text-[var(--brass-ink)] hover:bg-[var(--brass-bright)] whitespace-nowrap"
                    >
                      <Check className="h-4 w-4" />
                      {m.rogueCompleteBtn}
                    </button>

                    <button
                      type="button"
                      disabled={run.jokers <= 0}
                      onClick={handleUseJoker}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#60a5fa]/45 bg-[#60a5fa]/12 px-4 py-3 text-sm font-semibold text-[#93c5fd] hover:bg-[#60a5fa]/22 disabled:opacity-40 whitespace-nowrap"
                    >
                      <Dices className="h-4 w-4" />
                      {m.rogueUseJokerBtn} ({run.jokers})
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowFailMenu((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#d42630]/55 bg-[#d42630]/15 px-4 py-3 text-sm font-semibold text-[#ff9aa0] hover:bg-[#d42630]/25 whitespace-nowrap"
                    >
                      <Skull className="h-4 w-4" />
                      {m.rogueFailBtn}
                    </button>
                  </div>

                  {showFailMenu && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#d42630]/45 bg-[#1b0709] p-3">
                      <button
                        type="button"
                        onClick={() => handleFail(m.rogueFailCauseEscape)}
                        className="rounded-lg border border-[#d42630]/50 bg-[#2d0c10] px-3 py-1.5 text-xs font-semibold text-[#ffb3b7] hover:bg-[#d42630]/35"
                      >
                        {m.rogueFailCauseEscape}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFail(m.rogueFailCauseOrgan)}
                        className="rounded-lg border border-[#d42630]/50 bg-[#2d0c10] px-3 py-1.5 text-xs font-semibold text-[#ffb3b7] hover:bg-[#d42630]/35"
                      >
                        {m.rogueFailCauseOrgan}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFail(m.rogueFailCauseAlert)}
                        className="rounded-lg border border-[#d42630]/50 bg-[#2d0c10] px-3 py-1.5 text-xs font-semibold text-[#ffb3b7] hover:bg-[#d42630]/35"
                      >
                        {m.rogueFailCauseAlert}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowFailMenu(false)}
                        className="ml-auto rounded p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Active Upgrade Deck */}
              <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
                    {m.rogueDeckTitle}
                  </h2>
                  <span className="font-mono-tab text-xs text-[var(--ink-muted)]">
                    {run.pickedIds.length}
                  </span>
                </div>

                {run.pickedIds.length === 0 ? (
                  <p className="text-xs text-[var(--ink-muted)]">{m.rogueDeckEmpty}</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {run.pickedIds.map((id, idx) => {
                      const up = upgradeById.get(id);
                      if (!up) return null;
                      return (
                        <div
                          key={`${id}-${idx}`}
                          style={{ borderLeft: `3px solid ${RARITY_COLOR[up.rarity]}` }}
                          className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] p-3"
                        >
                          <p className="font-display text-lg font-semibold leading-tight text-[var(--ink)]">
                            {up.title[lang]}
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{up.desc[lang]}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: FULL 60-UPGRADE CODEX */}
      {tab === 'codex' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={codexRarity}
                onChange={(e) => setCodexRarity(e.target.value as 'all' | RogueRarity)}
                className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)]"
              >
                {(['all', 'common', 'rare', 'epic', 'legendary'] as const).map((r) => (
                  <option key={r} value={r}>{rarityLabels[r]}</option>
                ))}
              </select>

              <select
                value={codexCat}
                onChange={(e) => setCodexCat(e.target.value as 'all' | RogueCategory)}
                className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)]"
              >
                {(['all', 'optics', 'weapons', 'calls', 'mobility', 'joker', 'tactics'] as const).map((c) => (
                  <option key={c} value={c}>{catLabels[c]}</option>
                ))}
              </select>

              <span className="font-mono-tab text-xs font-semibold text-[var(--brass)]">
                {m.rogueDiscoveredLabel(discovered.length, ROGUELIKE_UPGRADES.length)}
              </span>
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={codexQ}
                onChange={(e) => setCodexQ(e.target.value)}
                placeholder={m.rogueCodexSearch}
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--canvas)] py-1.5 pr-8 pl-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
              />
              {codexQ && (
                <button
                  type="button"
                  onClick={() => setCodexQ('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--ink-muted)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCodex.map((up) => {
              const found = discoveredSet.has(up.id);
              const col = RARITY_COLOR[up.rarity];
              return (
                <div
                  key={up.id}
                  style={{ borderLeft: `3px solid ${col}` }}
                  className={`rounded-xl border p-3.5 ${
                    found
                      ? 'border-[var(--line)] bg-[var(--surface)]'
                      : 'border-[var(--line)]/70 bg-[var(--surface)]/55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-[0.06em] uppercase">
                    <span style={{ color: col }}>{rarityLabels[up.rarity]} · {catLabels[up.cat]}</span>
                    {found ? (
                      <Check className="h-3.5 w-3.5 text-[var(--ok)]" />
                    ) : (
                      <Lock className="h-3 w-3 text-[var(--ink-muted)]" />
                    )}
                  </div>
                  <p className="font-display mt-1 text-xl font-semibold leading-tight text-[var(--ink)]">
                    {up.title[lang]}
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">{up.desc[lang]}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: HIGHSCORES */}
      {tab === 'scores' && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display text-xl font-semibold text-[var(--ink)]">
              <Trophy className="h-5 w-5 text-[var(--brass)]" />
              {m.rogueTabScores}
            </h2>
            {scores.length > 0 && (
              <button
                type="button"
                onClick={() => setScores([])}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--miss)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {m.rogueClearScores}
              </button>
            )}
          </div>

          {scores.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--ink-muted)]">{m.rogueNoScores}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--line)] text-[11px] text-[var(--ink-muted)] uppercase">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">{m.rogueStageLabel}</th>
                    <th className="py-2 pr-3">{m.rogueScoreLabel}</th>
                    <th className="py-2 pr-3">Modus</th>
                    <th className="py-2 pr-3">{m.rogueCauseLabel}</th>
                    <th className="py-2 text-right">Perks</th>
                  </tr>
                </thead>
                <tbody>
                  {scores.map((s, idx) => (
                    <tr key={s.id} className="border-b border-[var(--line)]/50 last:border-0">
                      <td className="font-mono-tab py-2 pr-3 text-[var(--ink-muted)]">{idx + 1}</td>
                      <td className="font-mono-tab py-2 pr-3 font-bold text-[var(--brass)]">{s.stage}</td>
                      <td className="font-mono-tab py-2 pr-3 font-semibold text-[var(--ink)]">{s.score}</td>
                      <td className="py-2 pr-3">
                        <span className={s.difficulty === 'brutal' ? 'font-semibold text-[#ff8b92]' : 'text-[var(--ink-muted)]'}>
                          {s.difficulty === 'brutal' ? m.rogueDiffBrutal : m.rogueDiffStandard}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-[var(--ink-muted)]">{s.cause}</td>
                      <td className="font-mono-tab py-2 text-right text-[var(--ink)]">{s.upgradesCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
