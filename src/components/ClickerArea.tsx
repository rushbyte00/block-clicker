import { memo, useCallback, useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Icon } from './Icon';
import { NoobCharacter } from './NoobCharacter';
import { AutoClickerControl } from './AutoClicker';
import { fmt } from '../game/format';
import { blip } from '../game/sound';
import { WORLDS_BY_ID } from '../game/data';
import { cn } from '../utils/cn';
import type { Derived } from '../game/useGame';
import type { GameState } from '../game/types';

const PARTICLES = [
  { left: '9%', top: '64%', size: 4, delay: '-1s', dur: '7.5s' },
  { left: '19%', top: '38%', size: 3, delay: '-4s', dur: '9s' },
  { left: '29%', top: '74%', size: 2, delay: '-2.5s', dur: '8s' },
  { left: '80%', top: '68%', size: 4, delay: '-3s', dur: '8.5s' },
  { left: '88%', top: '34%', size: 3, delay: '-6s', dur: '7s' },
  { left: '71%', top: '22%', size: 2, delay: '-.5s', dur: '9.5s' },
  { left: '38%', top: '16%', size: 3, delay: '-5s', dur: '8s' },
  { left: '61%', top: '80%', size: 2, delay: '-6.8s', dur: '7.2s' },
];

interface FxPool {
  floaters: HTMLDivElement[];
  coins: HTMLDivElement[];
  rings: HTMLDivElement[];
  flash: HTMLDivElement;
  fi: number;
  ci: number;
  ri: number;
}

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)');

export function ClickerArea({
  state, derived, onCoin, muted, onUnlockAuto, onToggleAuto, onUpgradeAutoSpeed,
}: {
  state: GameState;
  derived: Derived;
  onCoin: (amount: number) => void;
  muted: boolean;
  onUnlockAuto: (botId: string) => void;
  onToggleAuto: (botId: string) => void;
  onUpgradeAutoSpeed: (botId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const characterRef = useRef<HTMLButtonElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const comboRef = useRef({ count: 0, last: 0, timer: 0 });
  const poolRef = useRef<FxPool | null>(null);
  const world = WORLDS_BY_ID[state.currentWorld] ?? WORLDS_BY_ID.spawn;

  // Clear the combo reset timer if the arena unmounts mid-streak.
  useEffect(() => () => window.clearTimeout(comboRef.current.timer), []);

  // Pre-allocate a fixed FX pool once. Tap effects animate these nodes
  // directly through the Web Animations API (compositor-only transforms),
  // so tapping never triggers a React render.
  useEffect(() => {
    const layer = fxRef.current;
    if (!layer) return;
    const floaters: HTMLDivElement[] = [];
    for (let i = 0; i < 28; i++) {
      const el = document.createElement('div');
      el.className = 'fx-floater';
      el.innerHTML = '<svg class="fx-coin" viewBox="0 0 24 24" aria-hidden="true"><use href="#fx-coin-symbol"/></svg><span></span>';
      layer.appendChild(el);
      floaters.push(el);
    }
    const coins: HTMLDivElement[] = [];
    for (let i = 0; i < 48; i++) {
      const el = document.createElement('div');
      el.className = 'fx-burst';
      el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#fx-coin-symbol"/></svg>';
      layer.appendChild(el);
      coins.push(el);
    }
    const rings: HTMLDivElement[] = [];
    for (let i = 0; i < 4; i++) {
      const el = document.createElement('div');
      el.className = 'fx-ring';
      layer.appendChild(el);
      rings.push(el);
    }
    const flash = document.createElement('div');
    flash.className = 'fx-flash';
    layer.appendChild(flash);
    poolRef.current = { floaters, coins, rings, flash, fi: 0, ci: 0, ri: 0 };
    return () => { poolRef.current = null; };
  }, []);

  const handleArenaMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || (REDUCED && REDUCED.matches)) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    if (containerRef.current) containerRef.current.style.transform = `translate3d(${nx * 12}px, ${ny * 8}px, 0)`;
  }, []);

  const handleArenaLeave = useCallback(() => {
    if (containerRef.current) containerRef.current.style.transform = '';
  }, []);

  const handle = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const rect = containerRef.current?.getBoundingClientRect();
      const viaKeyboard = e.detail === 0;
      const x = rect ? (viaKeyboard ? rect.width * 0.5 : e.clientX - rect.left) : 0;
      const y = rect ? (viaKeyboard ? rect.height * 0.36 : e.clientY - rect.top) : 0;
      const base = derived.clickPower;
      const crit = Math.random() < 0.07;
      const amount = base * (crit ? 7 : 1);
      onCoin(amount);
      blip(muted);

      const reduce = REDUCED ? REDUCED.matches : false;

      // Tap-streak combo chip — driven straight through the DOM so rapid
      // tapping never costs a React render. Purely cosmetic; no gameplay effect.
      const combo = comboRef.current;
      const chip = chipRef.current;
      const stamp = performance.now();
      combo.count = stamp - combo.last < 1200 ? combo.count + 1 : 1;
      combo.last = stamp;
      window.clearTimeout(combo.timer);
      if (chip) {
        if (combo.count >= 3) {
          chip.dataset.tier = combo.count >= 15 ? 'legend' : combo.count >= 10 ? 'blaze' : combo.count >= 6 ? 'hot' : 'warm';
          chip.textContent = `${combo.count}× COMBO`;
          if (!chip.classList.contains('is-on')) {
            chip.classList.add('is-on');
            if (!reduce) {
              chip.animate(
                [
                  { transform: 'translateY(4px) scale(.72)', opacity: 0 },
                  { transform: 'translateY(-1px) scale(1.08)', opacity: 1, offset: 0.62 },
                  { transform: 'none', opacity: 1 },
                ],
                { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' },
              );
            }
          } else if (!reduce) {
            chip.animate(
              [{ transform: 'scale(1.16)' }, { transform: 'scale(1)' }],
              { duration: 160, easing: 'cubic-bezier(.2,.7,.2,1)' },
            );
          }
        }
        combo.timer = window.setTimeout(() => {
          chip.classList.remove('is-on');
          combo.count = 0;
        }, 1500);
      }

      if (reduce) return;

      characterRef.current?.animate(
        [
          { transform: 'scale(1, 1)' },
          { transform: 'scale(.93, .87)', offset: 0.3 },
          { transform: 'scale(1.045, 1.06)', offset: 0.62 },
          { transform: 'scale(1, 1)' },
        ],
        { duration: 200, easing: 'cubic-bezier(.2,.7,.3,1)' },
      );

      const pool = poolRef.current;
      if (!pool) return;

      const floater = pool.floaters[pool.fi++ % pool.floaters.length];
      floater.getAnimations().forEach((a) => a.cancel());
      floater.classList.toggle('crit', crit);
      (floater.lastElementChild as HTMLSpanElement).textContent = crit ? `CRIT! ${fmt(amount)}` : `+${fmt(amount)}`;
      floater.style.left = `${x}px`;
      floater.style.top = `${y}px`;
      floater.animate(
        [
          { transform: 'translate(-50%, -50%) scale(.58)', opacity: 0 },
          { transform: 'translate(-50%, -72%) scale(1.1)', opacity: 1, offset: 0.16 },
          { transform: 'translate(-50%, -205%) scale(1)', opacity: 0 },
        ],
        { duration: crit ? 920 : 760, easing: 'cubic-bezier(.22,.7,.3,1)' },
      );

      if (crit) {
        const ring = pool.rings[pool.ri++ % pool.rings.length];
        ring.getAnimations().forEach((a) => a.cancel());
        ring.style.left = `${x}px`;
        ring.style.top = `${y}px`;
        ring.animate(
          [
            { transform: 'translate(-50%, -50%) scale(.45)', opacity: 0.85 },
            { transform: 'translate(-50%, -50%) scale(2.2)', opacity: 0 },
          ],
          { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' },
        );
        pool.flash.getAnimations().forEach((a) => a.cancel());
        pool.flash.animate(
          [{ opacity: 0 }, { opacity: 0.42, offset: 0.2 }, { opacity: 0 }],
          { duration: 300, easing: 'ease-out' },
        );
      }

      const count = crit ? 8 : 3;
      for (let i = 0; i < count; i++) {
        const coin = pool.coins[pool.ci++ % pool.coins.length];
        coin.getAnimations().forEach((a) => a.cancel());
        coin.style.left = `${x}px`;
        coin.style.top = `${y}px`;
        const dx = (Math.random() - 0.5) * (crit ? 190 : 130);
        const dy = -24 - Math.random() * (crit ? 112 : 76);
        const rot = (Math.random() - 0.5) * 220;
        coin.animate(
          [
            { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.28) rotate(${rot}deg)`, opacity: 0 },
          ],
          { duration: 640, easing: 'cubic-bezier(.16,.65,.36,1)' },
        );
      }
    },
    [derived.clickPower, onCoin, muted],
  );

  return (
    <section className="mining-column" aria-labelledby="mine-title">
      <CoinSprite />
      <div className="mining-intro">
        <div><span className="dash-eyebrow mining-eyebrow"><Icon name="pick" size={15} /> MINING</span><h1 id="mine-title">Mining Deck</h1></div>
        <div className="world-tag" key={world.id}><span aria-hidden="true">{world.icon}</span><strong>{world.name}</strong><span>×{fmt(world.multiplier)}</span></div>
      </div>

      <div className={cn('mine-arena')} data-spotlight onPointerMove={handleArenaMove} onPointerLeave={handleArenaLeave}>
        <div className={cn('arena-color bg-gradient-to-b', world.bg)} aria-hidden="true" />
        <div className="arena-grid" aria-hidden="true" />
        <div className="arena-shoot" aria-hidden="true"><i /><i /><i /></div>
        <div className="arena-glow" aria-hidden="true" />
        <div className="arena-scan" aria-hidden="true" />
        <div className="arena-particles" aria-hidden="true">
          {PARTICLES.map((p, i) => (
            <i key={i} style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDelay: p.delay, animationDuration: p.dur }} />
          ))}
        </div>
        <div className="arena-status"><i /> Ready to mine</div>
        <div ref={chipRef} className="arena-combo" data-tier="warm" aria-hidden="true" />
        <div className="arena-decor" aria-hidden="true"><i /><i /><i /><i /></div>
        <div ref={containerRef} className="mine-target">
          <div className="mine-platform" aria-hidden="true" />
          <button
            ref={characterRef}
            type="button"
            aria-label="Mine coins"
            onClick={handle}
            className="mine-character"
          >
            <NoobCharacter className="pointer-events-none absolute inset-0 h-full w-full" />
          </button>
          <div ref={fxRef} className="fx-layer" aria-hidden="true" />
        </div>
        <p className="mine-hint"><Icon name="pick" size={15} /> Tap the miner to earn coins</p>
      </div>

      <div className="mining-stats">
        <div className="mining-stat" data-spotlight><span className="stat-icon"><Icon name="boosts" size={19} /></span><div><span>Coins per tap</span><strong>+{fmt(derived.clickPower)}</strong></div></div>
        <div className="mining-stat passive" data-spotlight><span className="stat-icon"><Icon name="clock" size={19} /></span><div><span>Coins per second</span><strong>{fmt(derived.cps)}</strong></div></div>
      </div>

      <div className="automation-card" data-spotlight>
        <div className="automation-label"><Icon name="settings" size={17} /><h2>Automation</h2></div>
        <AutoClickerControl
          autoBots={state.autoBots}
          coins={state.coins}
          gems={state.gems}
          onUnlock={onUnlockAuto}
          onToggle={onToggleAuto}
          onUpgrade={onUpgradeAutoSpeed}
        />
      </div>
    </section>
  );
}

/** Shared SVG symbol sprite used by the imperative coin FX. */
export const CoinSprite = memo(function CoinSprite() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="fx-coin-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.45" stopColor="#fde047" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <symbol id="fx-coin-symbol" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="url(#fx-coin-grad)" stroke="#b45309" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="6.6" fill="none" stroke="#fde68a" strokeWidth="1.1" opacity="0.85" />
          <text x="12" y="15.6" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#7c2d12" fontFamily="Segoe UI, sans-serif">B</text>
        </symbol>
      </defs>
    </svg>
  );
});
