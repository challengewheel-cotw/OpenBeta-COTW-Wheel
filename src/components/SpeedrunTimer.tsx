import React, { useEffect, useState } from 'react';
import { Flag, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { AppStrings } from '../data/hardcoreChallenges';
import { formatElapsedMs } from '../utils/leaderboardStore';

const TIMER_KEY = 'hcw_active_timer_v1';

interface TimerState {
  running: boolean;
  startedAt: number | null;
  accumulatedMs: number;
}

function loadTimer(): TimerState {
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return { running: false, startedAt: null, accumulatedMs: 0 };
    const p = JSON.parse(raw);
    return {
      running: Boolean(p.running && Number.isFinite(p.startedAt)),
      startedAt: Number.isFinite(p.startedAt) ? p.startedAt : null,
      accumulatedMs: Number.isFinite(p.accumulatedMs) ? Math.max(0, p.accumulatedMs) : 0,
    };
  } catch {
    return { running: false, startedAt: null, accumulatedMs: 0 };
  }
}

interface SpeedrunTimerProps {
  a: AppStrings;
  onSaveTime: (elapsedMs: number) => { isPb: boolean };
}

export const SpeedrunTimer: React.FC<SpeedrunTimerProps> = ({ a, onSaveTime }) => {
  const [state, setState] = useState<TimerState>(() => loadTimer());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(TIMER_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    if (!state.running) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 47);
    return () => window.clearInterval(id);
  }, [state.running]);

  const elapsedMs = state.running && state.startedAt
    ? state.accumulatedMs + Math.max(0, nowMs - state.startedAt)
    : state.accumulatedMs;

  const handleToggle = () => {
    setFeedback('');
    const now = Date.now();
    if (state.running) {
      setState({
        running: false,
        startedAt: null,
        accumulatedMs: state.accumulatedMs + (state.startedAt ? Math.max(0, now - state.startedAt) : 0),
      });
    } else {
      setNowMs(now);
      setState({
        running: true,
        startedAt: now,
        accumulatedMs: state.accumulatedMs,
      });
    }
  };

  const handleSave = () => {
    const finalMs = state.running && state.startedAt
      ? state.accumulatedMs + Math.max(0, Date.now() - state.startedAt)
      : state.accumulatedMs;
    if (finalMs < 500) return;
    const res = onSaveTime(finalMs);
    setFeedback(a.timerSavedMsg(formatElapsedMs(finalMs), res.isPb));
    setState({ running: false, startedAt: null, accumulatedMs: 0 });
  };

  const handleReset = () => {
    setFeedback('');
    setState({ running: false, startedAt: null, accumulatedMs: 0 });
  };

  return (
    <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)]/75 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${state.running ? 'border-[var(--brass)] bg-[var(--brass)]/18 text-[var(--brass)]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]'}`}>
            <Timer className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
              {a.timerTitle}
            </p>
            <p className="font-mono-tab text-2xl font-bold leading-none text-[var(--ink)]">
              {formatElapsedMs(elapsedMs)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggle}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brass)] px-3 py-1.5 text-xs font-bold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)] whitespace-nowrap"
          >
            {state.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {state.running ? a.timerPause : elapsedMs > 0 ? a.timerResume : a.timerStart}
          </button>

          {elapsedMs >= 500 && (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--ok)]/50 bg-[var(--ok-bg)] px-3 py-1.5 text-xs font-bold text-[var(--ok)] transition-colors hover:opacity-90 whitespace-nowrap"
            >
              <Flag className="h-3.5 w-3.5" />
              {a.timerFinishSave}
            </button>
          )}

          {elapsedMs > 0 && (
            <button
              type="button"
              onClick={handleReset}
              title={a.timerReset}
              aria-label={a.timerReset}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {state.running && (
        <p className="mt-2 text-[11px] text-[var(--brass)]">{a.timerRunningHint}</p>
      )}
      {feedback && (
        <p className="mt-2 text-xs font-semibold text-[var(--ok)]">{feedback}</p>
      )}
    </div>
  );
};
