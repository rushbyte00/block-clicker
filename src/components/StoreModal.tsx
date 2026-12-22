import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { GameApi } from '../game/useGame';
import { COIN_PACKS, DAILY_COOLDOWN, DAILY_GEMS_BASE, GAME_PASSES, GEM_PACKS } from '../game/data';
import { fmt, fmtTime } from '../game/format';
import { coin, fanfare } from '../game/sound';
import { Coin, Gem, Robux } from './ui';
import { cn } from '../utils/cn';
import { useNow } from '../utils/useNow';

export function StoreModal({ open, onClose, api }: { open: boolean; onClose: () => void; api: GameApi }) {
  const { state } = api;
  const [paying, setPaying] = useState<null | { emoji: string; label: string }>(null);
  const [paid, setPaid] = useState(false);
  const [code, setCode] = useState('');
  const [codeMsg, setCodeMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const now = useNow(open);
  const timersRef = useRef<number[]>([]);
  const grantRef = useRef<(() => void) | null>(null);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  // Cancel any in-flight fake payment / message timer when the store closes or
  // unmounts, so a closed modal can never grant items or update dead state.
  useEffect(() => {
    if (open) return;
    clearTimers();
    grantRef.current = null;
    setPaying(null);
    setPaid(false);
  }, [open]);
  useEffect(() => () => clearTimers(), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const muted = state.muted;

  const runPayment = (emoji: string, label: string, grant: () => void) => {
    if (paying) return;
    grantRef.current = grant;
    setPaying({ emoji, label });
    setPaid(false);
    timersRef.current.push(window.setTimeout(() => setPaid(true), 1100));
    timersRef.current.push(window.setTimeout(() => {
      if (grantRef.current) grantRef.current();
      grantRef.current = null;
      setPaying(null);
      setPaid(false);
    }, 1850));
  };

  const buyGemPack = (p: (typeof GEM_PACKS)[number]) => runPayment(p.emoji, `${fmt(p.gems + p.bonus)} Gems`, () => { fanfare(muted); api.actions.grant('gems', p.gems + p.bonus); });
  const buyPass = (p: (typeof GAME_PASSES)[number]) => runPayment(p.emoji, p.name, () => { fanfare(muted); api.actions.grantPass(p.id); });
  const buyCoinPack = (p: (typeof COIN_PACKS)[number]) => {
    if (state.gems < p.price) return;
    coin(muted);
    api.actions.buyCoinPack(p.coins, p.price);
  };

  const handleRedeem = () => {
    const status = api.actions.redeemCode(code);
    if (status === 'ok') { setCodeMsg({ text: '✅ Code redeemed!', ok: true }); setCode(''); }
    else if (status === 'used') setCodeMsg({ text: '⚠️ Code already used.', ok: false });
    else setCodeMsg({ text: '❌ Invalid code.', ok: false });
    timersRef.current.push(window.setTimeout(() => setCodeMsg(null), 3000));
  };

  const dailyReady = now - state.lastDaily >= DAILY_COOLDOWN;
  const dailyRemain = Math.max(0, DAILY_COOLDOWN - (now - state.lastDaily));
  const dailyReward = DAILY_GEMS_BASE + state.rebirths * 5 + (state.passes.includes('vip') ? 25 : 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="deck-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3">
      <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} onClick={(e) => e.stopPropagation()} className="deck-modal relative flex w-full max-w-md flex-col">
        <div className="modal-head">
          <div className="flex items-center gap-2.5">
            <span className="modal-icon-tile">🛒</span>
            <div>
              <div className="modal-kicker">MARKET</div>
              <h2 className="modal-title">Store</h2>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="m-chip m-chip-violet !px-2.5 !py-1.5 !text-[.72rem]">
              <Gem className="h-3.5 w-3.5" />
              <span className="truncate">{fmt(state.gems)}</span>
            </span>
            <button type="button" onClick={onClose} title="Close" aria-label="Close store" className="modal-close">✕</button>
          </div>
        </div>

        <div className="game-scroll flex-1 space-y-4 overflow-y-auto p-3">
          <div className="m-note green !py-2">
            <span className="text-base leading-none">🎟️</span>
            <span><strong>Demo mode</strong> — every purchase is free. No real charges, ever.</span>
          </div>

          {/* Daily */}
          <button
            type="button"
            onClick={() => { if (dailyReady) { coin(muted); api.actions.claimDaily(); } }}
            disabled={!dailyReady}
            className={cn('daily-card', dailyReady && 'is-ready')}
          >
            <div className="daily-icon" aria-hidden="true">🎁</div>
            <div className="min-w-0 flex-1">
              <div className="daily-title text-sm font-extrabold">Daily Reward</div>
              <div className="daily-sub truncate text-[.68rem] font-semibold">
                {dailyReady ? `Claim ${fmt(dailyReward)} free gems!` : `Come back in ${fmtTime(dailyRemain / 1000)}`}
              </div>
            </div>
            <span className="m-chip m-chip-violet !px-2.5 !py-1.5 !text-[.72rem]">
              <Gem className="h-4 w-4" />{fmt(dailyReward)}
            </span>
          </button>

          {/* Codes */}
          <Section title="🎫 Codes" hint="enter one, get free loot">
            <div className="flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleRedeem()}
                placeholder="ENTER CODE"
                aria-label="Redeem code"
                className="m-input min-w-0 flex-1 !py-2.5 !text-[.82rem] uppercase tracking-wider"
              />
              <button type="button" onClick={handleRedeem} className="m-btn m-btn-gold shrink-0 !px-4">Redeem</button>
            </div>
            {codeMsg && (
              <div className={cn('mt-1.5 text-center text-xs font-bold', codeMsg.ok ? 'code-ok' : 'code-err')}>
                {codeMsg.text}
              </div>
            )}
            <div className="mt-1.5 text-center text-[.62rem] font-semibold t-faint">
              Try: <span className="font-extrabold t-ink-2">RELEASE · BLOCKS · STARDUST · BIGPET · LUCKY7</span>
            </div>
          </Section>

          {/* Gem packs */}
          <Section title="💎 Gem Packs" hint="buy with Robux">
            <div className="grid grid-cols-2 gap-2">
              {GEM_PACKS.map((p) => (
                <div key={p.id} className={cn('store-pack bg-gradient-to-b', p.gradient)}>
                  {p.bonus > 0 && <span className="store-pack-bonus">+{fmt(p.bonus)} bonus</span>}
                  <div className="pt-1 text-3xl drop-shadow-[0_2px_0_rgba(0,0,0,0.25)]">{p.emoji}</div>
                  <div className="store-pack-label">{p.label}</div>
                  <div className="store-pack-amount"><Gem className="h-4 w-4" />{fmt(p.gems)}</div>
                  <div className="store-pack-free">+ {fmt(p.bonus)} FREE</div>
                  <BuyBtn onClick={() => buyGemPack(p)} className="mt-auto"><Robux className="h-3.5 w-3.5" />{fmt(p.price)}</BuyBtn>
                </div>
              ))}
            </div>
          </Section>

          {/* Coin packs */}
          <Section title="💰 Coin Packs" hint="pay with gems">
            <div className="grid grid-cols-2 gap-2">
              {COIN_PACKS.map((p) => {
                const afford = state.gems >= p.price;
                return (
                  <div key={p.id} className={cn('m-card flex min-w-0 flex-col p-2.5 text-center', !afford && 'opacity-60')}>
                    <div className="text-3xl">{p.emoji}</div>
                    <div className="flex items-center justify-center gap-1 text-lg font-extrabold t-warn tabular-nums"><Coin className="h-4 w-4" />{fmt(p.coins)}</div>
                    <div className="mb-1.5 text-[.52rem] font-extrabold uppercase tracking-[.12em] t-faint">coins</div>
                    <button
                      type="button"
                      onClick={() => buyCoinPack(p)}
                      disabled={!afford}
                      className="m-btn m-btn-cyan mt-auto !w-full !rounded-[10px] !px-1.5 !py-1.5 !text-[.7rem]"
                    >
                      <Gem className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{fmt(p.price)}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </Section>

          {/* Game passes */}
          <Section title="⭐ Game Passes" hint="permanent perks" right={
            <span className="m-chip">{state.passes.length}/{GAME_PASSES.length} owned</span>
          }>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {GAME_PASSES.map((p) => {
                const owned = state.passes.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={cn(
                      'm-card relative flex min-w-0 flex-col p-2.5 transition-shadow',
                      owned && 'is-owned',
                    )}
                  >
                    {owned && (
                      <span className="m-chip m-chip-green absolute right-2 top-2 z-10 !px-1.5 !py-0.5 !text-[.52rem]">✓ Owned</span>
                    )}
                    <div className="flex items-center gap-2.5">
                      <div className={cn('shop-icon !h-11 !w-11 !rounded-xl bg-gradient-to-b !text-2xl', p.gradient)} aria-hidden="true">{p.emoji}</div>
                      <div className="min-w-0 flex-1">
                        <div className={cn('truncate text-sm font-extrabold t-ink', owned && 'pr-12')}>{p.name}</div>
                        <div className="break-words text-[.62rem] font-semibold leading-snug t-muted">{p.desc}</div>
                      </div>
                    </div>
                    <div className="mt-2.5">
                      {owned ? (
                        <div className="owned-pill flex items-center justify-center gap-1 rounded-[10px] py-1.5 text-[.7rem] font-extrabold">✓ Activated</div>
                      ) : (
                        <BuyBtn onClick={() => buyPass(p)}><Robux className="h-3.5 w-3.5" />{fmt(p.price)}</BuyBtn>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>

          {state.ascensions > 0 && (
            <div className="m-note violet">
              <span className="text-base leading-none">🌟</span>
              <span>Tip: spend <strong>Stardust</strong> in the Ascend tab for permanent cosmic upgrades!</span>
            </div>
          )}
        </div>

        {/* Dummy payment overlay */}
        <AnimatePresence>
          {paying && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 grid place-items-center rounded-[20px] bg-[#070a1cf2] backdrop-blur-md">
              <div className="text-center text-white">
                <motion.div animate={paid ? { scale: [0.4, 1.25, 1] } : { rotate: 360 }} transition={paid ? { duration: 0.45 } : { repeat: Infinity, duration: 1, ease: 'linear' }} className="text-7xl">{paid ? '✅' : '💳'}</motion.div>
                <div className="mt-3 text-xl font-extrabold">{paid ? 'Success!' : 'Processing payment…'}</div>
                <div className="text-sm font-semibold text-white/70">{paid ? `${paying.emoji} ${paying.label} added!` : 'Demo transaction — no charge'}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function Section({ title, hint, right, children }: { title: string; hint?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <h3 className="section-kicker">
          {title}
          {hint && <small>({hint})</small>}
        </h3>
        {right}
      </div>
      {children}
    </section>
  );
}

function BuyBtn({ children, onClick, className }: { children: React.ReactNode; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={cn('m-btn m-btn-dark !w-full !rounded-[10px] !px-1.5 !py-1.5 !text-[.7rem]', className)}>
      {children}
    </button>
  );
}
