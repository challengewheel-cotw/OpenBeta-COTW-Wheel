import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, Laptop, Share, Smartphone, X } from 'lucide-react';
import { AppStrings } from '../data/hardcoreChallenges';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  a: AppStrings;
  closeLabel: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ a, closeLabel }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isEmbedded, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuide]);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuide(true);
  };

  const tabUrl = typeof window !== 'undefined' ? window.location.href : './';

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        title={a.installAppBtn}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--brass)]/55 bg-[var(--brass)]/16 px-2.5 text-xs font-semibold text-[var(--brass)] transition-colors hover:bg-[var(--brass)] hover:text-[var(--brass-ink)] whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{a.installAppBtn}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brass)]/18 text-[var(--brass)]">
                  <Download className="h-5 w-5" />
                </div>
                <h3 className="font-display text-2xl font-bold leading-tight text-[var(--ink)]">
                  {a.installModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={closeLabel}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              {isInstallable && (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brass)] px-4 py-2.5 text-sm font-bold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)]"
                >
                  <Download className="h-4 w-4" />
                  {a.installAppBtn}
                </button>
              )}

              {isEmbedded && (
                <div className="rounded-xl border border-[var(--brass)]/40 bg-[var(--brass)]/10 p-3.5">
                  <p className="text-xs leading-relaxed text-[var(--ink)]">{a.installIframeHint}</p>
                  <a
                    href={tabUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[var(--brass)] px-3.5 py-2 text-xs font-bold text-[var(--brass-ink)] transition-colors hover:bg-[var(--brass-bright)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {a.installOpenTabBtn}
                  </a>
                </div>
              )}

              {isIOS ? (
                <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)]/70 p-3.5">
                  <p className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                    <Share className="h-4 w-4 text-[var(--brass)]" />
                    {a.installIosTitle}
                  </p>
                  <ol className="mt-2 space-y-1.5 text-xs text-[var(--ink-muted)]">
                    <li>1. {a.installIosStep1}</li>
                    <li>2. {a.installIosStep2}</li>
                  </ol>
                </div>
              ) : isAndroid ? (
                <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)]/70 p-3.5">
                  <p className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                    <Smartphone className="h-4 w-4 text-[var(--brass)]" />
                    {a.installAndroidTitle}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {a.installAndroidStep}
                  </p>
                </div>
              ) : (
                <div className="grid gap-2.5">
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)]/70 p-3.5">
                    <p className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                      <Laptop className="h-4 w-4 text-[var(--brass)]" />
                      {a.installDesktopTitle}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {a.installDesktopStep}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)]/70 p-3.5">
                    <p className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                      <Smartphone className="h-4 w-4 text-[var(--brass)]" />
                      {a.installAndroidTitle} / {a.installIosTitle}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {a.installAndroidStep}
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[var(--line)] bg-[var(--canvas)]/70 p-3.5">
                <a
                  href="./theHunter-Challenge-Rad.html"
                  download="theHunter-Challenge-Rad.html"
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--brass)]/50 bg-[var(--brass)]/14 px-3.5 py-2 text-xs font-bold text-[var(--brass)] transition-colors hover:bg-[var(--brass)] hover:text-[var(--brass-ink)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  {a.installOfflineBtn}
                </a>
                <p className="mt-1.5 text-center text-[11px] text-[var(--ink-muted)]">
                  {a.installOfflineHint}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full rounded-xl border border-[var(--line)] bg-[var(--canvas)] py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)]"
            >
              {closeLabel}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
