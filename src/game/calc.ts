import type { CosmicUpgDef, UpgradeDef } from './types';
import type { AutoBotDef } from './data';
import { BigNum, toBig } from './big';

/** Total cost to buy `count` levels of an upgrade starting at `level`. */
export function upgradeCost(def: UpgradeDef, level: number, count = 1): BigNum {
  const r = def.costMult;
  const base = toBig(def.baseCost).mul(toBig(r).pow(level));
  const total = base.mul(toBig(r).pow(count).sub(1)).div(r - 1);
  return total;
}

/** How many levels can be bought with `coins`. */
export function maxAffordable(def: UpgradeDef, level: number, coins: number | BigNum): number {
  const r = def.costMult;
  const base = toBig(def.baseCost).mul(toBig(r).pow(level));
  const coinBig = toBig(coins);
  if (coinBig.lt(base)) return 0;
  // count = floor( log( coins*(r-1)/base + 1 ) / log(r) )
  const coinsRatioPlus1 = coinBig.mul(r - 1).div(base).add(1);
  const logNum = coinsRatioPlus1.log10Abs();
  const logR = Math.log10(r);
  return Math.max(0, Math.floor(logNum / logR));
}

/** Cost to unlock the next pet equip slot. */
export function slotCost(currentMax: number): number {
  return 25 * Math.pow(2, currentMax - 3);
}

/** Coins required to perform the (rebirth+1)-th rebirth. */
export function rebirthRequirement(rebirths: number): BigNum {
  return toBig(1_000_000).mul(toBig(3.5).pow(rebirths));
}

const REBIRTH_GROWTH = 3.5;
const REBIRTH_LOG = Math.log10(REBIRTH_GROWTH);

/**
 * Total coins required to perform `count` consecutive rebirths starting at
 * `rebirths`. This is the geometric sum of every tier's requirement, so a
 * player can save up and cash in several rebirths with a single reset.
 */
export function rebirthBulkCost(rebirths: number, count: number): BigNum {
  if (count <= 0) return BigNum.ZERO;
  const base = rebirthRequirement(rebirths);
  return base.mul(toBig(REBIRTH_GROWTH).pow(count).sub(1)).div(REBIRTH_GROWTH - 1);
}

/** How many consecutive rebirths the current coin bank can pay for. */
export function maxRebirthCount(rebirths: number, coins: number | BigNum, cap = 50): number {
  const c = toBig(coins);
  const base = rebirthRequirement(rebirths);
  if (c.lt(base)) return 0;
  // Solve the geometric sum for k: coins >= base * (r^k - 1) / (r - 1).
  const ratioPlusOne = c.mul(REBIRTH_GROWTH - 1).div(base).add(1);
  let k = Math.floor(ratioPlusOne.log10Abs() / REBIRTH_LOG + 1e-7);
  k = Math.max(0, Math.min(cap, k));
  // Guard against floating-point drift at an exact tier boundary.
  while (k > 0 && rebirthBulkCost(rebirths, k).gt(c)) k -= 1;
  return k;
}

/** Gems rewarded for rebirthing, plus any cosmic gem bonus. */
export function rebirthReward(coins: number | BigNum, gemBonus = 0): number {
  const c = toBig(coins);
  if (c.lt(1_000_000)) return 0;
  const log = c.log10Abs();
  return Math.max(2, Math.floor(log - 5) * 2) + gemBonus;
}

/**
 * Gems earned by a bulk rebirth. The first reset is valued from the bank the
 * player actually holds; later tiers are valued at their own requirement
 * (the coins they would have re-earned before each reset).
 */
export function rebirthBulkReward(
  coins: number | BigNum,
  rebirths: number,
  count: number,
  gemBonus = 0,
): number {
  if (count <= 0) return 0;
  let total = rebirthReward(coins, gemBonus);
  for (let i = 1; i < count; i++) {
    const log = 6 + (rebirths + i) * REBIRTH_LOG;
    total += Math.max(2, Math.floor(log - 5) * 2) + gemBonus;
  }
  return total;
}

export function rarityRank(r: string): number {
  const order = ['common', 'rare', 'epic', 'legendary', 'mythical', 'secret'];
  return order.indexOf(r);
}

/** Coin cost to raise a bot's speed by +1/sec, based on its definition. */
export function autoSpeedCost(def: AutoBotDef, speed: number): BigNum {
  return toBig(def.baseUpgradeCost).mul(toBig(def.costMult).pow(Math.max(0, speed - def.baseSpeed)));
}

/* -------------------- Ascension (prestige layer 2) -------------------- */

/** Coins required for the next ascension. */
export function ascensionRequirement(ascensions: number): BigNum {
  return toBig(1e12).mul(toBig(60).pow(ascensions));
}

/** Stardust earned when ascending with `coins` in the bank. */
export function stardustReward(coins: number | BigNum): number {
  const c = toBig(coins);
  if (c.lt(1e12)) return 0;
  return Math.max(10, Math.floor(c.log10Abs() - 11) * 5);
}

/** Stardust cost of the next level of a cosmic upgrade. */
export function cosmicCost(def: CosmicUpgDef, level: number): number {
  return Math.ceil(def.baseCost * Math.pow(def.costMult, level));
}