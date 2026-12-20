import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  label: string;
  iosTitle: string;
  iosStep1: string;
  iosStep2: string;
  closeLabel: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  label,
  iosTitle,
  iosStep1,
  iosStep2,
  closeLabel,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        title={label}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--brass)]/50 bg-[var(--brass)]/14 px-2.5 text-xs font-semibold text-[var(--brass)] transition-colors hover:bg-[var(--brass)] hover:text-[var(--brass-ink)] whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden lg:inline">{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIosGuide(true)}
          title={label}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--brass)]/45 bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--brass)] transition-colors hover:bg-[var(--surface-hover)] whitespace-nowrap"
        >
          <Share className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{label}</span>
        </button>

        {showIosGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setShowIosGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-2xl font-bold text-[var(--ink)]">{iosTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIosGuide(false)}
                  aria-label={closeLabel}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--line)] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-[var(--ink-muted)]">
                <li>1. {iosStep1}</li>
                <li>2. {iosStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="mt-5 w-full rounded-xl bg-[var(--brass)] py-2.5 text-sm font-bold text-[var(--brass-ink)]"
              >
                {closeLabel}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
