import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { chime } from '../game/sound';
import logo from '../assets/logo.png';

export function AboutModal({
  onClose,
  muted,
}: {
  onClose: () => void;
  muted: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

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
        <div className="modal-head dark">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="modal-icon-tile modal-logo-tile">
              <img src={logo} alt="" width={256} height={256} draggable={false} />
            </span>
            <div className="min-w-0">
              <div className="modal-kicker">ABOUT</div>
              <h2 className="modal-title">Block Clicker</h2>
              <p className="modal-sub">Idle block-mining simulator</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => { chime(muted); onClose(); }}
            title="Close"
            aria-label="Close about"
            className="modal-close"
          >
            ✕
          </button>
        </div>

        <div className="game-scroll max-h-[70vh] overflow-y-auto p-5">
          <div className="about-hero flex flex-col items-center gap-2.5 text-center">
            <img className="about-logo" src={logo} alt="Block Clicker logo" width={256} height={256} draggable={false} />
            <span className="about-pill inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[.82rem] font-extrabold">
              🎮 RustByte
            </span>
          </div>

          <div className="mt-4 space-y-2.5 text-[.82rem] font-semibold leading-relaxed about-text">
            <p>
              Block Clicker is an idle block-mining simulator built with ❤️ by{' '}
              <span className="font-extrabold about-name">RustByte</span>.
            </p>
            <p>
              Tap blocks, collect coins, hatch pets, explore new worlds, and rebirth your way
              to the top of the leaderboard.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
            {[
              { e: '🪙', l: 'Coins' },
              { e: '🐾', l: 'Pets' },
              { e: '🌐', l: 'Worlds' },
              { e: '🔄', l: 'Rebirth' },
              { e: '✨', l: 'Ascend' },
              { e: '🏆', l: 'Compete' },
            ].map((x) => (
              <span key={x.l} className="about-chip">
                <span className="text-base">{x.e}</span>
                {x.l}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => { chime(muted); onClose(); }}
            className="m-btn m-btn-primary m-btn-lg m-btn-block mt-5"
          >
            Let's Play! 🎮
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
