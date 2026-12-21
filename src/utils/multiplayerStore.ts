import {
  Unsubscribe,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { BingoCategory, BingoDifficulty } from '../data/bingoData';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';

export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface BingoRoomDoc {
  roomId: string;
  hostUid: string;
  seed: string;
  diff: 'all' | BingoDifficulty;
  cat: 'all' | BingoCategory;
  freeCenter: boolean;
  status: RoomStatus;
  winnerUid: string;
  winnerName: string;
  winnerTimeMs: number;
}

export interface BingoPlayerDoc {
  playerUid: string;
  roomId: string;
  displayName: string;
  checkedCount: number;
  linesCount: number;
  isBlackout: boolean;
  finishedAtMs: number;
  status: 'playing' | 'bingo' | 'blackout';
}

export interface RogueRoomDoc {
  roomId: string;
  hostUid: string;
  difficulty: 'standard' | 'brutal';
  status: RoomStatus;
}

export interface RoguePlayerDoc {
  playerUid: string;
  roomId: string;
  displayName: string;
  stage: number;
  score: number;
  jokers: number;
  shields: number;
  bonusPct: number;
  upgradesCount: number;
  alive: boolean;
  cause: string;
}

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(prefix: 'BNG' | 'RGL'): string {
  const digits = Array.from({ length: 4 }, () =>
    ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)]
  ).join('');
  return `${prefix}-${digits}`;
}

export function sanitizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
}

export function sanitizeSeedCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
  return cleaned.length >= 3 ? cleaned : 'COTW-SEED';
}

export function sanitizeDisplayName(raw?: string | null): string {
  const cleaned = (raw || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  return cleaned.length >= 1 ? cleaned : 'Hunter';
}

export function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Math.round(val)));
}

// ============================================================
// BINGO MULTIPLAYER API
// ============================================================

export async function createBingoRoom(params: {
  seed: string;
  diff: 'all' | BingoDifficulty;
  cat: 'all' | BingoCategory;
  freeCenter: boolean;
  displayName: string;
  initialCheckedCount: number;
  initialLinesCount: number;
}): Promise<BingoRoomDoc> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  const roomId = generateRoomCode('BNG');
  const safeSeed = sanitizeSeedCode(params.seed);
  const safeName = sanitizeDisplayName(params.displayName);
  const roomRef = doc(db, 'bingoRooms', roomId);
  const playerRef = doc(db, 'bingoRooms', roomId, 'players', user.uid);
  const checkedCount = clampInt(params.initialCheckedCount, 0, 25);
  const linesCount = clampInt(params.initialLinesCount, 0, 12);
  const isBlackout = checkedCount === 25;

  const roomData: BingoRoomDoc = {
    roomId,
    hostUid: user.uid,
    seed: safeSeed,
    diff: params.diff,
    cat: params.cat,
    freeCenter: Boolean(params.freeCenter),
    status: 'waiting',
    winnerUid: '',
    winnerName: '',
    winnerTimeMs: 0,
  };

  try {
    const batch = writeBatch(db);
    batch.set(roomRef, {
      ...roomData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(playerRef, {
      playerUid: user.uid,
      roomId,
      displayName: safeName,
      checkedCount,
      linesCount,
      isBlackout,
      finishedAtMs: 0,
      status: isBlackout ? 'blackout' : linesCount > 0 ? 'bingo' : 'playing',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return roomData;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `bingoRooms/${roomId}`);
  }
}

export async function joinBingoRoom(
  rawRoomId: string,
  displayName: string,
  checkedCount: number,
  linesCount: number
): Promise<BingoRoomDoc | null> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  const roomId = sanitizeRoomCode(rawRoomId);
  if (roomId.length < 4) return null;

  const roomPath = `bingoRooms/${roomId}`;
  let roomData: BingoRoomDoc;
  try {
    const snap = await getDoc(doc(db, 'bingoRooms', roomId));
    if (!snap.exists()) return null;
    const d = snap.data();
    roomData = {
      roomId: d.roomId,
      hostUid: d.hostUid,
      seed: d.seed,
      diff: d.diff,
      cat: d.cat,
      freeCenter: Boolean(d.freeCenter),
      status: d.status,
      winnerUid: d.winnerUid || '',
      winnerName: d.winnerName || '',
      winnerTimeMs: Number(d.winnerTimeMs) || 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, roomPath);
  }

  const playerPath = `bingoRooms/${roomId}/players/${user.uid}`;
  const playerRef = doc(db, 'bingoRooms', roomId, 'players', user.uid);
  const safeName = sanitizeDisplayName(displayName);
  const safeChecked = clampInt(checkedCount, 0, 25);
  const safeLines = clampInt(linesCount, 0, 12);
  const isBlackout = safeChecked === 25;

  try {
    const existing = await getDoc(playerRef);
    if (!existing.exists()) {
      await setDoc(playerRef, {
        playerUid: user.uid,
        roomId,
        displayName: safeName,
        checkedCount: safeChecked,
        linesCount: safeLines,
        isBlackout,
        finishedAtMs: 0,
        status: isBlackout ? 'blackout' : safeLines > 0 ? 'bingo' : 'playing',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(playerRef, {
        displayName: safeName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, playerPath);
  }

  return roomData;
}

export async function leaveBingoRoom(roomId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const cleanId = sanitizeRoomCode(roomId);
  const path = `bingoRooms/${cleanId}/players/${user.uid}`;
  try {
    await deleteDoc(doc(db, 'bingoRooms', cleanId, 'players', user.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateBingoRoomStatus(
  roomId: string,
  status: 'playing' | 'finished'
): Promise<void> {
  const cleanId = sanitizeRoomCode(roomId);
  const path = `bingoRooms/${cleanId}`;
  try {
    await updateDoc(doc(db, 'bingoRooms', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncBingoPlayerProgress(params: {
  roomId: string;
  displayName: string;
  checkedCount: number;
  linesCount: number;
  finishedAtMs: number;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const cleanId = sanitizeRoomCode(params.roomId);
  const checkedCount = clampInt(params.checkedCount, 0, 25);
  const linesCount = clampInt(params.linesCount, 0, 12);
  const isBlackout = checkedCount === 25;
  const status: 'playing' | 'bingo' | 'blackout' = isBlackout
    ? 'blackout'
    : linesCount > 0
      ? 'bingo'
      : 'playing';
  const finishedAtMs = linesCount > 0 ? clampInt(params.finishedAtMs, 0, 86400000) : 0;
  const path = `bingoRooms/${cleanId}/players/${user.uid}`;
  try {
    await updateDoc(doc(db, 'bingoRooms', cleanId, 'players', user.uid), {
      displayName: sanitizeDisplayName(params.displayName),
      checkedCount,
      linesCount,
      isBlackout,
      finishedAtMs,
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function claimBingoRoomWin(params: {
  roomId: string;
  displayName: string;
  elapsedMs: number;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const cleanId = sanitizeRoomCode(params.roomId);
  const path = `bingoRooms/${cleanId}`;
  try {
    await updateDoc(doc(db, 'bingoRooms', cleanId), {
      winnerUid: user.uid,
      winnerName: sanitizeDisplayName(params.displayName),
      winnerTimeMs: clampInt(params.elapsedMs, 100, 86400000),
      status: 'finished',
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Another player may have already won and locked the room — safe to ignore silently
  }
}

export function subscribeBingoRoom(
  roomId: string,
  onRoom: (room: BingoRoomDoc | null) => void,
  onPlayers: (players: BingoPlayerDoc[]) => void
): Unsubscribe {
  const cleanId = sanitizeRoomCode(roomId);
  const roomPath = `bingoRooms/${cleanId}`;
  const playersPath = `bingoRooms/${cleanId}/players`;

  const unsubRoom = onSnapshot(
    doc(db, 'bingoRooms', cleanId),
    (snap) => {
      if (!snap.exists()) {
        onRoom(null);
        return;
      }
      const d = snap.data();
      onRoom({
        roomId: d.roomId,
        hostUid: d.hostUid,
        seed: d.seed,
        diff: d.diff,
        cat: d.cat,
        freeCenter: Boolean(d.freeCenter),
        status: d.status,
        winnerUid: d.winnerUid || '',
        winnerName: d.winnerName || '',
        winnerTimeMs: Number(d.winnerTimeMs) || 0,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, roomPath);
    }
  );

  const unsubPlayers = onSnapshot(
    query(collection(db, 'bingoRooms', cleanId, 'players'), limit(25)),
    (snap) => {
      const list: BingoPlayerDoc[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          playerUid: d.playerUid,
          roomId: d.roomId,
          displayName: d.displayName || 'Hunter',
          checkedCount: Number(d.checkedCount) || 0,
          linesCount: Number(d.linesCount) || 0,
          isBlackout: Boolean(d.isBlackout),
          finishedAtMs: Number(d.finishedAtMs) || 0,
          status: d.status || 'playing',
        };
      });
      list.sort(
        (a, b) =>
          b.linesCount - a.linesCount ||
          b.checkedCount - a.checkedCount ||
          (a.finishedAtMs || 9e9) - (b.finishedAtMs || 9e9)
      );
      onPlayers(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, playersPath);
    }
  );

  return () => {
    unsubRoom();
    unsubPlayers();
  };
}

// ============================================================
// ROGUELIKE MULTIPLAYER API
// ============================================================

export async function createRogueRoom(params: {
  difficulty: 'standard' | 'brutal';
  displayName: string;
  initial: Omit<RoguePlayerDoc, 'playerUid' | 'roomId' | 'displayName'>;
}): Promise<RogueRoomDoc> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  const roomId = generateRoomCode('RGL');
  const safeName = sanitizeDisplayName(params.displayName);
  const roomRef = doc(db, 'rogueRooms', roomId);
  const playerRef = doc(db, 'rogueRooms', roomId, 'players', user.uid);

  const roomData: RogueRoomDoc = {
    roomId,
    hostUid: user.uid,
    difficulty: params.difficulty,
    status: 'waiting',
  };

  try {
    const batch = writeBatch(db);
    batch.set(roomRef, {
      ...roomData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(playerRef, {
      playerUid: user.uid,
      roomId,
      displayName: safeName,
      stage: clampInt(params.initial.stage, 1, 999),
      score: clampInt(params.initial.score, 0, 10000000),
      jokers: clampInt(params.initial.jokers, 0, 99),
      shields: clampInt(params.initial.shields, 0, 99),
      bonusPct: clampInt(params.initial.bonusPct, 0, 5000),
      upgradesCount: clampInt(params.initial.upgradesCount, 0, 500),
      alive: Boolean(params.initial.alive),
      cause: (params.initial.cause || '').slice(0, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return roomData;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rogueRooms/${roomId}`);
  }
}

export async function joinRogueRoom(
  rawRoomId: string,
  displayName: string,
  initial: Omit<RoguePlayerDoc, 'playerUid' | 'roomId' | 'displayName'>
): Promise<RogueRoomDoc | null> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  const roomId = sanitizeRoomCode(rawRoomId);
  if (roomId.length < 4) return null;

  let roomData: RogueRoomDoc;
  try {
    const snap = await getDoc(doc(db, 'rogueRooms', roomId));
    if (!snap.exists()) return null;
    const d = snap.data();
    roomData = {
      roomId: d.roomId,
      hostUid: d.hostUid,
      difficulty: d.difficulty,
      status: d.status,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `rogueRooms/${roomId}`);
  }

  const playerPath = `rogueRooms/${roomId}/players/${user.uid}`;
  const playerRef = doc(db, 'rogueRooms', roomId, 'players', user.uid);
  const safeName = sanitizeDisplayName(displayName);
  try {
    const existing = await getDoc(playerRef);
    const payload = {
      displayName: safeName,
      stage: clampInt(initial.stage, 1, 999),
      score: clampInt(initial.score, 0, 10000000),
      jokers: clampInt(initial.jokers, 0, 99),
      shields: clampInt(initial.shields, 0, 99),
      bonusPct: clampInt(initial.bonusPct, 0, 5000),
      upgradesCount: clampInt(initial.upgradesCount, 0, 500),
      alive: Boolean(initial.alive),
      cause: (initial.cause || '').slice(0, 80),
    };
    if (!existing.exists()) {
      await setDoc(playerRef, {
        playerUid: user.uid,
        roomId,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(playerRef, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, playerPath);
  }

  return roomData;
}

export async function leaveRogueRoom(roomId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const cleanId = sanitizeRoomCode(roomId);
  try {
    await deleteDoc(doc(db, 'rogueRooms', cleanId, 'players', user.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `rogueRooms/${cleanId}/players/${user.uid}`);
  }
}

export async function updateRogueRoomStatus(
  roomId: string,
  status: 'playing' | 'finished'
): Promise<void> {
  const cleanId = sanitizeRoomCode(roomId);
  try {
    await updateDoc(doc(db, 'rogueRooms', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rogueRooms/${cleanId}`);
  }
}

export async function syncRoguePlayerProgress(params: {
  roomId: string;
  displayName: string;
  stage: number;
  score: number;
  jokers: number;
  shields: number;
  bonusPct: number;
  upgradesCount: number;
  alive: boolean;
  cause: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const cleanId = sanitizeRoomCode(params.roomId);
  const path = `rogueRooms/${cleanId}/players/${user.uid}`;
  try {
    await updateDoc(doc(db, 'rogueRooms', cleanId, 'players', user.uid), {
      displayName: sanitizeDisplayName(params.displayName),
      stage: clampInt(params.stage, 1, 999),
      score: clampInt(params.score, 0, 10000000),
      jokers: clampInt(params.jokers, 0, 99),
      shields: clampInt(params.shields, 0, 99),
      bonusPct: clampInt(params.bonusPct, 0, 5000),
      upgradesCount: clampInt(params.upgradesCount, 0, 500),
      alive: Boolean(params.alive),
      cause: (params.cause || '').slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeRogueRoom(
  roomId: string,
  onRoom: (room: RogueRoomDoc | null) => void,
  onPlayers: (players: RoguePlayerDoc[]) => void
): Unsubscribe {
  const cleanId = sanitizeRoomCode(roomId);
  const roomPath = `rogueRooms/${cleanId}`;
  const playersPath = `rogueRooms/${cleanId}/players`;

  const unsubRoom = onSnapshot(
    doc(db, 'rogueRooms', cleanId),
    (snap) => {
      if (!snap.exists()) {
        onRoom(null);
        return;
      }
      const d = snap.data();
      onRoom({
        roomId: d.roomId,
        hostUid: d.hostUid,
        difficulty: d.difficulty,
        status: d.status,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, roomPath);
    }
  );

  const unsubPlayers = onSnapshot(
    query(collection(db, 'rogueRooms', cleanId, 'players'), limit(25)),
    (snap) => {
      const list: RoguePlayerDoc[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          playerUid: d.playerUid,
          roomId: d.roomId,
          displayName: d.displayName || 'Hunter',
          stage: Number(d.stage) || 1,
          score: Number(d.score) || 0,
          jokers: Number(d.jokers) || 0,
          shields: Number(d.shields) || 0,
          bonusPct: Number(d.bonusPct) || 0,
          upgradesCount: Number(d.upgradesCount) || 0,
          alive: Boolean(d.alive),
          cause: d.cause || '',
        };
      });
      list.sort(
        (a, b) =>
          (b.alive ? 1 : 0) - (a.alive ? 1 : 0) ||
          b.score - a.score ||
          b.stage - a.stage
      );
      onPlayers(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, playersPath);
    }
  );

  return () => {
    unsubRoom();
    unsubPlayers();
  };
}
