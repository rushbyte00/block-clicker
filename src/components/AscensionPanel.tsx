import { useState } from 'react';
import type { GameApi } from '../game/useGame';
import { COSMIC_UPGRADES, ascensionMultFor, rebirthMultFor } from '../game/data';
import { ascensionRequirement, cosmicCost, stardustReward } from '../game/calc';
import { fmt, fmtCoins, progress } from '../game/format';
import { fanfare, purchase } from '../game/sound';
import { Coin, Panel, PanelHeading, ProgressBar, SectionTitle, Stardust } from './ui';
import { cn } from '../utils/cn';

export function AscensionPanel({ api }: { api: GameApi }) {
  const { state } = api;
  const muted = state.muted;
  const [armed, setArmed] = useState(false);

  const req = ascensionRequirement(state.ascensions);
  const meets = state.coins.gte(req);
  const reward = stardustReward(state.coins);
  const nextMult = ascensionMultFor(state.ascensions + 1);

  const doAscend = () => {
    if (!meets) return;
    fanfare(muted);
    api.actions.ascend();
    setArmed(false);
  };

  return (
    <div className="flex h-full flex-col">
      <PanelHeading icon="ascend" category="COSMIC PRESTIGE" right={<span className="panel-badge">×{fmt(ascensionMultFor(state.ascensions))} mult</span>}>Ascension</PanelHeading>

      <div className="stagger game-scroll flex-1 space-y-3 overflow-y-auto p-3">
        <div className="prestige-hero cosmic">
          <div className="prestige-orb" aria-hidden="true">🌟</div>
          <h3>The ultimate prestige</h3>
          <p>
            Ascension <strong>resets coins, upgrades AND rebirths</strong> for a massive permanent multiplier and{' '}
            <strong>Stardust</strong> — far stronger than rebirth.
          </p>
          <div className="hero-stats">
            <span className="hero-stat">Ascensions <strong>{fmt(state.ascensions)}</strong></span>
            <span className="hero-stat">Ascend <strong>×{fmt(ascensionMultFor(state.ascensions))}</strong></span>
          </div>
        </div>

        <Panel className="p-3">
          <div className="kv-list">
            <div className="kv-row"><span>Ascension multiplier</span><span className="gain-arrow">×{fmt(ascensionMultFor(state.ascensions))} → ×{fmt(nextMult)}</span></div>
            <div className="kv-row"><span>Rebirth multiplier</span><span className="kv-value">×{fmt(rebirthMultFor(state.rebirths))}</span></div>
          </div>
          <div className="warn-chip mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[.62rem] font-extrabold">
            ⚡ Ascension scales much faster than Rebirth
          </div>
        </Panel>

        <Panel className="p-3">
          <SectionTitle icon="🎯">Next Ascension</SectionTitle>
          <ProgressBar value={progress(state.coins, req)} max={100} barClass="violet" />
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[.66rem] font-bold t-muted tabular-nums">
            <span className="flex min-w-0 items-center gap-1"><Coin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{fmtCoins(state.coins)}</span></span>
            <span className="shrink-0">/ {fmtCoins(req)}</span>
          </div>

          <div className="mt-3">
            {!armed ? (
              <button
                type="button"
                disabled={!meets}
                onClick={() => setArmed(true)}
                className="m-btn m-btn-primary m-btn-lg m-btn-block"
              >
                {meets ? '🌟 Ascend Now' : `Need ${fmtCoins(req)} coins`}
              </button>
            ) : (
              <div className="space-y-2">
                <div className="confirm-box">⚠️ Resets coins, upgrades &amp; rebirths. Pets, worlds, gems &amp; cosmic perks are kept!</div>
                <div className="flex gap-2">
                  <button type="button" onClick={doAscend} className="m-btn m-btn-primary flex-1 !py-3">
                    ✅ Confirm Ascend
                  </button>
                  <button type="button" onClick={() => setArmed(false)} className="m-btn m-btn-ghost flex-1 !py-3">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {meets && (
            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[.76rem] font-extrabold t-warn">
              Reward:
              <span className="warn-chip inline-flex items-center gap-1 rounded-full border px-2.5 py-1">
                <Stardust className="h-4 w-4" /> +{fmt(reward)} Stardust
              </span>
            </div>
          )}
        </Panel>

        {/* Cosmic Shop */}
        <Panel className="p-3">
          <SectionTitle
            icon="✨"
            right={<span className="m-chip m-chip-gold"><Stardust className="h-3.5 w-3.5" /> {fmt(state.stardust)}</span>}
          >
            Cosmic Shop
          </SectionTitle>
          <p className="mb-2.5 text-[.64rem] font-semibold leading-relaxed t-muted">
            Spend Stardust on permanent upgrades that persist through rebirth &amp; ascension.
          </p>
          <div className="space-y-2">
            {COSMIC_UPGRADES.map((c) => {
              const lvl = state.cosmic[c.id] ?? 0;
              const maxed = lvl >= c.maxLevel;
              const cost = cosmicCost(c, lvl);
              const afford = state.stardust >= cost;
              return (
                <div key={c.id} className={cn('shop-row', maxed && 'is-active')}>
                  <div className={cn('shop-icon bg-gradient-to-b text-white', c.gradient)} aria-hidden="true">
                    {c.emoji}
                  </div>
                  <div className="shop-info">
                    <div className="shop-title">
                      <span className="truncate">{c.name}</span>
                      <span className={cn('m-chip !px-1.5 !py-0 !text-[.55rem]', maxed ? 'm-chip-gold' : 'm-chip-violet')}>Lv {lvl}/{c.maxLevel}</span>
                    </div>
                    <div className="shop-desc">{c.desc}</div>
                  </div>
                  <button
                    type="button"
                    disabled={maxed || !afford}
                    onClick={() => { purchase(muted); api.actions.buyCosmic(c.id); }}
                    className="m-btn m-btn-gold shrink-0 !px-2.5 !py-2 !text-[.72rem]"
                  >
                    {maxed ? <span className="px-1">MAX</span> : <><Stardust className="h-4 w-4" />{fmt(cost)}</>}
                  </button>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
}
