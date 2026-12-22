import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LeaderboardEntry } from './profiles';
import { fetchLiveLeaderboard, leaderboardConfigured, submitLiveEntry } from './live';
import type { LiveStatus } from './live';

const POLL_MS = 30_000;

export interface LiveBoard {
  entries: LeaderboardEntry[];
  status: LiveStatus;
  lastSync: number;
  refresh: () => void;
}

/**
 * Live leaderboard sync. Polls the remote board, submits the current player's
 * stats, and falls back to the on-device entries whenever the network is
 * unavailable or the backend URL is not configured.
 */
export function useLeaderboard(
  localEntries: LeaderboardEntry[],
  getMyEntry: () => LeaderboardEntry | null,
): LiveBoard {
  const myEntryRef = useRef(getMyEntry);
  myEntryRef.current = getMyEntry;

  const [remote, setRemote] = useState<LeaderboardEntry[] | null>(null);
  const [status, setStatus] = useState<LiveStatus>(leaderboardConfigured() ? 'offline' : 'disabled');
  const [lastSync, setLastSync] = useState(0);

  const inFlightRef = useRef(false);
  const poll = useCallback(async (forceSubmit = false) => {
    if (!leaderboardConfigured() || inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const next = await fetchLiveLeaderboard();
      setRemote(next);
      setLastSync(Date.now());
      setStatus('live');
    } catch {
      setStatus((s) => (s === 'live' ? 'offline' : s));
    } finally {
      inFlightRef.current = false;
    }
    const mine = myEntryRef.current();
    if (mine) void submitLiveEntry(mine, forceSubmit);
  }, []);

  useEffect(() => {
    if (!leaderboardConfigured()) return;
    void poll(true);
    const id = window.setInterval(() => {
      // Don't poll while the tab is hidden — resume immediately on return.
      if (!document.hidden) void poll();
    }, POLL_MS);
    const onVisible = () => { if (!document.hidden) void poll(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [poll]);

  const entries = useMemo(
    () => (remote && remote.length > 0 ? remote : localEntries),
    [remote, localEntries],
  );

  const refresh = useCallback(() => void poll(true), [poll]);

  return { entries, status, lastSync, refresh };
}
