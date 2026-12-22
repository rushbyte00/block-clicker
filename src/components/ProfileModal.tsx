import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { chime } from '../game/sound';
import type { PlayerProfile } from '../game/profiles';
import { formatPlaytime } from '../game/profiles';
import { Icon } from './Icon';
import { cn } from '../utils/cn';
import logo from '../assets/logo.png';

const AVATARS = ['🧱', '⚡', '🔥', '💎', '💰', '🐾', '🌍', '⭐'];

export function ProfileModal({
  profiles,
  currentProfileId,
  onSelect,
  onCreate,
  onOpenLeaderboard,
  muted,
}: {
  profiles: PlayerProfile[];
  currentProfileId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string) => void;
  onOpenLeaderboard: () => void;
  muted: boolean;
}) {
  const [name, setName] = useState('');
  const [showCreate, setShowCreate] = useState(profiles.length === 0);

  useEffect(() => {
    if (showCreate && name.length === 0) setName(`Noob${Math.floor(Math.random() * 900 + 100)}`);
  }, [showCreate]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    chime(muted);
    onCreate(trimmed);
  };

  const playtimeFor = (p: PlayerProfile) => p.playtimeSec ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="deck-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className="deck-modal my-auto w-full max-w-md"
      >
        <div className="modal-head">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="modal-icon-tile modal-logo-tile">
              <img src={logo} alt="" width={256} height={256} draggable={false} />
            </span>
            <div className="min-w-0">
              <div className="modal-kicker">WELCOME</div>
              <h1 className="modal-title truncate">Choose your miner</h1>
              <p className="modal-sub">Pick a profile or create one to start mining.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => { chime(muted); onOpenLeaderboard(); }}
            title="Leaderboard"
            aria-label="Open leaderboard"
            className="modal-close profile-lb-btn"
          >
            <Icon name="trophy" size={17} />
          </button>
        </div>

        <div className="space-y-3 p-4">
          {!showCreate && profiles.length > 0 && (
            <div>
              <div className="mb-2 text-[.6rem] font-extrabold uppercase tracking-[.12em] profile-muted">Profiles on this device</div>
              <div className="game-scroll max-h-60 space-y-2 overflow-y-auto pr-1">
                {profiles.map((p) => {
                  const current = p.id === currentProfileId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => { chime(muted); onSelect(p.id); }}
                      className={cn('profile-row', current && 'is-current')}
                    >
                      <div className="profile-avatar" aria-hidden="true">
                        {AVATARS[(p.name.length + p.createdAt) % AVATARS.length]}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="profile-name">{p.name}</div>
                        <div className="profile-meta">
                          {current ? 'Current profile' : 'Last played: ' + new Date(p.lastPlayed).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-[.62rem] font-bold profile-muted tabular-nums">{formatPlaytime(playtimeFor(p))}</div>
                        <div className="profile-play">▶ Play</div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="profile-create-alt mt-2.5"
              >
                ＋ New Profile
              </button>
            </div>
          )}

          {showCreate && (
            <div>
              <div className="mb-2 text-[.6rem] font-extrabold uppercase tracking-[.12em] profile-muted">Create your profile</div>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 16))}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                maxLength={16}
                placeholder="Enter a username…"
                aria-label="Username"
                className="m-input !py-3 !text-base"
              />
              <div className="mt-1.5 text-[.64rem] font-semibold profile-muted">Up to 16 characters.</div>
              <button
                type="button"
                onClick={submit}
                className="m-btn m-btn-primary m-btn-lg m-btn-block mt-3"
              >
                Start Mining! ⛏️
              </button>
              {profiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="profile-back mt-2 w-full rounded-[12px] py-2 text-[.76rem] font-bold transition-colors"
                >
                  ← Back to profiles
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
