import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PETS_BY_ID, RARITY } from '../game/data';
import { fmt } from '../game/format';
import { chime, coin, fanfare } from '../game/sound';
import { Coin, RarityChip } from './ui';
import { cn } from '../utils/cn';
import type { OwnedPet } from '../game/types';
import type { BigNum } from '../game/big';

const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'mythical', 'secret'];

const SPARKLE_EMOJI = ['✨', '⭐', '🌟', '💫'];

export function HatchModal({
  queue,
  onPop,
  muted,
}: { queue: OwnedPet[]; onPop: () => void; muted: boolean }) {
  const current = queue[0];
  const [revealed, setRevealed] = useState(false);
  const [megaShake, setMegaShake] = useState(false);
  const [sparks, setSparks] = useState<{ id: number; sx: string; sy: string; e: string }[]>([]);
  // Read muted through a ref so toggling sound mid-hatch never restarts the reveal.
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    setRevealed(false);
    setMegaShake(false);
    setSparks([]);
    if (!current) return;
    // Egg sits & bobs first, then shakes + cracks, then bursts open.
    const shakeTimer = window.setTimeout(() => setMegaShake(true), 500);
    const revealTimer = window.setTimeout(() => {
      setSparks(Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        sx: `${(Math.random() - 0.5) * 240}px`,
        sy: `${-40 - Math.random() * 130}px`,
        e: SPARKLE_EMOJI[i % SPARKLE_EMOJI.length],
      })));
      setRevealed(true);
      setMegaShake(false);
      const def = PETS_BY_ID[current.petId];
      const rank = def ? RARITY_ORDER.indexOf(def.rarity) : 0;
      if (rank >= 4 || current.shiny) fanfare(mutedRef.current);
      else chime(mutedRef.current);
    }, 1450);
    return () => { window.clearTimeout(shakeTimer); window.clearTimeout(revealTimer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.uid, current?.petId, current?.shiny]);

  if (!current) return null;
  const def = PETS_BY_ID[current.petId];
  const r = def ? RARITY[def.rarity] : RARITY.common;
  const power = def ? def.power * (current.shiny ? 2 : 1) : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="deck-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.86, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 18 }}
        className="hatch-card"
      >
        <div className="hatch-stage">
          <span
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(circle at 50% 44%, ${r.glow}70, transparent 66%)` }}
            aria-hidden="true"
          />
          {/* radial reveal burst */}
          {revealed && (
            <>
              <div
                className="anim-spin-slow pointer-events-none absolute h-36 w-36 rounded-full"
                style={{ boxShadow: `0 0 64px ${r.glow}` }}
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
                <div className="anim-ring h-40 w-40 rounded-full border-4" style={{ borderColor: r.glow }} />
              </div>
              <div className="anim-floor-shock" style={{ ['--shock' as string]: r.glow }} aria-hidden="true" />
            </>
          )}

          {/* hatch cracks while shaking */}
          {megaShake && !revealed && (
            <div className="pointer-events-none absolute inset-0 z-[4] grid place-items-center" aria-hidden="true">
              {[0, 40, 80, 120, 160].map((deg) => (
                <div key={deg} className="anim-crack" style={{ ['--cr' as string]: `${deg}deg` }} />
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            {!revealed ? (
              <motion.div
                key="egg"
                exit={{ scale: 0, rotate: 160, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className={cn('relative z-[3] text-8xl drop-shadow-[0_18px_22px_rgba(0,0,0,.45)]', megaShake ? 'anim-hatch' : 'anim-bobble')}
              >
                🥚
              </motion.div>
            ) : (
              <motion.div
                key="pet"
                initial={{ scale: 0, rotate: -40, y: -30 }}
                animate={{ scale: 1, rotate: 0, y: 0 }}
                transition={{ type: 'spring', stiffness: 230, damping: 10 }}
                className="relative z-[3]"
              >
                {sparks.map((s) => (
                  <span
                    key={s.id}
                    className="anim-sparkle"
                    style={{ ['--sx' as string]: s.sx, ['--sy' as string]: s.sy }}
                    aria-hidden="true"
                  >
                    {s.e}
                  </span>
                ))}
                <div
                  className={cn('text-8xl drop-shadow-[0_16px_20px_rgba(0,0,0,.5)]', current.shiny && 'anim-glow rounded-full')}
                  style={current.shiny ? { ['--glow' as string]: r.glow } : undefined}
                >
                  {def?.emoji}
                  {current.shiny && <span className="ml-1 text-3xl">✨</span>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="hatch-body">
          <div className="hatch-kicker">
            {current.shiny ? '✨ You hatched a SHINY ✨' : 'You hatched a new pet!'}
          </div>
          <div className={cn('hatch-name', revealed && 'anim-pop')}>{def?.name}</div>
          <div className="mt-1.5 flex items-center justify-center gap-2">
            {def && <RarityChip rarity={def.rarity} shiny={current.shiny} />}
            <span className="hatch-bonus">×{fmt(power)} bonus</span>
          </div>
          <button
            type="button"
            onClick={onPop}
            className="m-btn m-btn-gold m-btn-lg m-btn-block mt-4"
          >
            {queue.length > 1 ? `Awesome! (${queue.length - 1} left)` : 'Awesome! 🎉'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function OfflineModal({
  gain, onClaim, muted,
}: { gain: BigNum; onClaim: () => void; muted: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="deck-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.86, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 230, damping: 18 }}
        className="offline-card"
      >
        <div className="offline-orb" aria-hidden="true">😴</div>
        <div className="modal-kicker !text-[#a9b3ff]">IDLE MINING REPORT</div>
        <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-white">Welcome back!</h3>
        <p className="mx-auto mt-1 max-w-[26ch] text-[.78rem] font-semibold leading-relaxed text-[#b3bdeb]">
          Your buddies kept mining while you were away.
        </p>
        <div className="offline-amount">
          <Coin className="h-7 w-7" />
          <span>+{fmt(gain)}</span>
        </div>
        <button
          type="button"
          onClick={() => { coin(muted); onClaim(); }}
          className="m-btn m-btn-primary m-btn-lg m-btn-block mt-4"
        >
          Claim Coins
        </button>
      </motion.div>
    </motion.div>
  );
}

interface Toast { id: number; text: string; emoji: string; }

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="deck-toast-stack pointer-events-none fixed left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.9 }}
            className="deck-toast pointer-events-auto rounded-xl px-4 py-2 text-sm font-bold"
          >
            <span className="mr-1">{t.emoji}</span>
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
