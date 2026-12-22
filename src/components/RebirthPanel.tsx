import { useState } from 'react';
import type { GameApi } from '../game/useGame';
import { rebirthMultFor } from '../game/data';
import { maxRebirthCount, rebirthBulkCost, rebirthBulkReward, rebirthRequirement } from '../game/calc';
import { fmt, fmtCoins, progress } from '../game/format';
import { fanfare } from '../game/sound';
import { cn } from '../utils/cn';
import { Coin, Gem, Panel, PanelHeading, ProgressBar, SectionTitle } from './ui';

const BULK_COUNTS = [1, 2, 3, 5, 10] as const;

interface RebirthChoice {
  count: number;
  cost: ReturnType<typeof rebirthBulkCost>;
  gems: number;
  mult: number;
  max: boolean;
}

export function RebirthPanel({ api }: { api: GameApi }) {
  const { state } = api;
  const muted = state.muted;
  const [armed, setArmed] = useState<RebirthChoice | null>(null);

  const req = rebirthRequirement(state.rebirths);
  const meets = state.coins.gte(req);
  const gemBonus = state.cosmic.more_gems ?? 0;
  const maxCount = maxRebirthCount(state.rebirths, state.coins);

  const options: RebirthChoice[] = [
    ...BULK_COUNTS.map((count) => ({
      count,
      cost: rebirthBulkCost(state.rebirths, count),
      gems: rebirthBulkReward(state.coins, state.rebirths, count, gemBonus),
      mult: rebirthMultFor(state.rebirths + count),
      max: false,
    })),
    {
      count: maxCount,
      cost: rebirthBulkCost(state.rebirths, maxCount > 0 ? maxCount : 1),
      gems: maxCount > 0 ? rebirthBulkReward(state.coins, state.rebirths, maxCount, gemBonus) : 0,
      mult: rebirthMultFor(state.rebirths + (maxCount > 0 ? maxCount : 0)),
      max: true,
    },
  ];

  const doRebirth = () => {
    if (!armed) return;
    fanfare(muted);
    api.actions.rebirthMany(armed.count);
    setArmed(null);
  };

  return (
    <div className="flex h-full flex-col">
      <PanelHeading icon="rebirth" category="PRESTIGE" right={<span className="panel-badge">×{fmt(rebirthMultFor(state.rebirths))} mult</span>}>Rebirth</PanelHeading>

      <div className="stagger game-scroll flex-1 space-y-3 overflow-y-auto p-3">
        <div className="prestige-hero">
          <div className="prestige-orb" aria-hidden="true">♻️</div>
          <h3>Reset. Rebuild. Multiply.</h3>
          <p>
            Trade your coins &amp; upgrades for a <strong>permanent income boost</strong> and shiny gems. Pets, worlds and
            boosts stay with you.
          </p>
          <div className="hero-stats">
            <span className="hero-stat">Rebirths <strong>{fmt(state.rebirths)}</strong></span>
            <span className="hero-stat">Income <strong>×{fmt(rebirthMultFor(state.rebirths))}</strong></span>
          </div>
        </div>

        <Panel className="p-3">
          <SectionTitle icon="🎯">Next rebirth</SectionTitle>
          <ProgressBar value={progress(state.coins, req)} max={100} barClass="violet" />
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[.66rem] font-bold t-muted tabular-nums">
            <span className="flex min-w-0 items-center gap-1"><Coin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{fmtCoins(state.coins)}</span></span>
            <span className="shrink-0">/ {fmtCoins(req)}</span>
          </div>
        </Panel>

        <div>
          <SectionTitle icon="🛒" right={<span className="m-chip">×0.5 income each</span>}>Rebirth options</SectionTitle>
          <p className="rebirth-tip mb-2">
            Save up and cash in several rebirths at once. Each option resets coins &amp; upgrades once, then pays every tier's gems.
          </p>
          <div className="rebirth-options">
            {options.map((o) => {
              const affordable = o.count > 0 && state.coins.gte(o.cost);
              return (
                <button
                  key={o.max ? 'max' : `x${o.count}`}
                  type="button"
                  disabled={!affordable}
                  onClick={() => setArmed(o)}
                  data-rebirth-count={o.max ? 'max' : String(o.count)}
                  aria-label={o.max
                    ? `Rebirth up to ${o.count} time${o.count === 1 ? '' : 's'}`
                    : `Rebirth ${o.count} time${o.count === 1 ? '' : 's'}`}
                  className={cn('rebirth-option', o.max && 'is-max', o.max && o.count > 0 && 'is-best')}
                >
                  <span className="rebirth-option-top">
                    <span className="rebirth-option-count">{o.max ? 'MAX' : `×${o.count}`}</span>
                    <span className="rebirth-option-tier">
                      {o.max ? (o.count > 0 ? `${o.count} rebirth${o.count === 1 ? '' : 's'}` : 'not yet') : `${o.count} rebirth${o.count === 1 ? '' : 's'}`}
                    </span>
                  </span>
                  <span className="rebirth-option-mult">{o.count > 0 ? `×${fmt(o.mult)}` : '—'}</span>
                  <span className="rebirth-option-sub">income after</span>
                  <span className="rebirth-option-cost">
                    <Coin className="h-3.5 w-3.5 shrink-0" /> {fmtCoins(o.cost)}
                  </span>
                  <span className="rebirth-option-gems">
                    <Gem className="h-3.5 w-3.5 shrink-0" /> +{fmt(o.gems)} gems
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {armed && (
          <div className="rebirth-confirm">
            <div className="confirm-box">
              ⚠️ <strong>Rebirth ×{armed.count}</strong> resets coins &amp; all upgrades.
              You'll gain <strong>×{fmt(armed.mult)}</strong> income and <strong>+{fmt(armed.gems)} 💎</strong>.
            </div>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={doRebirth} className="m-btn m-btn-primary flex-1 !py-3">
                ✅ Confirm ×{armed.count}
              </button>
              <button type="button" onClick={() => setArmed(null)} className="m-btn m-btn-ghost flex-1 !py-3">
                Cancel
              </button>
            </div>
          </div>
        )}

        {!armed && !meets && (
          <div className="m-note">
            🔒 Earn <strong>{fmtCoins(req)}</strong> coins to unlock your next rebirth — or keep grinding for a bigger option.
          </div>
        )}

        <div className="keep-lose">
          <div className="keep">
            <strong>✅ You keep</strong>
            Pets, gems, worlds, slots, rebirth mult.
          </div>
          <div className="lose">
            <strong>❌ You lose</strong>
            Coins &amp; upgrade levels reset to 0.
          </div>
        </div>
      </div>
    </div>
  );
}
