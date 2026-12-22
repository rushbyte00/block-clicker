import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Coin, Gem, Stardust } from './ui';
import { Icon } from './Icon';
import logo from '../assets/logo.png';
import { fmt, fmtTime } from '../game/format';
import { cn } from '../utils/cn';
import type { Derived } from '../game/useGame';
import type { GameState } from '../game/types';
import type { Theme } from '../utils/theme';

export function ResourceBar({
  state, derived, playerName, theme, onToggleTheme, onToggleMute, onReset, onOpenStore, onOpenLeaderboard, onOpenAbout, onSwitchProfile, onLogout, onExit,
}: {
  state: GameState;
  derived: Derived;
  playerName: string;
  theme: Theme;
  onToggleTheme: (x: number, y: number) => void;
  onToggleMute: () => void;
  onReset: () => void;
  onOpenStore: () => void;
  onOpenLeaderboard: () => void;
  onOpenAbout: () => void;
  onSwitchProfile: () => void;
  onLogout: () => void;
  onExit: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="dashboard-header">
      <div className="header-inner">
        <div className="dashboard-brand">
          <span className="brand-mark">
            <img className="brand-logo" src={logo} alt="" width={256} height={256} draggable={false} />
          </span>
          <div><strong>Block Clicker</strong><span className="dash-eyebrow">IDLE SIMULATOR</span></div>
        </div>

        <div className="wallet" aria-label="Balances">
          <CurrencyPill icon={<Coin className="h-5 w-5" />} value={fmt(state.coins)} sub="Coins" onPlus={onOpenStore} />
          <CurrencyPill icon={<Gem className="h-5 w-5" />} value={fmt(state.gems)} sub="Gems" onPlus={onOpenStore} />
          {state.ascensions > 0 && <CurrencyPill icon={<Stardust className="h-5 w-5" />} value={fmt(state.stardust)} sub="Stardust" />}
        </div>

        <div className="header-actions">
          <button type="button" onClick={onOpenStore} className="header-store" aria-label="Store" title="Store"><Icon name="shop" size={16} /><span>Store</span></button>
          <button type="button" onClick={onOpenLeaderboard} className="header-icon" aria-label="Leaderboard" title="Leaderboard"><Icon name="trophy" size={18} /></button>
          <button
            type="button"
            onClick={(e) => {
              // Keyboard activation reports (0,0) — expand the theme wave from the button itself.
              let { clientX: x, clientY: y } = e;
              if (x === 0 && y === 0) {
                const r = e.currentTarget.getBoundingClientRect();
                x = r.left + r.width / 2;
                y = r.top + r.height / 2;
              }
              onToggleTheme(x, y);
            }}
            className="header-icon theme-toggle"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'light'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            <span className="theme-toggle-icons" aria-hidden="true">
              <span className="theme-ico sun"><Icon name="sun" size={17} /></span>
              <span className="theme-ico moon"><Icon name="moon" size={17} /></span>
            </span>
          </button>
          <button type="button" onClick={onToggleMute} className="header-icon" aria-label={state.muted ? 'Unmute' : 'Mute'} title={state.muted ? 'Unmute' : 'Mute'}><Icon name={state.muted ? 'muted' : 'sound'} size={17} /></button>
          <button type="button" onClick={onOpenAbout} className="header-icon header-about" aria-label="About" title="About"><Icon name="info" size={17} /></button>
          <button type="button" onClick={() => setMenuOpen((o) => !o)} className="header-profile" aria-label="Stats and settings" aria-expanded={menuOpen} title="Stats and settings"><span className="profile-initial">{Array.from(playerName)[0]?.toUpperCase() || 'N'}</span><span className="header-player">{playerName}</span><Icon name="settings" size={16} /></button>
        </div>

        <div className="header-multipliers" aria-label="Multipliers">
            {(() => {
              const autoSpd = Object.values(state.autoBots).reduce((s, b) => s + (b.enabled ? b.speed : 0), 0);
              return (derived.autoTapper || autoSpd > 0) ? (
                <Mini label="Auto" value={autoSpd > 0 ? `${autoSpd}/s` : 'ON'} pulse={autoSpd > 0} />
              ) : null;
            })()}
            <Mini label="World" value={`x${fmt(derived.worldMult)}`} />
            <Mini label="Pets" value={`x${fmt(derived.petMult)}`} />
            {derived.rebirthMult > 1 && <Mini label="Rebirth" value={`x${fmt(derived.rebirthMult)}`} />}
            {derived.ascensionMult > 1 && <Mini label="Ascend" value={`x${fmt(derived.ascensionMult)}`} />}
            {derived.passGlobalMult > 1 && <Mini label="Passes" value={`x${fmt(derived.passGlobalMult)}`} />}
            {derived.boostMult > 1 && <Mini label="Boost" value={`x${fmt(derived.boostMult)}`} pulse />}
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {menuOpen && (
            <SettingsModal
              state={state}
              onSwitchProfile={() => { onSwitchProfile(); setMenuOpen(false); }}
              onLogout={() => { onLogout(); setMenuOpen(false); }}
              onExit={() => { setMenuOpen(false); onExit(); }}
              onReset={() => { onReset(); setMenuOpen(false); }}
              onClose={() => setMenuOpen(false)}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </header>
  );
}

function SettingsModal({
  state,
  onSwitchProfile,
  onLogout,
  onExit,
  onReset,
  onClose,
}: {
  state: GameState;
  onSwitchProfile: () => void;
  onLogout: () => void;
  onExit: () => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const [armed, setArmed] = useState<'reset' | 'exit' | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="deck-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3"
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
        className="deck-modal w-full max-w-md"
      >
        <div className="modal-head">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="modal-icon-tile"><Icon name="settings" size={20} /></span>
            <div className="min-w-0">
              <div className="modal-kicker">PROFILE</div>
              <div className="modal-title">Stats &amp; Settings</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="m-chip m-chip-violet">v1.0.0</span>
            <button
              type="button"
              onClick={onClose}
              title="Close"
              aria-label="Close settings"
              className="modal-close"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="game-scroll max-h-[62vh] space-y-4 overflow-y-auto p-3.5">
          {/* Player stats */}
          <section>
            <div className="section-kicker mb-2">👤 Player Stats</div>
            <div className="management-card-grid grid grid-cols-2 gap-2">
              <Stat label="Total taps" value={fmt(state.clicks)} />
              <Stat label="Lifetime coins" value={fmt(state.totalEarned)} />
              <Stat label="Rebirths" value={fmt(state.rebirths)} />
              <Stat label="Ascensions" value={fmt(state.ascensions)} />
              <Stat label="Stardust" value={fmt(state.stardust)} />
              <Stat label="Pets owned" value={fmt(state.pets.length)} />
              <Stat label="Eggs hatched" value={fmt(state.stats.hatches)} />
              <Stat label="Achievements" value={`${state.achievements.length}`} />
              <Stat label="Playtime" value={fmtTime(state.playtimeSec)} />
              <Stat label="Codes redeemed" value={`${state.codesClaimed.length}`} />
            </div>
          </section>

          {/* Profile actions */}
          <section>
            <div className="section-kicker mb-2">👥 Profile</div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={onSwitchProfile} className="m-btn m-btn-dark">👤 Switch Profile</button>
              <button type="button" onClick={onLogout} className="m-btn m-btn-ghost">🚪 Log Out</button>
              <button
                type="button"
                onClick={() => (armed === 'exit' ? onExit() : setArmed('exit'))}
                className={cn('m-btn col-span-2', armed === 'exit' ? 'm-btn-gold' : 'm-btn-ghost')}
              >
                {armed === 'exit' ? '🛑 Click again to confirm exit' : '🛑 Exit Game'}
              </button>
            </div>
          </section>

          {/* Danger zone — two-step arm instead of a blocking browser confirm */}
          <section>
            <div className="danger-label mb-2 text-[.62rem] font-extrabold uppercase tracking-[.12em]">⚠️ Danger Zone</div>
            {armed === 'reset' ? (
              <div className="danger-confirm space-y-2 rounded-[14px] p-2.5">
                <p className="danger-text text-[.7rem] font-bold leading-relaxed">This erases ALL progress for this profile. This cannot be undone.</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setArmed(null)} className="m-btn m-btn-ghost flex-1">Cancel</button>
                  <button
                    type="button"
                    onClick={() => { onReset(); setArmed(null); }}
                    className="m-btn m-btn-danger flex-1"
                  >
                    🗑️ Yes, reset
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setArmed('reset')}
                className="m-btn m-btn-block btn-reset-soft"
              >
                🗑️ Reset Game
              </button>
            )}
          </section>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CurrencyPill({ icon, value, sub, onPlus }: { icon: React.ReactNode; value: string; sub: string; onPlus?: () => void }) {
  const valueRef = useRef<HTMLElement>(null);
  const prevRef = useRef(value);
  const pulseAtRef = useRef(0);

  // Give the balance a small compositor-only bump whenever it changes
  // (throttled so fast idle ticks read as a calm, steady pulse).
  useEffect(() => {
    if (prevRef.current === value) return;
    prevRef.current = value;
    const el = valueRef.current;
    const now = performance.now();
    if (!el || now - pulseAtRef.current < 700) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pulseAtRef.current = now;
    el.animate(
      [
        { transform: 'translateY(-1px) scale(1.13)', textShadow: '0 0 14px #ffd76acc' },
        { transform: 'none', textShadow: '0 0 0 transparent' },
      ],
      { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' },
    );
  }, [value]);

  return (
    <div className="wallet-item">
      {icon}
      <div><span className="dash-eyebrow">{sub}</span><strong ref={valueRef}>{value}</strong></div>
      {onPlus && <button type="button" onClick={onPlus} aria-label={`Get more ${sub.toLowerCase()}`} className="wallet-plus"><Icon name="plus" size={14} /></button>}
    </div>
  );
}

function Mini({ label, value, pulse }: { label: string; value: string; pulse?: boolean }) {
  return (
    <span className={cn('header-multiplier', pulse && 'multiplier-active')}>
      {label} <strong>{value}</strong>
    </span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="m-card flex min-w-0 flex-col items-start px-3 py-2">
      <div className="text-[.55rem] font-extrabold uppercase tracking-[.09em] stat-label">{label}</div>
      <div className="max-w-full truncate text-[1.02rem] font-extrabold stat-value tabular-nums">{value}</div>
    </div>
  );
}
