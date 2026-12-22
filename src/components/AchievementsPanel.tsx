import type { GameApi } from '../game/useGame';
import { ACHIEVEMENTS } from '../game/data';
import { fmt } from '../game/format';
import { Gem, Panel, PanelHeading } from './ui';
import { cn } from '../utils/cn';

export function AchievementsPanel({ api }: { api: GameApi }) {
  const { state } = api;
  const claimed = new Set(state.achievements);
  const done = ACHIEVEMENTS.filter((a) => claimed.has(a.id)).length;
  const earned = ACHIEVEMENTS.filter((a) => claimed.has(a.id)).reduce((t, a) => t + a.reward, 0);
  const pct = Math.round((done / ACHIEVEMENTS.length) * 100);

  return (
    <div className="flex h-full flex-col">
      <PanelHeading icon="goals" category="MILESTONES" right={<span className="panel-badge">{done}/{ACHIEVEMENTS.length} complete</span>}>Goals</PanelHeading>

      <div className="stagger game-scroll flex-1 space-y-3 overflow-y-auto p-3">
        <Panel className="p-3">
          <div className="ach-summary">
            <div className="ach-stat">
              <span>Achievements complete</span>
              <strong>{done} <span className="text-[.72rem] font-bold ach-foot">/ {ACHIEVEMENTS.length}</span></strong>
            </div>
            <div className="ach-stat lav">
              <span>Gems earned</span>
              <strong className="ach-earned"><Gem className="h-5 w-5" />{fmt(earned)}</strong>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <div className="m-progress !h-2">
              <div className="m-progress-fill green" style={{ width: `${pct}%` }} />
            </div>
            <span className="shrink-0 text-[.64rem] font-extrabold ach-pct tabular-nums">{pct}%</span>
          </div>
        </Panel>

        <div className="management-card-grid grid gap-2">
          {ACHIEVEMENTS.map((a) => {
            const got = claimed.has(a.id);
            return (
              <div key={a.id} className={cn('ach-card', got && 'is-got')}>
                <div className="ach-icon" aria-hidden="true">{got ? a.emoji : '🔒'}</div>
                <div className="min-w-0 flex-1">
                  <div className="ach-name">
                    <span>{a.name}</span>
                    {got && (
                      <span className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full ach-check text-[.5rem]" aria-label="Complete">✓</span>
                    )}
                  </div>
                  <div className="ach-desc">{a.desc}</div>
                </div>
                <span className="ach-reward">
                  <Gem className="h-3 w-3" />{fmt(a.reward)}
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-center text-[.64rem] font-semibold leading-relaxed ach-foot">
          Achievements auto-complete and reward gems as you play. Keep tapping! 🚀
        </p>
      </div>
    </div>
  );
}
