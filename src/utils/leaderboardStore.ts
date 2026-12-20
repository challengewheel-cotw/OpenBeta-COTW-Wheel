export interface HunterProfile {
  name: string;
  signedInAt: number;
}

export interface SpeedrunEntry {
  id: string;
  hunter: string;
  mode: 'normal' | 'hardcore';
  reserveId: string;
  reserveName: string;
  challengeId: string;
  challengeText: string;
  weapons: string[];
  elapsedMs: number;
  createdAt: number;
}

const PROFILE_KEY = 'hcw_hunter_profile_v1';
const LB_KEY = 'hcw_speedrun_lb_v1';

export function formatElapsedMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const totalSec = Math.floor(safe / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const centi = Math.floor((safe % 1000) / 10);
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) {
    const remMins = mins % 60;
    return `${hrs}:${String(remMins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centi).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centi).padStart(2, '0')}`;
}

export function loadHunterProfile(): HunterProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || typeof p.name !== 'string' || !p.name.trim()) return null;
    return {
      name: p.name.trim().slice(0, 28),
      signedInAt: Number.isFinite(p.signedInAt) ? p.signedInAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveHunterProfile(profile: HunterProfile | null): void {
  try {
    if (!profile) {
      localStorage.removeItem(PROFILE_KEY);
    } else {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    }
  } catch {
    // ignore storage errors
  }
}

export function loadSpeedrunEntries(): SpeedrunEntry[] {
  try {
    const raw = localStorage.getItem(LB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is SpeedrunEntry =>
          Boolean(e) &&
          typeof e.id === 'string' &&
          typeof e.hunter === 'string' &&
          (e.mode === 'normal' || e.mode === 'hardcore') &&
          typeof e.reserveName === 'string' &&
          typeof e.challengeText === 'string' &&
          Number.isFinite(e.elapsedMs) &&
          e.elapsedMs > 0
      )
      .slice(0, 300);
  } catch {
    return [];
  }
}

export function saveSpeedrunEntries(entries: SpeedrunEntry[]): void {
  try {
    localStorage.setItem(LB_KEY, JSON.stringify(entries.slice(0, 300)));
  } catch {
    // ignore storage errors
  }
}

export function mergeImportedEntries(
  existing: SpeedrunEntry[],
  importedRaw: unknown
): SpeedrunEntry[] | null {
  if (!Array.isArray(importedRaw)) return null;
  const byId = new Map<string, SpeedrunEntry>();
  existing.forEach((e) => byId.set(e.id, e));
  let validCount = 0;
  for (const item of importedRaw) {
    if (
      item &&
      typeof item === 'object' &&
      typeof (item as SpeedrunEntry).id === 'string' &&
      typeof (item as SpeedrunEntry).hunter === 'string' &&
      ((item as SpeedrunEntry).mode === 'normal' || (item as SpeedrunEntry).mode === 'hardcore') &&
      typeof (item as SpeedrunEntry).reserveName === 'string' &&
      typeof (item as SpeedrunEntry).challengeText === 'string' &&
      Number.isFinite((item as SpeedrunEntry).elapsedMs) &&
      (item as SpeedrunEntry).elapsedMs > 0
    ) {
      const safe = item as SpeedrunEntry;
      byId.set(safe.id, {
        id: safe.id.slice(0, 80),
        hunter: safe.hunter.trim().slice(0, 28) || 'Hunter',
        mode: safe.mode,
        reserveId: typeof safe.reserveId === 'string' ? safe.reserveId.slice(0, 48) : 'custom',
        reserveName: safe.reserveName.slice(0, 60),
        challengeId: typeof safe.challengeId === 'string' ? safe.challengeId.slice(0, 80) : safe.challengeText.slice(0, 40),
        challengeText: safe.challengeText.slice(0, 240),
        weapons: Array.isArray(safe.weapons)
          ? safe.weapons.filter((w): w is string => typeof w === 'string').slice(0, 7)
          : [],
        elapsedMs: Math.max(100, Math.floor(safe.elapsedMs)),
        createdAt: Number.isFinite(safe.createdAt) ? safe.createdAt : Date.now(),
      });
      validCount++;
    }
  }
  if (validCount === 0) return null;
  return [...byId.values()].sort((a, b) => a.elapsedMs - b.elapsedMs).slice(0, 300);
}
