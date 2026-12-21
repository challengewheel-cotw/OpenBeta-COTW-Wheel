import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Link2,
  LogIn,
  LogOut,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { Lang } from '../data/gameData';
import { ModesTranslations } from '../data/modesI18n';
import {
  BingoCategory,
  BingoDifficulty,
  generateBingoBoard,
  generateRandomSeedCode,
  findWinningLines,
  formatTimerMs,
} from '../data/bingoData';
import { soundEngine } from '../utils/audio';
import { useFirebaseAuth } from '../hooks/useFirebaseAuth';
import {
  BingoPlayerDoc,
  BingoRoomDoc,
  claimBingoRoomWin,
  createBingoRoom,
  joinBingoRoom,
  leaveBingoRoom,
  sanitizeDisplayName,
  sanitizeRoomCode,
  subscribeBingoRoom,
  syncBingoPlayerProgress,
  updateBingoRoomStatus,
} from '../utils/multiplayerStore';

const BINGO_STATE_KEY = 'hcw_bingo_state_v1';
const BINGO_SCORES_KEY = 'hcw_bingo_scores_v1';

export interface BingoScoreEntry {
  id: string;
  seed: string;
  diff: 'all' | BingoDifficulty;
  cat: 'all' | BingoCategory;
  freeCenter: boolean;
  mode: 'bingo' | 'blackout';
  elapsedMs: number;
  createdAt: number;
}

interface PersistedBingoState {
  seed: string;
  diff: 'all' | BingoDifficulty;
  cat: 'all' | BingoCategory;
  freeCenter: boolean;
  checked: boolean[];
  elapsedAcc: number;
  bingoSaved: boolean;
  blackoutSaved: boolean;
}

const CAT_ACCENT: Record<BingoCategory, string> = {
  trophy: '#e5b864',
  distance: '#60a5fa',
  weapon: '#f97316',
  species: '#34d399',
  stealth: '#a78bfa',
  tactical: '#94a3b8',
};

function loadBingoScores(): BingoScoreEntry[] {
  try {
    const raw = localStorage.getItem(BINGO_SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialBingo(urlSeed?: {
  seed: string;
  diff: 'all' | BingoDifficulty;
  cat: 'all' | BingoCategory;
  freeCenter: boolean;
} | null): PersistedBingoState {
  if (urlSeed) {
    const checked = Array(25).fill(false);
    if (urlSeed.freeCenter) checked[12] = true;
    return {
      seed: urlSeed.seed,
      diff: urlSeed.diff,
      cat: urlSeed.cat,
      freeCenter: urlSeed.freeCenter,
      checked,
      elapsedAcc: 0,
      bingoSaved: false,
      blackoutSaved: false,
    };
  }
  try {
    const raw = localStorage.getItem(BINGO_STATE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const freeCenter = typeof p.freeCenter === 'boolean' ? p.freeCenter : true;
      const checked = Array.isArray(p.checked) && p.checked.length === 25
        ? p.checked.map(Boolean)
        : Array(25).fill(false);
      if (freeCenter) checked[12] = true;
      return {
        seed: typeof p.seed === 'string' && p.seed.trim() ? p.seed : generateRandomSeedCode(),
        diff: ['all', 'easy', 'medium', 'hard'].includes(p.diff) ? p.diff : 'all',
        cat: ['all', 'trophy', 'distance', 'weapon', 'species', 'stealth', 'tactical'].includes(p.cat) ? p.cat : 'all',
        freeCenter,
        checked,
        elapsedAcc: Number.isFinite(p.elapsedAcc) ? Math.max(0, p.elapsedAcc) : 0,
        bingoSaved: Boolean(p.bingoSaved),
        blackoutSaved: Boolean(p.blackoutSaved),
      };
    }
  } catch {
    // ignore
  }
  const checked = Array(25).fill(false);
  checked[12] = true;
  return {
    seed: generateRandomSeedCode(),
    diff: 'all',
    cat: 'all',
    freeCenter: true,
    checked,
    elapsedAcc: 0,
    bingoSaved: false,
    blackoutSaved: false,
  };
}

interface BingoPanelProps {
  lang: Lang;
  m: ModesTranslations;
  hunterName?: string;
  initialUrlSeed?: {
    seed: string;
    diff: 'all' | BingoDifficulty;
    cat: 'all' | BingoCategory;
    freeCenter: boolean;
  } | null;
  initialUrlRoom?: string | null;
  onConsumeUrlSeed?: () => void;
  onConsumeUrlRoom?: () => void;
}

export const BingoPanel: React.FC<BingoPanelProps> = ({
  lang,
  m,
  hunterName,
  initialUrlSeed,
  initialUrlRoom,
  onConsumeUrlSeed,
  onConsumeUrlRoom,
}) => {
  const [state, setState] = useState<PersistedBingoState>(() => loadInitialBingo(initialUrlSeed));
  const [seedInput, setSeedInput] = useState(state.seed);
  const [scores, setScores] = useState<BingoScoreEntry[]>(loadBingoScores);
  const [running, setRunning] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [nowTick, setNowTick] = useState<number>(Date.now());
  const [toast, setToast] = useState('');
  const [dismissWinBanner, setDismissWinBanner] = useState(false);
  const prevLinesRef = useRef(0);

  // Firebase Live Multiplayer
  const { user, authReady, authBusy, authError, signIn, signOut } = useFirebaseAuth();
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [roomDoc, setRoomDoc] = useState<BingoRoomDoc | null>(null);
  const [roomPlayers, setRoomPlayers] = useState<BingoPlayerDoc[]>([]);
  const [joinInput, setJoinInput] = useState(initialUrlRoom || '');
  const [mpBusy, setMpBusy] = useState(false);
  const [mpError, setMpError] = useState('');
  const displayName = sanitizeDisplayName(hunterName || user?.displayName);
  const autoJoinedRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialUrlSeed) {
      const next = loadInitialBingo(initialUrlSeed);
      setState(next);
      setSeedInput(next.seed);
      setRunning(false);
      setStartedAt(0);
      setDismissWinBanner(false);
      prevLinesRef.current = 0;
      onConsumeUrlSeed?.();
    }
  }, [initialUrlSeed, onConsumeUrlSeed]);

  useEffect(() => {
    try {
      localStorage.setItem(BINGO_STATE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(BINGO_SCORES_KEY, JSON.stringify(scores));
    } catch {
      // ignore
    }
  }, [scores]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [running]);

  const elapsedMs = state.elapsedAcc + (running ? Math.max(0, nowTick - startedAt) : 0);

  const { cells, poolSize } = useMemo(
    () => generateBingoBoard(state.seed, state.diff, state.cat, state.freeCenter),
    [state.seed, state.diff, state.cat, state.freeCenter]
  );

  const winningLines = useMemo(() => findWinningLines(state.checked), [state.checked]);
  const winningCells = useMemo(() => new Set(winningLines.flat()), [winningLines]);
  const doneCount = useMemo(() => state.checked.filter(Boolean).length, [state.checked]);
  const isBlackout = doneCount === 25;

  useEffect(() => {
    if (winningLines.length > prevLinesRef.current && prevLinesRef.current >= 0) {
      if (winningLines.length > 0 && state.checked.some((c, i) => c && !(state.freeCenter && i === 12))) {
        soundEngine.ensureContext();
        soundEngine.playLockChime('challenge');
        setDismissWinBanner(false);
      }
    }
    prevLinesRef.current = winningLines.length;
  }, [winningLines.length, state.checked, state.freeCenter]);

  // Subscribe to active multiplayer room once auth is ready
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !activeRoomId) return;
    const unsub = subscribeBingoRoom(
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

  // Auto-join room from URL link once user signs in
  useEffect(() => {
    if (!initialUrlRoom) return;
    setJoinInput(initialUrlRoom);
    if (authReady && uid && autoJoinedRef.current !== initialUrlRoom) {
      autoJoinedRef.current = initialUrlRoom;
      void handleJoinRoom(initialUrlRoom);
      onConsumeUrlRoom?.();
    }
  }, [initialUrlRoom, authReady, uid]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2200);
  };

  const resetWith = (
    seed: string,
    diff: 'all' | BingoDifficulty,
    cat: 'all' | BingoCategory,
    freeCenter: boolean
  ) => {
    const cleanSeed = seed.trim().toUpperCase() || generateRandomSeedCode();
    const checked = Array(25).fill(false);
    if (freeCenter) checked[12] = true;
    setState({
      seed: cleanSeed,
      diff,
      cat,
      freeCenter,
      checked,
      elapsedAcc: 0,
      bingoSaved: false,
      blackoutSaved: false,
    });
    setSeedInput(cleanSeed);
    setRunning(false);
    setStartedAt(0);
    setDismissWinBanner(false);
    prevLinesRef.current = 0;
  };

  const toggleCell = (idx: number) => {
    if (state.freeCenter && idx === 12) return;
    soundEngine.ensureContext();
    soundEngine.playLockChime('reserve');

    // Auto-start timer on first manual mark
    let liveElapsed = elapsedMs;
    if (!running && state.elapsedAcc === 0) {
      const now = Date.now();
      setStartedAt(now);
      setNowTick(now);
      setRunning(true);
      liveElapsed = 100;
    }

    const next = [...state.checked];
    next[idx] = !next[idx];
    const nextDone = next.filter(Boolean).length;
    const nextLines = findWinningLines(next).length;
    setState((prev) => ({ ...prev, checked: next }));

    if (activeRoomId && user) {
      void syncBingoPlayerProgress({
        roomId: activeRoomId,
        displayName,
        checkedCount: nextDone,
        linesCount: nextLines,
        finishedAtMs: nextLines > 0 ? Math.max(100, liveElapsed) : 0,
      });
      if (nextLines > 0 && roomDoc && roomDoc.winnerUid === '') {
        void claimBingoRoomWin({
          roomId: activeRoomId,
          displayName,
          elapsedMs: Math.max(100, liveElapsed),
        });
      }
    }
  };

  const handleCreateRoom = async () => {
    if (!user) return;
    setMpBusy(true);
    setMpError('');
    try {
      const created = await createBingoRoom({
        seed: state.seed,
        diff: state.diff,
        cat: state.cat,
        freeCenter: state.freeCenter,
        displayName,
        initialCheckedCount: doneCount,
        initialLinesCount: winningLines.length,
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
      const joined = await joinBingoRoom(clean, displayName, 1, 0);
      if (!joined) {
        setMpError(m.mpRoomNotFound);
        return;
      }
      // Load the room's exact deterministic board so everyone shares identical squares
      resetWith(joined.seed, joined.diff, joined.cat, joined.freeCenter);
      setRoomDoc(joined);
      setActiveRoomId(joined.roomId);
      setJoinInput(joined.roomId);
      void syncBingoPlayerProgress({
        roomId: joined.roomId,
        displayName,
        checkedCount: joined.freeCenter ? 1 : 0,
        linesCount: 0,
        finishedAtMs: 0,
      });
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
        await leaveBingoRoom(id);
      } catch {
        // ignore cleanup error
      }
    }
  };

  const handleCopyRoomCode = async () => {
    if (!activeRoomId) return;
    try {
      await navigator.clipboard.writeText(activeRoomId);
      showToast(m.mpRoomCodeCopied);
    } catch {
      showToast(activeRoomId);
    }
  };

  const handleCopyRoomLink = async () => {
    if (!activeRoomId) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('bingo');
    url.searchParams.set('bingoRoom', activeRoomId);
    try {
      await navigator.clipboard.writeText(url.toString());
      showToast(m.mpRoomLinkCopied);
    } catch {
      showToast(activeRoomId);
    }
  };

  const toggleTimer = () => {
    if (running) {
      const acc = state.elapsedAcc + Math.max(0, Date.now() - startedAt);
      setState((prev) => ({ ...prev, elapsedAcc: acc }));
      setRunning(false);
    } else {
      const now = Date.now();
      setStartedAt(now);
      setNowTick(now);
      setRunning(true);
    }
  };

  const handleCopySeed = async () => {
    try {
      await navigator.clipboard.writeText(state.seed);
      showToast(m.bingoCopied);
    } catch {
      showToast(state.seed);
    }
  };

  const handleCopyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('bingo', state.seed);
    url.searchParams.set('d', state.diff);
    url.searchParams.set('c', state.cat);
    url.searchParams.set('f', state.freeCenter ? '1' : '0');
    try {
      await navigator.clipboard.writeText(url.toString());
      showToast(m.bingoLinkCopied);
    } catch {
      showToast(m.bingoCopied);
    }
  };

  const handleSaveTime = (mode: 'bingo' | 'blackout') => {
    const finalMs = Math.max(100, elapsedMs);
    const entry: BingoScoreEntry = {
      id: `bg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      seed: state.seed,
      diff: state.diff,
      cat: state.cat,
      freeCenter: state.freeCenter,
      mode,
      elapsedMs: finalMs,
      createdAt: Date.now(),
    };
    setScores((prev) =>
      [entry, ...prev].sort((a, b) => a.elapsedMs - b.elapsedMs).slice(0, 100)
    );
    setState((prev) => ({
      ...prev,
      bingoSaved: mode === 'bingo' ? true : prev.bingoSaved,
      blackoutSaved: mode === 'blackout' ? true : prev.blackoutSaved,
    }));
    showToast(m.bingoSavedMsg);
  };

  const catLabels: Record<'all' | BingoCategory, string> = {
    all: m.bingoCatAll,
    trophy: m.bingoCatTrophy,
    distance: m.bingoCatDistance,
    weapon: m.bingoCatWeapon,
    species: m.bingoCatSpecies,
    stealth: m.bingoCatStealth,
    tactical: m.bingoCatTactical,
  };

  const diffLabels: Record<'all' | BingoDifficulty, string> = {
    all: m.bingoDiffAll,
    easy: m.bingoDiffEasy,
    medium: m.bingoDiffMedium,
    hard: m.bingoDiffHard,
  };

  const canSaveBingo = winningLines.length > 0 && !state.bingoSaved;
  const canSaveBlackout = isBlackout && !state.blackoutSaved;

  return (
    <section className="space-y-6">
      {/* Header + Live Timer */}
      <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {m.bingoTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{m.bingoDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="font-mono-tab rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-2xl font-bold tracking-tight text-[var(--brass)]">
            {formatTimerMs(elapsedMs)}
          </div>
          <button
            type="button"
            onClick={toggleTimer}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[var(--brass)] px-4 text-xs font-bold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)] whitespace-nowrap"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? m.bingoPauseTimer : m.bingoStartTimer}
          </button>
          <button
            type="button"
            onClick={() => resetWith(state.seed, state.diff, state.cat, state.freeCenter)}
            title={m.bingoResetBoard}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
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
                  onClick={() => void updateBingoRoomStatus(activeRoomId, 'playing')}
                  className="rounded-lg bg-[var(--ok)] px-3 py-1.5 text-xs font-bold text-[#09150d] hover:opacity-90 whitespace-nowrap"
                >
                  {m.mpStartMatchBtn}
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyRoomCode}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5" />
                {m.mpCopyRoomCode}
              </button>
              <button
                type="button"
                onClick={handleCopyRoomLink}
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

        {activeRoomId && roomDoc?.winnerUid && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--brass)]/65 bg-[var(--brass)]/18 px-3.5 py-2.5 text-xs font-bold text-[var(--brass)]">
            <Crown className="h-4 w-4 shrink-0" />
            <span>{m.mpWinnerBanner(roomDoc.winnerName, formatTimerMs(roomDoc.winnerTimeMs))}</span>
          </div>
        )}

        {activeRoomId && roomPlayers.length > 0 && (
          <div className="overflow-x-auto border-t border-[var(--line)] pt-2.5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] text-[var(--ink-muted)] uppercase">
                  <th className="py-1 pr-2">#</th>
                  <th className="py-1 pr-2">{m.mpPlayersLabel} ({roomPlayers.length})</th>
                  <th className="py-1 pr-2">Felder</th>
                  <th className="py-1 pr-2">Linien</th>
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
                    <td className="font-mono-tab py-1.5 pr-2 font-bold text-[var(--ink)]">
                      {p.checkedCount}/25
                    </td>
                    <td className="font-mono-tab py-1.5 pr-2 font-bold text-[var(--brass)]">
                      {p.linesCount}
                    </td>
                    <td className="py-1.5 text-right font-semibold">
                      {p.status === 'blackout' ? (
                        <span className="text-[var(--brass)]">Blackout</span>
                      ) : p.status === 'bingo' ? (
                        <span className="text-[var(--ok)]">
                          Bingo {p.finishedAtMs ? `· ${formatTimerMs(p.finishedAtMs)}` : ''}
                        </span>
                      ) : (
                        <span className="text-[var(--ink-muted)]">{m.mpAlive}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Seed Code + Share Controls */}
      <div className="space-y-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              resetWith(seedInput, state.diff, state.cat, state.freeCenter);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <label className="text-xs font-semibold tracking-[0.06em] text-[var(--ink-muted)] uppercase">
              {m.bingoSeedLabel}
            </label>
            <input
              type="text"
              value={seedInput}
              onChange={(e) => setSeedInput(e.target.value.toUpperCase())}
              maxLength={24}
              className="font-mono-tab w-44 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-1.5 text-sm font-bold text-[var(--ink)] uppercase"
            />
            <button
              type="submit"
              className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
            >
              {m.bingoPlaySeedBtn}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => resetWith(generateRandomSeedCode(), state.diff, state.cat, state.freeCenter)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--brass)]/45 bg-[var(--brass)]/12 px-3 py-1.5 text-xs font-semibold text-[var(--brass)] hover:bg-[var(--brass)]/22 whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {m.bingoRandomSeed}
            </button>
            <button
              type="button"
              onClick={handleCopySeed}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5" />
              {m.bingoCopySeed}
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] whitespace-nowrap"
            >
              <Link2 className="h-3.5 w-3.5" />
              {m.bingoCopyLink}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-3 text-xs">
          <select
            value={state.diff}
            onChange={(e) => resetWith(state.seed, e.target.value as 'all' | BingoDifficulty, state.cat, state.freeCenter)}
            className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)]"
          >
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
              <option key={d} value={d}>{diffLabels[d]}</option>
            ))}
          </select>

          <select
            value={state.cat}
            onChange={(e) => resetWith(state.seed, state.diff, e.target.value as 'all' | BingoCategory, state.freeCenter)}
            className="rounded-lg border border-[var(--line)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)]"
          >
            {(['all', 'trophy', 'distance', 'weapon', 'species', 'stealth', 'tactical'] as const).map((c) => (
              <option key={c} value={c}>{catLabels[c]}</option>
            ))}
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 text-[var(--ink)]">
            <input
              type="checkbox"
              checked={state.freeCenter}
              onChange={(e) => resetWith(state.seed, state.diff, state.cat, e.target.checked)}
              className="h-4 w-4 accent-[var(--brass)]"
            />
            <span>{m.bingoFreeCenter}</span>
          </label>

          <div className="ml-auto flex flex-wrap items-center gap-3 text-[var(--ink-muted)] tabular-nums">
            <span>{m.bingoPoolHint(poolSize)}</span>
            <span className="font-mono-tab font-semibold text-[var(--ink)]">{m.bingoProgress(doneCount, 25)}</span>
            {winningLines.length > 0 && (
              <span className="font-mono-tab font-semibold text-[var(--brass)]">
                {m.bingoLinesLabel(winningLines.length)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Win / Blackout Banner */}
      {(winningLines.length > 0 || isBlackout) && !dismissWinBanner && (
        <div className="flex flex-col gap-3 rounded-xl border border-[var(--brass)]/65 bg-[var(--brass)]/14 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brass)] text-[var(--brass-ink)]">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[var(--brass)]">
                {isBlackout ? m.bingoBlackoutTitle : m.bingoWinTitle}
              </h2>
              <p className="text-xs text-[var(--ink)]">
                {m.bingoWinDesc(formatTimerMs(elapsedMs), state.seed)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canSaveBingo && !isBlackout && (
              <button
                type="button"
                onClick={() => handleSaveTime('bingo')}
                className="rounded-lg bg-[var(--brass)] px-3.5 py-2 text-xs font-bold text-[var(--brass-ink)] hover:bg-[var(--brass-bright)] whitespace-nowrap"
              >
                {m.bingoSaveTime} ({m.bingoModeBingo})
              </button>
            )}
            {canSaveBlackout && (
              <button
                type="button"
                onClick={() => handleSaveTime('blackout')}
                className="rounded-lg bg-[var(--brass)] px-3.5 py-2 text-xs font-bold text-[var(--brass-ink)] hover:bg-[var(--brass-bright)] whitespace-nowrap"
              >
                {m.bingoSaveTime} ({m.bingoModeBlackout})
              </button>
            )}
            {!isBlackout && (
              <button
                type="button"
                onClick={() => setDismissWinBanner(true)}
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] whitespace-nowrap"
              >
                {m.bingoKeepPlaying}
              </button>
            )}
            <button
              type="button"
              onClick={() => resetWith(generateRandomSeedCode(), state.diff, state.cat, state.freeCenter)}
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)] whitespace-nowrap"
            >
              {m.bingoNewSeed}
            </button>
          </div>
        </div>
      )}

      {/* 5×5 Interactive Bingo Grid */}
      <div className="overflow-x-auto">
        <div className="grid min-w-[540px] grid-cols-5 gap-2">
          {cells.map((task, idx) => {
            const isFree = state.freeCenter && idx === 12;
            const checked = Boolean(state.checked[idx]);
            const inWinLine = winningCells.has(idx);
            const accent = task ? CAT_ACCENT[task.cat] : '#e5b864';
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleCell(idx)}
                style={{ borderTop: `2px solid ${accent}` }}
                className={`relative flex min-h-[104px] flex-col justify-between rounded-xl border p-2.5 text-left transition-all duration-150 sm:min-h-[116px] sm:p-3 ${
                  inWinLine
                    ? 'border-[var(--brass)] bg-[var(--brass)]/18 text-[var(--ink)] shadow-[0_0_16px_rgba(212,162,76,0.22)]'
                    : checked
                      ? 'border-[var(--ok)]/60 bg-[var(--ok-bg)] text-[var(--ink)]'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--brass)]/50 hover:bg-[var(--surface-hover)]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="font-mono-tab text-[10px] font-semibold tracking-wide text-[var(--ink-muted)] uppercase">
                    {isFree ? '★' : catLabels[task!.cat].slice(0, 10)}
                  </span>
                  <span
                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      inWinLine
                        ? 'border-[var(--brass)] bg-[var(--brass)] text-[var(--brass-ink)]'
                        : checked
                          ? 'border-[var(--ok)] bg-[var(--ok)] text-[#09150d]'
                          : 'border-[var(--line)] bg-[var(--canvas)]'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                </div>

                <p className="mt-1.5 text-[11px] font-medium leading-snug sm:text-xs">
                  {isFree ? (
                    <span className="inline-flex items-center gap-1 font-display text-sm font-bold text-[var(--brass)] sm:text-base">
                      <Sparkles className="h-3.5 w-3.5" />
                      {m.bingoFreeLabel}
                    </span>
                  ) : (
                    task!.text[lang]
                  )}
                </p>

                {!isFree && task && (
                  <span className="mt-1.5 font-mono-tab text-[10px] text-[var(--ink-muted)]">
                    {diffLabels[task.diff]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Best Times Table */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
            {m.bingoLeaderboardTitle}
          </h2>
          <span className="font-mono-tab text-xs text-[var(--ink-muted)]">{scores.length}</span>
        </div>

        {scores.length === 0 ? (
          <p className="py-4 text-center text-xs text-[var(--ink-muted)]">{m.bingoNoTimes}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] text-[11px] text-[var(--ink-muted)] uppercase">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 pr-3">{m.bingoSeedLabel}</th>
                  <th className="py-2 pr-3">Modus</th>
                  <th className="py-2 pr-3">Zeit</th>
                  <th className="py-2 text-right">Aktion</th>
                </tr>
              </thead>
              <tbody>
                {scores.slice(0, 15).map((entry, idx) => (
                  <tr key={entry.id} className="border-b border-[var(--line)]/50 last:border-0">
                    <td className="font-mono-tab py-2 pr-3 text-[var(--ink-muted)]">{idx + 1}</td>
                    <td className="font-mono-tab py-2 pr-3 font-semibold text-[var(--ink)]">{entry.seed}</td>
                    <td className="py-2 pr-3 text-[var(--ink-muted)]">
                      {entry.mode === 'blackout' ? m.bingoModeBlackout : m.bingoModeBingo}
                    </td>
                    <td className="font-mono-tab py-2 pr-3 font-bold text-[var(--brass)]">
                      {formatTimerMs(entry.elapsedMs)}
                    </td>
                    <td className="py-2 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => resetWith(entry.seed, entry.diff, entry.cat, entry.freeCenter)}
                          className="rounded border border-[var(--line)] bg-[var(--canvas)] px-2 py-1 text-[11px] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                        >
                          {m.bingoPlaySeedBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setScores((prev) => prev.filter((s) => s.id !== entry.id))}
                          aria-label={m.bingoDeleteBtn}
                          className="rounded border border-[var(--line)] bg-[var(--canvas)] p-1 text-[var(--ink-muted)] hover:text-[var(--miss)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-[100] rounded-xl border border-[var(--brass)]/60 bg-[var(--surface)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] shadow-2xl"
        >
          {toast}
        </div>
      )}
    </section>
  );
};
