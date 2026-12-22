import type { GameState } from './types';
import { BigNum } from './big';

/** A player profile / username recorded on this device. */
export interface PlayerProfile {
  id: string;
  name: string;
  createdAt: number;
  lastPlayed: number;
  playtimeSec: number;
}

/** One row on the leaderboard, keyed by profile id. */
export interface LeaderboardEntry {
  profileId: string;
  name: string;
  /** Lifetime coins (BigNum serialized) — the "points" metric. */
  totalEarned: BigNum;
  rebirths: number;
  ascensions: number;
  playtimeSec: number;
}

/** The whole on-device data store. */
export interface GlobalData {
  version: number;
  profiles: PlayerProfile[];
  currentProfileId: string | null;
  saves: Record<string, GameState>;
  leaderboard: Record<string, LeaderboardEntry>;
}

export type LeaderboardMetric = 'points' | 'rebirths' | 'ascensions' | 'playtime';

let uid = 0;
export function makeId(): string {
  uid += 1;
  return `${Date.now().toString(36)}-${uid}-${Math.random().toString(36).slice(2, 8)}`;
}

export function makeProfile(name: string): PlayerProfile {
  const now = Date.now();
  return { id: makeId(), name: name.trim() || 'Noob', createdAt: now, lastPlayed: now, playtimeSec: 0 };
}

/** Build a leaderboard row from a profile + its current game state. */
export function buildLeaderboardEntry(profile: PlayerProfile, s: GameState): LeaderboardEntry {
  return {
    profileId: profile.id,
    name: profile.name,
    totalEarned: BigNum.parse(s.totalEarned),
    rebirths: s.rebirths,
    ascensions: s.ascensions,
    playtimeSec: s.playtimeSec,
  };
}

export function sortLeaderboard(
  entries: LeaderboardEntry[],
  metric: LeaderboardMetric,
): LeaderboardEntry[] {
  const cmp = (a: LeaderboardEntry, b: LeaderboardEntry): number => {
    switch (metric) {
      case 'points': return BigNum.parse(a.totalEarned).cmp(BigNum.parse(b.totalEarned));
      case 'rebirths': return a.rebirths - b.rebirths;
      case 'ascensions': return a.ascensions - b.ascensions;
      case 'playtime': return a.playtimeSec - b.playtimeSec;
    }
  };
  return [...entries].sort((a, b) => cmp(b, a)); // descending
}

/** Rebuild leaderboard rows loaded from storage so their BigNums are real instances. */
export function normalizeLeaderboard(leaderboard: Record<string, unknown> | undefined): Record<string, LeaderboardEntry> {
  const out: Record<string, LeaderboardEntry> = {};
  for (const [id, e] of Object.entries(leaderboard ?? {})) {
    if (!e || typeof e !== 'object') continue;
    const r = e as Record<string, unknown>;
    out[id] = {
      profileId: typeof r.profileId === 'string' ? r.profileId : id,
      name: typeof r.name === 'string' ? r.name : 'Noob',
      totalEarned: BigNum.parse(r.totalEarned),
      rebirths: typeof r.rebirths === 'number' ? r.rebirths : 0,
      ascensions: typeof r.ascensions === 'number' ? r.ascensions : 0,
      playtimeSec: typeof r.playtimeSec === 'number' ? r.playtimeSec : 0,
    };
  }
  return out;
}

export function formatPlaytime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
