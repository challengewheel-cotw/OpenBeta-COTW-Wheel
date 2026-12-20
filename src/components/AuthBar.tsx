import React, { useEffect, useState } from 'react';
import { LogOut, User, X } from 'lucide-react';
import { AppStrings } from '../data/hardcoreChallenges';
import { HunterProfile } from '../utils/leaderboardStore';

interface AuthBarProps {
  profile: HunterProfile | null;
  a: AppStrings;
  closeLabel: string;
  onSignIn: (name: string) => void;
  onSignOut: () => void;
}

export const AuthBar: React.FC<AuthBarProps> = ({
  profile,
  a,
  closeLabel,
  onSignIn,
  onSignOut,
}) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(profile?.name || '');

  useEffect(() => {
    if (open) setDraft(profile?.name || '');
  }, [open, profile]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim().slice(0, 28);
    if (!cleaned) return;
    onSignIn(cleaned);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
          profile
            ? 'border-[var(--brass)]/50 bg-[var(--brass)]/14 text-[var(--ink)] hover:bg-[var(--brass)]/25'
            : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
        }`}
      >
        <User className="h-3.5 w-3.5 text-[var(--brass)]" />
        <span className="max-w-[76px] truncate hidden sm:inline">
          {profile ? profile.name : a.authSignIn}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={a.authProfileTitle}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/72 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
                  {a.authProfileTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {a.authProfileHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={closeLabel}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                maxLength={28}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={a.authNamePlaceholder}
                autoFocus
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="w-full rounded-xl bg-[var(--brass)] py-2.5 text-sm font-bold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)] disabled:opacity-50"
              >
                {profile ? a.authSwitchBtn : a.authSignIn}
              </button>
            </form>

            {profile && (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setOpen(false);
                }}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] py-2 text-xs font-semibold text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--miss)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                {a.authSignOut} ({profile.name})
              </button>
            )}

            <p className="mt-3 text-center text-[11px] text-[var(--ink-muted)]">
              {a.authLocalNote}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
