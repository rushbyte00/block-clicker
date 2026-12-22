import type { GameApi } from '../game/useGame';
import { WORLDS } from '../game/data';
import { fmt, fmtCoins, progress } from '../game/format';
import { whoosh } from '../game/sound';
import { Coin, PanelHeading, ProgressBar } from './ui';
import { Icon } from './Icon';
import { cn } from '../utils/cn';

export function WorldsPanel({ api }: { api: GameApi }) {
  const { state } = api;
  const muted = state.muted;
  const currentWorld = WORLDS.find((w) => w.id === state.currentWorld) ?? WORLDS[0];
  const unlockedCount = state.unlockedWorlds.length;
  const nextLocked = WORLDS.find((w) => !state.unlockedWorlds.includes(w.id));
  const nextCost = nextLocked?.cost ?? 0;
  const nextProgress = progress(state.coins, nextCost);

  return (
    <div className="flex h-full flex-col">
      <PanelHeading icon="worlds" category="EXPLORATION" right={<span className="panel-badge">{unlockedCount}/{WORLDS.length} unlocked</span>}>Worlds</PanelHeading>

      <div className="stagger game-scroll flex-1 space-y-3 overflow-y-auto p-3">
        {/* Hero — current world */}
        <div className="world-hero">
          <div className={cn('world-scene bg-gradient-to-br', currentWorld.bg)}>
            <div className="flex items-center gap-3">
              <div className="world-emblem" aria-hidden="true">{currentWorld.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="world-kicker">Current world</div>
                <h3 className="world-name truncate">{currentWorld.name}</h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="world-mult">×{fmt(currentWorld.multiplier)} coins</span>
                  <span className="world-blurb">{currentWorld.blurb}</span>
                </div>
              </div>
            </div>
          </div>

          {nextLocked ? (
            <div className="world-next">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[11px] font-bold world-next-title">Next: {nextLocked.name}</span>
                <span className="flex shrink-0 items-center gap-1 text-[11px] font-extrabold world-next-value tabular-nums">
                  <Coin className="h-3 w-3" /> {fmtCoins(state.coins)} / {fmtCoins(nextCost)}
                </span>
              </div>
              <div className="mt-1.5">
                <ProgressBar value={nextProgress} max={100} barClass="cyan" />
              </div>
            </div>
          ) : (
            <div className="world-next world-next-done text-center text-[11px] font-extrabold">
              🏆 Every world unlocked!
            </div>
          )}
        </div>

        <p className="m-note">
          <span aria-hidden="true">🚀</span>
          <span>Travel to richer worlds for bigger coin multipliers. Unlocking is permanent — even after rebirth!</span>
        </p>

        {/* World list */}
        <div className="space-y-2.5">
          {WORLDS.map((w) => {
            const unlocked = state.unlockedWorlds.includes(w.id);
            const current = state.currentWorld === w.id;
            const canAfford = state.coins.gte(w.cost);
            const pct = progress(state.coins, w.cost);

            return (
              <div key={w.id} className="cv-auto">
                <div className={cn('world-card', current && 'is-current')}>
                  <div className={cn('world-scene bg-gradient-to-br', w.bg)}>
                    <span className={cn('world-status', current ? 'here' : unlocked ? 'open' : 'locked')}>
                      {current ? '📍 Here' : unlocked ? '✓ Open' : '🔒 Locked'}
                    </span>
                    <div className="flex items-center gap-3 pr-14">
                      <div className="world-emblem !h-12 !w-12 !rounded-2xl !text-2xl" aria-hidden="true">{w.icon}</div>
                      <div className="min-w-0 flex-1">
                        <h3 className="world-name flex items-center gap-2 !text-[.95rem]">
                          <span className="truncate">{w.name}</span>
                          <span className="world-mult shrink-0">×{fmt(w.multiplier)}</span>
                        </h3>
                        <p className="world-blurb mt-0.5 truncate">{w.blurb}</p>
                      </div>
                    </div>
                  </div>

                  {/* Action row */}
                  <div className="world-actions">
                    {current ? (
                      <div className="here-pill flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-[.76rem] font-extrabold">
                        <span className="live-badge inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[.55rem] font-extrabold tracking-wider">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7cf5c4]" /> LIVE
                        </span>
                        You are here
                      </div>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => { whoosh(muted); api.actions.travelWorld(w.id); }}
                        className="m-btn m-btn-dark flex-1"
                      >
                        <Icon name="arrow" size={15} /> Travel here
                      </button>
                    ) : (
                      <>
                        <div className="min-w-0 flex-1">
                          <ProgressBar value={pct} max={100} barClass="cyan" />
                          <div className="mt-1 flex items-center justify-between gap-2 text-[.62rem] font-bold t-muted tabular-nums">
                            <span className="flex min-w-0 items-center gap-1">
                              <Coin className="h-3 w-3 shrink-0" />
                              <span className="truncate">{fmtCoins(state.coins)}</span>
                            </span>
                            <span className="shrink-0">/ {fmtCoins(w.cost)}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => { whoosh(muted); api.actions.travelWorld(w.id); }}
                          className="m-btn m-btn-gold shrink-0"
                        >
                          🔓 Unlock
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
