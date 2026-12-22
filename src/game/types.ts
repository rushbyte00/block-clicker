export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythical' | 'secret';
export type Currency = 'coins' | 'gems';

export interface UpgradeDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  baseCost: number;
  costMult: number;
  gain: number;
  gainType: 'click' | 'cps';
  unlockAt: number;
  gradient: string;
}

export interface PetDef {
  id: string;
  name: string;
  emoji: string;
  rarity: Rarity;
  power: number;
  egg: string;
}

export interface EggWeight { rarity: Rarity; chance: number; }

/** Tier / shop category an egg belongs to (a "pet shop" style organisation). */
export type EggTierId = 'starter' | 'adventure' | 'advanced' | 'premium';

export interface EggDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  cost: number;
  currency: Currency;
  tier: EggTierId;
  weights: EggWeight[];
}

export interface EggTier {
  id: EggTierId;
  name: string;
  emoji: string;
  desc: string;
  gradient: string;
  badge: string;
}

export interface BoostDef {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  mult: number;
  duration: number;
  cost: number;
  gradient: string;
}

export interface WorldDef {
  id: string;
  name: string;
  icon: string;
  multiplier: number;
  cost: number;
  bg: string;
  platform: string;
  blurb: string;
}

export interface OwnedPet {
  uid: string;
  petId: string;
  equipped: boolean;
  shiny: boolean;
}

export interface ActiveBoost {
  defId: string;
  label: string;
  emoji: string;
  mult: number;
  expiresAt: number;
}

export interface GameStats {
  hatches: number;
  shinyHatches: number;
  bestRarity: Rarity | null;
  rebirths: number;
  ascensions: number;
}

export interface AutoBotRuntime {
  unlocked: boolean;
  enabled: boolean;
  speed: number; // clicks per second
}

export interface CosmicUpgDef {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  baseCost: number;
  costMult: number;
  maxLevel: number;
  gradient: string;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  emoji: string;
  reward: number;
  check: (s: GameState) => boolean;
}

export interface CodeRewards { gems?: number; coins?: number; stardust?: number; }

export interface CodeDef {
  code: string;
  rewards: CodeRewards;
  label: string;
}

export interface GameState {
  /** Always a BigNum — coins are "endless". */
  coins: import('./big').BigNum;
  gems: number;
  stardust: number;
  rebirths: number;
  ascensions: number;
  clicks: number;
  totalEarned: import('./big').BigNum;
  upgrades: Record<string, number>;
  cosmic: Record<string, number>;
  currentWorld: string;
  unlockedWorlds: string[];
  pets: OwnedPet[];
  maxEquipped: number;
  boosts: ActiveBoost[];
  stats: GameStats;
  autoBots: Record<string, AutoBotRuntime>;
  achievements: string[];
  codesClaimed: string[];
  lastTick: number;
  muted: boolean;
  offlineGain: import('./big').BigNum;
  passes: string[];
  lastDaily: number;
  playtimeSec: number;
}

export interface GemPack {
  id: string;
  label: string;
  emoji: string;
  gems: number;
  bonus: number;
  price: number;
  gradient: string;
}

export interface CoinPack {
  id: string;
  emoji: string;
  coins: number;
  price: number;
}

export interface GamePass {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  price: number;
  gradient: string;
}
