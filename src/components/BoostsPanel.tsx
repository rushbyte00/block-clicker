import type { GameApi } from '../game/useGame';
import { BOOSTS } from '../game/data';
import { fmt, fmtTime } from '../game/format';
import { purchase } from '../game/sound';
import { Gem, Panel, PanelHeading, SectionTitle } from './ui';
import { cn } from '../utils/cn';
import { useNow } from '../utils/useNow';

export function BoostsPanel({ api }: { api: GameApi }) {
  const { state, derived } = api;
  const muted = state.muted;
  // Ticker keeps boost countdowns live even when no idle income is flowing.
  const now = useNow(derived.activeBoosts.length > 0);

  return (
    <div className="flex h-full flex-col">
      <PanelHeading icon="boosts" category="POWER-UPS" right={<span className="panel-badge"><Gem className="mr-1 inline-block h-3 w-3 align-[-2px]" />{fmt(state.gems)} gems</span>}>Gem Shop</PanelHeading>

      <div className="stagger game-scroll flex-1 space-y-3 overflow-y-auto p-3">
        {/* Active boosts */}
        {derived.activeBoosts.length > 0 && (
          <Panel className="p-3">
            <SectionTitle icon="🔥" right={<span className="m-chip m-chip-gold">{derived.activeBoosts.length} active</span>}>
              Active Boosts
            </SectionTitle>
            <div className="space-y-2">
              {derived.activeBoosts.map((b) => {
                const remaining = Math.max(0, (b.expiresAt - now) / 1000);
                const def = BOOSTS.find((x) => x.id === b.defId);
                const pct = def ? Math.max(0, Math.min(100, ((b.expiresAt - now) / (def.duration * 1000)) * 100)) : 0;
                return (
                  <div key={b.defId} className="boost-row">
                    <span className="boost-emoji" aria-hidden="true">{b.emoji}</span>
                    <div className="boost-info">
                      <div className="boost-name truncate">{b.label}</div>
                      <div className="boost-meta truncate">×{fmt(b.mult)} coins · {fmtTime(remaining)} left</div>
                    </div>
                    <div className="boost-timer" aria-label={`${fmtTime(remaining)} remaining`}>⏳ {fmtTime(remaining)}</div>
                    <span className="boost-bar" style={{ width: `${pct}%` }} aria-hidden="true" />
                  </div>
                );
              })}
            </div>
            <p className="boost-tip mt-2 text-center text-[.62rem] font-semibold">
              💡 Buying the same boost again <span className="font-extrabold">stacks its duration</span> (60s + 60s = 120s)!
            </p>
          </Panel>
        )}

        <Panel className="p-3">
          <SectionTitle icon="⚡">Buy Boosts</SectionTitle>
          <div className="space-y-2">
            {BOOSTS.map((b) => {
              const afford = state.gems >= b.cost;
              const active = derived.activeBoosts.find((ab) => ab.defId === b.id);
              return (
                <div key={b.id} className={cn('shop-row', active && 'is-active')}>
                  <div className={cn('shop-icon bg-gradient-to-b text-white', b.gradient)} aria-hidden="true">
                    {b.emoji}
                  </div>
                  <div className="shop-info">
                    <div className="shop-title">
                      <span className="truncate">{b.name}</span>
                      <span className="m-chip m-chip-violet !px-1.5 !py-0 !text-[.55rem]">×{fmt(b.mult)}</span>
                    </div>
                    <div className="shop-desc">{b.desc}</div>
                    <div className="shop-meta">{b.duration}s · {fmt(b.cost)} gems each</div>
                  </div>
                  <button
                    type="button"
                    disabled={!afford}
                    onClick={() => { purchase(muted); api.actions.buyBoost(b.id); }}
                    className={cn('m-btn shrink-0 !px-2.5 !py-2 !text-[.72rem]', active ? 'm-btn-gold' : 'm-btn-cyan')}
                  >
                    <Gem className="h-4 w-4" /> {active ? `+${fmt(b.duration)}s` : fmt(b.cost)}
                  </button>
                </div>
              );
            })}
          </div>
        </Panel>

        <div className="m-note">
          <span aria-hidden="true">💡</span>
          <span>Earn gems by rebirthing and selling pets, then spend them here for explosive coin bursts! Buying the same boost again adds to its timer instead of replacing it.</span>
        </div>
      </div>
    </div>
  );
}
