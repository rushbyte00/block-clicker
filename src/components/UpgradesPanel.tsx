import { useState } from 'react';
import type { GameApi } from '../game/useGame';
import { UPGRADES } from '../game/data';
import { maxAffordable, upgradeCost } from '../game/calc';
import { fmt, fmtCoins, progress } from '../game/format';
import { purchase } from '../game/sound';
import { BuyAmountToggle, Coin, PanelHeading, SectionTitle } from './ui';
import { Icon } from './Icon';
import type { BuyAmount } from './ui';
import type { UpgradeDef } from '../game/types';
import { cn } from '../utils/cn';

export function UpgradesPanel({ api }: { api: GameApi }) {
  const { state } = api;
  const [amount, setAmount] = useState<BuyAmount>(1);
  const muted = state.muted;

  const clickUps = UPGRADES.filter((u) => u.gainType === 'click');
  const autoUps = UPGRADES.filter((u) => u.gainType === 'cps');

  return (
    <div className="flex h-full flex-col">
      <PanelHeading icon="shop" category="WORKSHOP" right={<BuyAmountToggle value={amount} onChange={setAmount} />}>
        Upgrade Shop
      </PanelHeading>

      <div className="game-scroll flex-1 space-y-4 overflow-y-auto p-3">
        <div>
          <SectionTitle icon="👆">Click Power</SectionTitle>
          <div className="stagger-rows space-y-2">
            {clickUps.map((u) => (
              <UpgradeRow key={u.id} def={u} api={api} amount={amount} onBuy={() => { purchase(muted); api.actions.buyUpgrade(u.id, amount); }} />
            ))}
          </div>
        </div>
        <div>
          <SectionTitle icon="🔄">Auto Income</SectionTitle>
          <div className="stagger-rows space-y-2">
            {autoUps.map((u) => (
              <UpgradeRow key={u.id} def={u} api={api} amount={amount} onBuy={() => { purchase(muted); api.actions.buyUpgrade(u.id, amount); }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function UpgradeRow({
  def, api, amount, onBuy,
}: { def: UpgradeDef; api: GameApi; amount: BuyAmount; onBuy: () => void }) {
  const { state } = api;
  const level = state.upgrades[def.id] ?? 0;
  const coins = state.coins;

  // Cost is a function of (level, count) only — recomputed per render. (No
  // hooks are used below the early return so the hook count stays stable.)
  const eff = amount === 'max' ? maxAffordable(def, level, coins) : amount;
  const cost = upgradeCost(def, level, Math.max(1, eff));

  if (state.totalEarned.lt(def.unlockAt)) {
    const pct = progress(state.totalEarned, def.unlockAt);
    return (
      <div className="upgrade-row upgrade-locked">
        <span className="upgrade-row-icon"><Icon name="lock" size={17} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-bold">{def.name}</span>
            <span className="shrink-0 text-[.6rem] font-extrabold t-muted tabular-nums">{Math.floor(pct)}%</span>
          </div>
          <div className="mt-1">
            <div className="m-progress !h-1.5">
              <div className="m-progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="mt-1 text-[.66rem] font-semibold t-muted">
            Unlocks at {fmtCoins(def.unlockAt)} lifetime coins
          </div>
        </div>
      </div>
    );
  }

  const canBuy = amount === 'max' ? eff > 0 : coins.gte(cost);
  const buyCount = amount === 'max' ? eff : amount;
  const gainNow = level * def.gain;
  const gainAdd = buyCount * def.gain;
  const suffix = def.gainType === 'click' ? '/tap' : '/sec';

  return (
    <div className={cn('upgrade-row', canBuy && 'upgrade-available spot-light')} data-spotlight={canBuy ? '' : undefined}>
      <div className={cn('upgrade-row-icon bg-gradient-to-b text-xl', def.gradient)}>
        {def.icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-extrabold t-ink">{def.name}</span>
          <span className="m-chip m-chip-violet !shrink-0 !px-1.5 !py-0 !text-[.55rem]">Lv {level}</span>
        </div>
        <div className="break-words text-[11px] font-semibold t-muted">
          Now <span className="font-bold t-good">+{fmt(gainNow)}{suffix}</span>
          {buyCount > 0 && <> · next <span className="font-bold t-warn">+{fmt(gainAdd)}{suffix}</span></>}
        </div>
      </div>
      <button type="button" disabled={!canBuy} onClick={onBuy} className="upgrade-buy" aria-label={`Buy ${def.name}`}>
        <div className="flex flex-col items-center leading-none">
          <span className="flex items-center gap-1 whitespace-nowrap text-sm font-extrabold">
            <Coin className="h-3.5 w-3.5" />
            {fmt(cost)}
          </span>
          <span className="whitespace-nowrap text-[9px] font-bold opacity-80">
            {amount === 'max' ? (eff > 0 ? `buy x${fmt(eff)}` : 'max') : `x${amount}`}
          </span>
        </div>
      </button>
    </div>
  );
}
