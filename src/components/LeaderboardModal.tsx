import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { LeaderboardEntry, LeaderboardMetric } from '../game/profiles';
import { formatPlaytime, sortLeaderboard } from '../game/profiles';
import type { LiveStatus } from '../game/live';
import { fmt } from '../game/format';
import { chime } from '../game/sound';
import { Coin } from './ui';
import { cn } from '../utils/cn';

const METRICS: { id: LeaderboardMetric; label: string; icon: string }[] = [
  { id: 'points', label: 'Points', icon: '💰' },
  { id: 'rebirths', label: 'Rebirths', icon: '♻️' },
  { id: 'ascensions', label: 'Ascension', icon: '🌟' },
  { id: 'playtime', label: 'Playtime', icon: '⏱️' },
];

const MEDALS = ['🥇', '🥈', '🥉'];

function StatusPill({ status, lastSync }: { status: LiveStatus; lastSync: number }) {
  if (status === 'disabled') {
    return (
      <span className="m-chip">💾 On this device</span>
    );
  }
  if (status === 'live') {
    const when = lastSync ? ` · ${new Date(lastSync).toLocaleTimeString()}` : '';
    return (
      <span className="m-chip m-chip-green">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
        Live{when}
      </span>
    );
  }
  return (
    <span className="m-chip m-chip-gold">
      📴 Offline · device data
    </span>
  );
}

export function LeaderboardModal({
  entries,
  currentProfileId,
  status = 'disabled',
  lastSync = 0,
  onRefresh,
  onClose,
  muted,
}: {
  entries: LeaderboardEntry[];
  currentProfileId: string | null;
  status?: LiveStatus;
  lastSync?: number;
  onRefresh?: () => void;
  onClose: () => void;
  muted: boolean;
}) {
  const [metric, setMetric] = useState<LeaderboardMetric>('points');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const rows = useMemo(() => sortLeaderboard(entries, metric), [entries, metric]);

  const valueFor = (e: LeaderboardEntry): string => {
    switch (metric) {
      case 'points': return fmt(e.totalEarned);
      case 'rebirths': return fmt(e.rebirths);
      case 'ascensions': return fmt(e.ascensions);
      case 'playtime': return formatPlaytime(e.playtimeSec);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="deck-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 24 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        onClick={(e) => e.stopPropagation()}
        className="deck-modal w-full max-w-md"
      >
        <div className="modal-head">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="modal-icon-tile lb-podium-tile">🏆</span>
            <div className="min-w-0">
              <div className="modal-kicker">HALL OF FAME</div>
              <h2 className="modal-title">Leaderboard</h2>
              <p className="modal-sub">Ranked by {METRICS.find((m) => m.id === metric)?.label}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => { chime(muted); onClose(); }}
            title="Close"
            aria-label="Close leaderboard"
            className="modal-close"
          >
            ✕
          </button>
        </div>

        <div className="lb-tabs" role="group" aria-label="Leaderboard metric">
          {METRICS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => { chime(muted); setMetric(m.id); }}
              aria-pressed={metric === m.id}
              className="lb-tab"
            >
              <span className="text-base leading-none">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 px-3.5 pb-1.5">
          <StatusPill status={status} lastSync={lastSync} />
          {status !== 'disabled' && onRefresh && (
            <button
              type="button"
              onClick={() => { chime(muted); onRefresh(); }}
              className="m-btn m-btn-ghost !px-2.5 !py-1 !text-[.66rem]"
            >
              🔄 Refresh
            </button>
          )}
        </div>

        <div className="game-scroll max-h-80 overflow-y-auto px-3.5 pb-4">
          {rows.length === 0 && (
            <div className="pet-empty">
              No players yet. Create a profile to appear here!
            </div>
          )}
          <div className="space-y-1.5">
            {rows.map((e, i) => {
              const isYou = e.profileId === currentProfileId;
              const rank = i + 1;
              return (
                <div
                  key={e.profileId + i}
                  className={cn(
                    'lb-row cv-auto',
                    isYou && 'is-you',
                    rank <= 3 && `rank-${rank}`,
                  )}
                >
                  <div className="lb-medal">
                    {i < 3 ? <span aria-hidden="true">{MEDALS[i]}</span> : <span className="lb-rank">#{rank}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="lb-name truncate">
                      {e.name}
                      {isYou && <span className="lb-you">YOU</span>}
                    </div>
                    {metric === 'playtime' && <div className="text-[.6rem] font-bold lb-lifetime">lifetime</div>}
                  </div>
                  <div className="lb-value">
                    {metric === 'points' && <Coin className="h-4 w-4" />}
                    {metric === 'rebirths' && <span className="text-base">♻️</span>}
                    {metric === 'ascensions' && <span className="text-base">🌟</span>}
                    {valueFor(e)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
