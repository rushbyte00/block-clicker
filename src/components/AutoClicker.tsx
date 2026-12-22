import { AUTO_BOTS } from '../game/data';
import type { AutoBotDef } from '../game/data';
import { autoSpeedCost } from '../game/calc';
import { fmt } from '../game/format';
import { Coin, Gem } from './ui';
import type { AutoBotRuntime } from '../game/types';
import type { BigNum } from '../game/big';
import { cn } from '../utils/cn';

export function AutoClickerControl({
  autoBots, coins, gems, onUnlock, onToggle, onUpgrade,
}: {
  autoBots: Record<string, AutoBotRuntime>;
  coins: BigNum;
  gems: number;
  onUnlock: (botId: string) => void;
  onToggle: (botId: string) => void;
  onUpgrade: (botId: string) => void;
}) {
  return (
    <div className="bot-list">
      {AUTO_BOTS.map((def) => (
        <BotRow
          key={def.id}
          def={def}
          rt={autoBots[def.id] ?? { unlocked: false, enabled: false, speed: def.baseSpeed }}
          coins={coins}
          gems={gems}
          onUnlock={onUnlock}
          onToggle={onToggle}
          onUpgrade={onUpgrade}
        />
      ))}
    </div>
  );
}

function BotRow({
  def, rt, coins, gems, onUnlock, onToggle, onUpgrade,
}: {
  def: AutoBotDef;
  rt: AutoBotRuntime;
  coins: BigNum;
  gems: number;
  onUnlock: (botId: string) => void;
  onToggle: (botId: string) => void;
  onUpgrade: (botId: string) => void;
}) {
  if (!rt.unlocked) {
    const afford = def.unlockCurrency === 'gems' ? gems >= def.unlockCost : coins.gte(def.unlockCost);
    return (
      <button
        type="button"
        onClick={() => onUnlock(def.id)}
        disabled={!afford}
        className="bot-locked"
      >
        <span className="text-base">{def.emoji}</span>
        <span>Unlock {def.name}</span>
        <span className="bot-price">
          {def.unlockCurrency === 'gems' ? <Gem className="h-4 w-4" /> : <Coin className="h-4 w-4" />}
          {fmt(def.unlockCost)}
        </span>
      </button>
    );
  }

  const nextCost = autoSpeedCost(def, rt.speed);
  const maxed = rt.speed >= def.speedCap;
  const canUpgrade = !maxed && coins.gte(nextCost);

  return (
    <div className={cn('bot-active', rt.enabled && 'is-on')}>
      <button
        type="button"
        onClick={() => onToggle(def.id)}
        aria-pressed={rt.enabled}
        title={`${rt.enabled ? 'Pause' : 'Resume'} ${def.name}`}
        className="bot-toggle"
      >
        <span aria-hidden="true">{def.emoji}</span>
        <span className="bot-name">{def.name}</span>
        <span className="bot-state">{rt.enabled ? 'ON' : 'OFF'}</span>
      </button>

      <span className="bot-speed" title="Clicks per second">⚡ {rt.speed}/s</span>

      <button
        type="button"
        onClick={() => onUpgrade(def.id)}
        disabled={!canUpgrade}
        className="bot-upgrade"
        aria-label={maxed ? `${def.name} speed is maxed` : `Upgrade ${def.name} speed`}
      >
        {maxed ? (
          <span>MAX</span>
        ) : (
          <>
            <Coin className="h-4 w-4" />{fmt(nextCost)}
            <span className="bot-plus">+1/s</span>
          </>
        )}
      </button>
    </div>
  );
}
