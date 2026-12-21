import React, { useEffect } from 'react';
import { Flame, X } from 'lucide-react';

export interface DrawerNavItem<T extends string> {
  key: T;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
}

interface SidebarDrawerProps<T extends string> {
  open: boolean;
  activeKey: T;
  items: Array<DrawerNavItem<T>>;
  appTitle: string;
  appSubtitle: string;
  menuTitle: string;
  closeLabel: string;
  hardcoreMode: boolean;
  hardcoreLabel: string;
  mythicChanceText: string;
  mythicTokens: number;
  mythicChanceLabel?: string;
  mythicTokensLabel?: string;
  onSelect: (key: T) => void;
  onClose: () => void;
}

export function SidebarDrawer<T extends string>({
  open,
  activeKey,
  items,
  appTitle,
  appSubtitle,
  menuTitle,
  closeLabel,
  hardcoreMode,
  hardcoreLabel,
  mythicChanceText,
  mythicTokens,
  mythicChanceLabel = 'Chance',
  mythicTokensLabel = 'Tokens',
  onSelect,
  onClose,
}: SidebarDrawerProps<T>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-[90] transition-opacity duration-200 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
    >
      {/* Blurred backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-[3px]"
      />

      {/* Slide-out left drawer (264px wide) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={menuTitle}
        className={`absolute inset-y-0 left-0 flex w-[264px] max-w-[85vw] flex-col border-r border-[var(--line)] bg-[var(--canvas)] shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--line)] px-4">
          <div className="min-w-0">
            <p className="font-display truncate text-lg font-bold tracking-tight text-[var(--ink)]">
              {appTitle} <span className="text-[var(--brass)]">{appSubtitle}</span>
            </p>
            <p className="text-[11px] font-medium tracking-[0.08em] text-[var(--ink-muted)] uppercase">
              {menuTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={menuTitle}>
          <ul className="space-y-1">
            {items.map((item) => {
              const active = item.key === activeKey;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item.key);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-[var(--brass)]/14 text-[var(--brass)]'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={active ? 'text-[var(--brass)]' : 'text-[var(--ink-muted)]'}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="font-mono-tab shrink-0 text-[11px] font-semibold text-[var(--ink-muted)]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Drawer Status Summary (clean hairline, zero pills) */}
        <div className="border-t border-[var(--line)] px-4 py-3.5 text-xs">
          {hardcoreMode && (
            <div className="mb-2.5 flex items-center gap-2 font-semibold text-[#ef4b54]">
              <Flame className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{hardcoreLabel}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[var(--ink-muted)] tabular-nums">
            <span>{mythicChanceLabel}</span>
            <span className="font-mono-tab font-semibold text-[var(--brass)]">{mythicChanceText}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[var(--ink-muted)] tabular-nums">
            <span>{mythicTokensLabel}</span>
            <span className="font-mono-tab font-semibold text-[var(--ink)]">{mythicTokens}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
