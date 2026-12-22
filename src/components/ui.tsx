import { memo, useId } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';
import { Icon } from './Icon';
import type { ComponentProps } from 'react';
import { RARITY } from '../game/data';
import type { Rarity } from '../game/types';

export const INK = '#20283b';

export const Coin = memo(function Coin({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const grad = `${id}-coin`;
  const shine = `${id}-shine`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.45" stopColor="#fde047" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <radialGradient id={shine} cx="0.35" cy="0.3" r="0.65">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill={`url(#${grad})`} stroke="#b45309" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="10" fill={`url(#${shine})`} />
      <circle cx="12" cy="12" r="6.6" fill="none" stroke="#fde68a" strokeWidth="1.1" opacity="0.85" />
      <text x="12" y="15.6" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#7c2d12" fontFamily="Segoe UI, sans-serif">B</text>
    </svg>
  );
});

export const Gem = memo(function Gem({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const grad = `${id}-gem`;
  const shine = `${id}-shine`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c7f9ff" />
          <stop offset="0.5" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#0891b2" />
        </linearGradient>
        <radialGradient id={shine} cx="0.35" cy="0.28" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <polygon points="12,2 21,9 12,22 3,9" fill={`url(#${grad})`} stroke="#0e7490" strokeWidth="1.4" />
      <polygon points="12,2 21,9 12,9 3,9" fill="#ffffff" opacity="0.35" />
      <polygon points="12,2 21,9 12,22 3,9" fill={`url(#${shine})`} />
      <line x1="3" y1="9" x2="21" y2="9" stroke="#0e7490" strokeWidth="1" opacity="0.5" />
    </svg>
  );
});

/** Robux-style premium currency badge (dummy / no real money). */
export const Robux = memo(function Robux({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-md bg-gradient-to-b from-[#1fd688] to-[#00a85a] font-extrabold text-white shadow-inner',
        className,
      )}
    >
      R$
    </span>
  );
});

/** Stardust — the Ascension prestige currency. */
export const Stardust = memo(function Stardust({ className }: { className?: string }) {
  const gradId = `bc-star-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="0.5" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <path
        d="M12 2l2.9 6.3 6.9.7-5.1 4.7 1.4 6.8L12 17.8 5.9 21.2l1.4-6.8L2.2 9.7l6.9-.7z"
        fill={`url(#${gradId})`}
        stroke="#7c3aed"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
});

interface ChunkyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function ChunkyButton({ children, className, disabled, ...rest }: ChunkyButtonProps) {
  return (
    <button
      disabled={disabled}
      className={cn(
        'relative select-none rounded-2xl border-[3px] px-3 py-2 font-semibold text-[#20283b]',
        'border-slate-200 bg-white shadow-[0_4px_0_0_#e2e8f0,0_6px_12px_-4px_rgba(0,0,0,0.25)] transition-all duration-75',
        'active:translate-y-[3px] active:shadow-[0_1px_0_0_#e2e8f0,0_2px_6px_-2px_rgba(0,0,0,0.2)]',
        'enabled:hover:brightness-105 enabled:active:brightness-95',
        'disabled:cursor-not-allowed disabled:opacity-45',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function PanelHeading({ icon, category, children, right }: { icon: ComponentProps<typeof Icon>['name']; category: string; children: ReactNode; right?: ReactNode }) {
  return (
    <div className="panel-heading">
      <div><span className="dash-eyebrow"><Icon name={icon} size={13} />{category}</span><h2>{children}</h2></div>
      {right}
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('m-card', className)}>
      {children}
    </div>
  );
}

export function SectionTitle({ icon, children, right }: { icon?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <div className="m-section-title">
      <h3>
        {icon && <span className="m-section-icon">{icon}</span>}
        {children}
      </h3>
      {right}
    </div>
  );
}

export function RarityChip({ rarity, shiny }: { rarity: Rarity; shiny?: boolean }) {
  const r = RARITY[rarity];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white shadow-sm',
        r.gradient,
        shiny && 'anim-rainbow',
      )}
    >
      {r.emoji}
      {r.name}
      {shiny && '✨'}
    </span>
  );
}

export function ProgressBar({
  value, max, className, barClass,
}: { value: number; max: number; className?: string; barClass?: string }) {
  const pct = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 100));
  return (
    <div className={cn('m-progress', className)}>
      <div
        className={cn('m-progress-fill', barClass)}
        style={{ width: `${pct}%` }}
      >
        <span className="progress-sheen" />
      </div>
    </div>
  );
}

const AMOUNTS = [1, 10, 100, 'max'] as const;
export type BuyAmount = (typeof AMOUNTS)[number];

export function BuyAmountToggle({
  value, onChange,
}: { value: BuyAmount; onChange: (v: BuyAmount) => void }) {
  return (
    <div className="buy-amount" role="group" aria-label="Purchase quantity">
      {AMOUNTS.map((a) => (
        <button type="button" key={a} onClick={() => onChange(a)} aria-pressed={value === a}>
          {a === 'max' ? 'MAX' : `x${a}`}
        </button>
      ))}
    </div>
  );
}
