import type { LeaderboardEntry } from './profiles';
import { BigNum } from './big';

export type LiveStatus = 'live' | 'offline' | 'disabled';

const BASE_URL = (import.meta.env.VITE_LEADERBOARD_URL ?? '').replace(/\/+$/, '');

export function leaderboardConfigured(): boolean {
  return BASE_URL.length > 0;
}

const NAME_MAX = 20;

function sanitizeName(name: string): string {
  return name.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, NAME_MAX) || 'Noob';
}

/** Pull the current live board from the Cloudflare Worker backend. */
export async function fetchLiveLeaderboard(signal?: AbortSignal): Promise<LeaderboardEntry[]> {
  if (!leaderboardConfigured()) throw new Error('vite env VITE_LEADERBOARD_URL not configured');
  const res = await fetch(`${BASE_URL}/api/leaderboard`, { signal });
  if (!res.ok) throw new Error(`leaderboard request failed: ${res.status}`);
  const json = (await res.json()) as { entries?: unknown[] };
  const list = json?.entries;
  if (!Array.isArray(list)) throw new Error('unexpected leaderboard payload');
  return list.map((raw): LeaderboardEntry => {
    const e = (raw ?? {}) as Record<string, unknown>;
    const m = Number(e.total_m ?? 0);
    const big = BigNum.parse({ bm: m, be: Number(e.total_e ?? 0), z: !(m > 0) });
    return {
      profileId: typeof e.profileId === 'string' ? e.profileId : '',
      name: sanitizeName(typeof e.name === 'string' ? e.name : 'Noob'),
      totalEarned: big,
      rebirths: Number(e.rebirths ?? 0),
      ascensions: Number(e.ascensions ?? 0),
      playtimeSec: Number(e.playtimeSec ?? 0),
    };
  });
}

interface UploadEntry {
  profileId: string;
  name: string;
  total_m: number;
  total_e: number;
  rebirths: number;
  ascensions: number;
  playtimeSec: number;
}

let lastSubmittedSig = '';

/** Push a player's current stats to the backend (best-effort, never throws). */
export async function submitLiveEntry(entry: LeaderboardEntry, force = false): Promise<boolean> {
  if (!leaderboardConfigured()) return false;
  const payload: UploadEntry = {
    profileId: (entry.profileId || '').slice(0, 64),
    name: sanitizeName(entry.name),
    total_m: entry.totalEarned.m,
    total_e: entry.totalEarned.e,
    rebirths: entry.rebirths,
    ascensions: entry.ascensions,
    playtimeSec: Math.max(0, Math.floor(entry.playtimeSec)),
  };
  // Only upload when the visible stats actually changed (or on manual refresh).
  const sig = `${payload.profileId}|${payload.name}|${payload.total_m}|${payload.total_e}|${payload.rebirths}|${payload.ascensions}|${payload.playtimeSec}`;
  if (!force && sig === lastSubmittedSig) return false;
  lastSubmittedSig = sig;
  try {
    const res = await fetch(`${BASE_URL}/api/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}