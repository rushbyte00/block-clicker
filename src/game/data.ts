import type {
  AchievementDef, BoostDef, CodeDef, CosmicUpgDef, EggDef, EggTier, EggTierId, GamePass, GemPack,
  PetDef, Rarity, UpgradeDef, WorldDef, CoinPack,
} from './types';

/* ============================================================
   RARITIES
   ============================================================ */
export const RARITY: Record<
  Rarity,
  { name: string; gradient: string; ring: string; text: string; glow: string; emoji: string }
> = {
  common: { name: 'Common', gradient: 'from-slate-400 to-slate-500', ring: 'ring-slate-300', text: 'text-slate-700', glow: '#94a3b8', emoji: '⚪' },
  rare: { name: 'Rare', gradient: 'from-sky-400 to-blue-600', ring: 'ring-sky-300', text: 'text-blue-700', glow: '#38bdf8', emoji: '🔵' },
  epic: { name: 'Epic', gradient: 'from-fuchsia-500 to-purple-600', ring: 'ring-fuchsia-300', text: 'text-purple-700', glow: '#d946ef', emoji: '🟣' },
  legendary: { name: 'Legendary', gradient: 'from-amber-400 to-orange-500', ring: 'ring-amber-300', text: 'text-orange-600', glow: '#fbbf24', emoji: '🟡' },
  mythical: { name: 'Mythical', gradient: 'from-pink-500 via-rose-500 to-red-500', ring: 'ring-rose-300', text: 'text-rose-600', glow: '#fb7185', emoji: '✨' },
  secret: { name: 'Secret', gradient: 'from-emerald-400 via-cyan-400 to-violet-500', ring: 'ring-emerald-300', text: 'text-emerald-600', glow: '#34d399', emoji: '🌈' },
};

/* ============================================================
   UPGRADES  (shop)
   ============================================================ */
export const UPGRADES: UpgradeDef[] = [
  { id: 'wood_sword', name: 'Wooden Sword', icon: '⚔️', desc: '+click power', baseCost: 15, costMult: 1.14, gain: 1, gainType: 'click', unlockAt: 0, gradient: 'from-amber-500 to-yellow-600' },
  { id: 'iron_glove', name: 'Iron Gauntlet', icon: '🥊', desc: '+click power', baseCost: 180, costMult: 1.15, gain: 6, gainType: 'click', unlockAt: 150, gradient: 'from-slate-400 to-slate-600' },
  { id: 'gold_hammer', name: 'Golden Hammer', icon: '🔨', desc: '+click power', baseCost: 2500, costMult: 1.16, gain: 32, gainType: 'click', unlockAt: 2000, gradient: 'from-yellow-400 to-amber-500' },
  { id: 'diamond_pick', name: 'Diamond Pickaxe', icon: '⛏️', desc: '+click power', baseCost: 45000, costMult: 1.17, gain: 170, gainType: 'click', unlockAt: 35000, gradient: 'from-cyan-400 to-sky-500' },
  { id: 'mythic_wand', name: 'Mythic Wand', icon: '🔮', desc: '+click power', baseCost: 900000, costMult: 1.18, gain: 950, gainType: 'click', unlockAt: 700000, gradient: 'from-fuchsia-500 to-purple-600' },
  { id: 'robot_buddy', name: 'Robot Buddy', icon: '🤖', desc: '+coins / sec', baseCost: 60, costMult: 1.14, gain: 1, gainType: 'cps', unlockAt: 50, gradient: 'from-teal-400 to-emerald-500' },
  { id: 'conveyor', name: 'Coin Conveyor', icon: '⚙️', desc: '+coins / sec', baseCost: 800, costMult: 1.15, gain: 9, gainType: 'cps', unlockAt: 600, gradient: 'from-orange-400 to-red-500' },
  { id: 'coin_factory', name: 'Coin Factory', icon: '🏭', desc: '+coins / sec', baseCost: 12000, costMult: 1.16, gain: 55, gainType: 'cps', unlockAt: 9000, gradient: 'from-indigo-400 to-blue-600' },
  { id: 'money_printer', name: 'Money Printer', icon: '🖨️', desc: '+coins / sec', baseCost: 220000, costMult: 1.17, gain: 320, gainType: 'cps', unlockAt: 160000, gradient: 'from-green-400 to-emerald-600' },
  { id: 'quantum_rig', name: 'Quantum Rig', icon: '💻', desc: '+coins / sec', baseCost: 4500000, costMult: 1.18, gain: 2000, gainType: 'cps', unlockAt: 3000000, gradient: 'from-violet-500 to-fuchsia-600' },
];

/* ============================================================
   PETS  &  EGGS
   ============================================================ */
export const PETS: PetDef[] = [
  // Basic egg
  { id: 'doggo', name: 'Doggo', emoji: '🐶', rarity: 'common', power: 1, egg: 'basic' },
  { id: 'kitty', name: 'Kitty', emoji: '🐱', rarity: 'common', power: 1, egg: 'basic' },
  { id: 'bunbun', name: 'Bunbun', emoji: '🐰', rarity: 'common', power: 1, egg: 'basic' },
  { id: 'froggo', name: 'Froggo', emoji: '🐸', rarity: 'common', power: 2, egg: 'basic' },
  { id: 'firefox', name: 'Firefox', emoji: '🦊', rarity: 'rare', power: 4, egg: 'basic' },
  { id: 'panda', name: 'Panda', emoji: '🐼', rarity: 'rare', power: 5, egg: 'basic' },
  { id: 'monkey', name: 'Monkey', emoji: '🐵', rarity: 'epic', power: 12, egg: 'basic' },
  // Spiky egg
  { id: 'lion', name: 'Lion', emoji: '🦁', rarity: 'rare', power: 5, egg: 'spiky' },
  { id: 'wolf', name: 'Wolf', emoji: '🐺', rarity: 'rare', power: 6, egg: 'spiky' },
  { id: 'tiger', name: 'Tiger', emoji: '🐯', rarity: 'epic', power: 14, egg: 'spiky' },
  { id: 'eagle', name: 'Eagle', emoji: '🦅', rarity: 'epic', power: 16, egg: 'spiky' },
  { id: 'dragon', name: 'Dragon', emoji: '🐉', rarity: 'legendary', power: 38, egg: 'spiky' },
  { id: 'unicorn', name: 'Unicorn', emoji: '🦄', rarity: 'legendary', power: 42, egg: 'spiky' },
  // Royal egg (gems)
  { id: 'hydra', name: 'Hydra', emoji: '🐲', rarity: 'legendary', power: 45, egg: 'royal' },
  { id: 'phoenix', name: 'Phoenix', emoji: '🔥', rarity: 'mythical', power: 95, egg: 'royal' },
  { id: 'starpet', name: 'Starpet', emoji: '⭐', rarity: 'mythical', power: 110, egg: 'royal' },
  { id: 'kingnoob', name: 'King Noob', emoji: '👑', rarity: 'mythical', power: 130, egg: 'royal' },
  { id: 'rainbowcube', name: 'Rainbow Cube', emoji: '🌈', rarity: 'secret', power: 400, egg: 'royal' },
  { id: 'gemgolem', name: 'Gem Golem', emoji: '💎', rarity: 'secret', power: 500, egg: 'royal' },
  // Cyber egg
  { id: 'mechapup', name: 'Mecha Pup', emoji: '🦾', rarity: 'rare', power: 6, egg: 'cyber' },
  { id: 'boltbunny', name: 'Bolt Bunny', emoji: '⚡', rarity: 'rare', power: 7, egg: 'cyber' },
  { id: 'ufo', name: 'UFO', emoji: '🛸', rarity: 'epic', power: 18, egg: 'cyber' },
  { id: 'pixel', name: 'Pixel', emoji: '🎮', rarity: 'epic', power: 20, egg: 'cyber' },
  { id: 'cyborg', name: 'Cyborg', emoji: '🤖', rarity: 'legendary', power: 48, egg: 'cyber' },
  { id: 'geartitan', name: 'Gear Titan', emoji: '⚙️', rarity: 'legendary', power: 52, egg: 'cyber' },
  { id: 'glitch', name: 'Glitch', emoji: '👾', rarity: 'mythical', power: 120, egg: 'cyber' },
  // Void egg
  { id: 'bat', name: 'Bat', emoji: '🦇', rarity: 'epic', power: 19, egg: 'void' },
  { id: 'spider', name: 'Spider', emoji: '🕷️', rarity: 'epic', power: 21, egg: 'void' },
  { id: 'ghost', name: 'Ghost', emoji: '👻', rarity: 'legendary', power: 50, egg: 'void' },
  { id: 'blackhole', name: 'Black Hole', emoji: '🕳️', rarity: 'legendary', power: 55, egg: 'void' },
  { id: 'voiddragon', name: 'Void Dragon', emoji: '🐲', rarity: 'mythical', power: 135, egg: 'void' },
  { id: 'reaper', name: 'Reaper', emoji: '💀', rarity: 'mythical', power: 150, egg: 'void' },
  { id: 'eclipse', name: 'Eclipse', emoji: '🌑', rarity: 'secret', power: 600, egg: 'void' },
  // Omega egg (gems)
  { id: 'solaris', name: 'Solaris', emoji: '☀️', rarity: 'legendary', power: 55, egg: 'omega' },
  { id: 'lunaris', name: 'Lunaris', emoji: '🌙', rarity: 'legendary', power: 58, egg: 'omega' },
  { id: 'galaxy', name: 'Galaxy', emoji: '🌌', rarity: 'mythical', power: 160, egg: 'omega' },
  { id: 'tridentgod', name: 'Trident God', emoji: '🔱', rarity: 'mythical', power: 175, egg: 'omega' },
  { id: 'infinity', name: 'Infinity', emoji: '♾️', rarity: 'secret', power: 800, egg: 'omega' },
  { id: 'kraken', name: 'Cosmic Kraken', emoji: '🦑', rarity: 'secret', power: 900, egg: 'omega' },
  { id: 'primordial', name: 'Primordial', emoji: '🧬', rarity: 'secret', power: 1100, egg: 'omega' },
];

export const PETS_BY_ID: Record<string, PetDef> = Object.fromEntries(PETS.map((p) => [p.id, p]));

export const EGG_TIERS: EggTier[] = [
  {
    id: 'starter',
    name: 'Starter Eggs',
    emoji: '🥚',
    desc: 'Your first friends — cheap and cheerful, with a spark of Rare & Epic luck.',
    gradient: 'from-emerald-400 to-teal-400',
    badge: 'from-slate-200 to-slate-100',
  },
  {
    id: 'adventure',
    name: 'Adventure Eggs',
    emoji: '🦔',
    desc: 'For thrill-seekers. Feast on Rare, Epic and hanging Legendaries.',
    gradient: 'from-sky-400 to-blue-400',
    badge: 'from-sky-100 to-cyan-100',
  },
  {
    id: 'advanced',
    name: 'Advanced Eggs',
    emoji: '💿',
    desc: 'Dangerous spawns — Legendary and Mythical beasts dwell inside.',
    gradient: 'from-violet-500 to-purple-500',
    badge: 'from-violet-100 to-fuchsia-100',
  },
  {
    id: 'premium',
    name: 'Premium Eggs',
    emoji: '👑',
    desc: 'The finest gem eggs, packed with Mythicals and legendary Secrets.',
    gradient: 'from-amber-400 to-orange-500',
    badge: 'from-amber-100 to-yellow-100',
  },
];

export const EGG_TIERS_BY_ID = Object.fromEntries(EGG_TIERS.map((t) => [t.id, t])) as Record<EggTierId, EggTier>;
export const EGGS: EggDef[] = [
  { id: 'basic', name: 'Basic Egg', icon: '🥚', desc: 'A cozy egg full of common friends — with a hint of Rare and Epic luck!', cost: 500, currency: 'coins', tier: 'starter', weights: [{ rarity: 'common', chance: 0.70 }, { rarity: 'rare', chance: 0.25 }, { rarity: 'epic', chance: 0.05 }] },
  { id: 'spiky', name: 'Spiky Egg', icon: '🦔', desc: 'A prickly shell hiding Rare beasts — and fierce Legendaries inside!', cost: 25000, currency: 'coins', tier: 'adventure', weights: [{ rarity: 'rare', chance: 0.50 }, { rarity: 'epic', chance: 0.35 }, { rarity: 'legendary', chance: 0.15 }] },
  { id: 'cyber', name: 'Cyber Egg', icon: '💿', desc: 'High-tech critters straight from the future. A Mythical surprise awaits!', cost: 1200000, currency: 'coins', tier: 'advanced', weights: [{ rarity: 'rare', chance: 0.40 }, { rarity: 'epic', chance: 0.35 }, { rarity: 'legendary', chance: 0.20 }, { rarity: 'mythical', chance: 0.05 }] },
  { id: 'void', name: 'Void Egg', icon: '🌑', desc: 'An endless darkness within — home to Mythics and a whisper of Secret!', cost: 60000000, currency: 'coins', tier: 'advanced', weights: [{ rarity: 'epic', chance: 0.35 }, { rarity: 'legendary', chance: 0.35 }, { rarity: 'mythical', chance: 0.25 }, { rarity: 'secret', chance: 0.05 }] },
  { id: 'royal', name: 'Royal Egg', icon: '👑', desc: 'Fit for a king! Premium egg brimming with Mythicals and Secrets.', cost: 80, currency: 'gems', tier: 'premium', weights: [{ rarity: 'legendary', chance: 0.55 }, { rarity: 'mythical', chance: 0.38 }, { rarity: 'secret', chance: 0.07 }] },
  { id: 'omega', name: 'Omega Egg', icon: '🌠', desc: 'The ultimate egg — only the mightiest godly Secrets call this home.', cost: 200, currency: 'gems', tier: 'premium', weights: [{ rarity: 'legendary', chance: 0.40 }, { rarity: 'mythical', chance: 0.40 }, { rarity: 'secret', chance: 0.20 }] },
];

export function rollPet(egg: EggDef, luck = 0): { petId: string; rarity: Rarity; shiny: boolean } {
  const r = Math.random();
  let acc = 0;
  let rarity: Rarity = egg.weights[egg.weights.length - 1].rarity;
  for (const w of egg.weights) {
    acc += w.chance;
    if (r <= acc) { rarity = w.rarity; break; }
  }
  const pool = PETS.filter((p) => p.egg === egg.id && p.rarity === rarity);
  const pet = pool.length ? pool[Math.floor(Math.random() * pool.length)] : PETS[0];
  const shiny = Math.random() < 0.02 + luck;
  return { petId: pet.id, rarity, shiny };
}

/* ============================================================
   WORLDS
   ============================================================ */
export const WORLDS: WorldDef[] = [
  { id: 'spawn', name: 'Spawn World', icon: '🌳', multiplier: 1, cost: 0, bg: 'from-lime-300 via-emerald-200 to-teal-200', platform: 'from-emerald-400 to-teal-600', blurb: 'Where every noob begins.' },
  { id: 'candy', name: 'Candy Land', icon: '🍭', multiplier: 3, cost: 75000, bg: 'from-pink-300 via-fuchsia-300 to-violet-300', platform: 'from-fuchsia-500 to-violet-600', blurb: 'A sugary paradise.' },
  { id: 'space', name: 'Space Station', icon: '🚀', multiplier: 8, cost: 8000000, bg: 'from-indigo-700 via-blue-700 to-cyan-800', platform: 'from-cyan-400 to-indigo-500', blurb: 'Zero gravity, infinite riches.' },
  { id: 'lava', name: 'Lava Realm', icon: '🔥', multiplier: 22, cost: 700000000, bg: 'from-red-500 via-orange-500 to-amber-600', platform: 'from-orange-500 to-red-700', blurb: 'Forged in fire.' },
  { id: 'cloud', name: 'Cloud Kingdom', icon: '☁️', multiplier: 60, cost: 70000000000, bg: 'from-sky-100 via-sky-200 to-cyan-200', platform: 'from-cyan-300 to-sky-500', blurb: 'Heavenly heights.' },
  { id: 'void', name: 'Void Dimension', icon: '🌌', multiplier: 175, cost: 6000000000000, bg: 'from-violet-800 via-purple-800 to-fuchsia-900', platform: 'from-fuchsia-500 to-violet-800', blurb: 'Beyond reality.' },
  { id: 'ocean', name: 'Ocean Abyss', icon: '🌊', multiplier: 500, cost: 500000000000000, bg: 'from-cyan-500 via-blue-600 to-indigo-800', platform: 'from-blue-400 to-cyan-600', blurb: 'Depths full of treasure.' },
  { id: 'desert', name: 'Golden Desert', icon: '🏜️', multiplier: 1400, cost: 40000000000000000, bg: 'from-amber-300 via-yellow-400 to-orange-500', platform: 'from-yellow-400 to-amber-600', blurb: 'Sand dunes of pure gold.' },
  { id: 'jungle', name: 'Mystic Jungle', icon: '🌴', multiplier: 4000, cost: 3000000000000000000, bg: 'from-green-500 via-emerald-600 to-teal-800', platform: 'from-emerald-400 to-green-700', blurb: 'Ancient overgrown wealth.' },
  { id: 'ice', name: 'Frozen Peak', icon: '🏔️', multiplier: 12000, cost: 250000000000000000000, bg: 'from-cyan-200 via-sky-300 to-blue-300', platform: 'from-sky-300 to-cyan-500', blurb: 'Crisp, cold, coin-filled.' },
  { id: 'crystal', name: 'Crystal Caverns', icon: '🔮', multiplier: 40000, cost: 20000000000000000000000, bg: 'from-fuchsia-400 via-violet-400 to-indigo-500', platform: 'from-violet-400 to-fuchsia-600', blurb: 'Glowing gems everywhere.' },
  { id: 'inferno', name: 'Inferno Core', icon: '🌋', multiplier: 120000, cost: 1500000000000000000000000, bg: 'from-red-600 via-orange-600 to-yellow-600', platform: 'from-red-500 to-orange-700', blurb: 'The planet\'s molten heart.' },
  { id: 'galaxy', name: 'Galactic Edge', icon: '🌠', multiplier: 400000, cost: 120000000000000000000000000, bg: 'from-indigo-900 via-purple-900 to-pink-900', platform: 'from-violet-500 to-pink-600', blurb: 'At the rim of the universe.' },
  { id: 'singularity', name: 'The Singularity', icon: '🌀', multiplier: 1500000, cost: 10000000000000000000000000000, bg: 'from-slate-900 via-violet-950 to-fuchsia-950', platform: 'from-fuchsia-600 to-slate-800', blurb: 'Where all wealth converges.' },
];
export const WORLDS_BY_ID: Record<string, WorldDef> = Object.fromEntries(WORLDS.map((w) => [w.id, w]));

/* ============================================================
   BOOSTS  (gem shop)
   ============================================================ */
export const BOOSTS: BoostDef[] = [
  { id: 'clover', name: 'Lucky Clover', emoji: '🍀', desc: 'x2 all coins for 60s', mult: 2, duration: 60, cost: 10, gradient: 'from-green-400 to-emerald-600' },
  { id: 'frenzy', name: 'Coin Frenzy', emoji: '⚡', desc: 'x5 all coins for 30s', mult: 5, duration: 30, cost: 25, gradient: 'from-yellow-400 to-orange-500' },
  { id: 'mega', name: 'Mega Rush', emoji: '💥', desc: 'x10 all coins for 20s', mult: 10, duration: 20, cost: 60, gradient: 'from-fuchsia-500 to-pink-600' },
  { id: 'golden', name: 'Golden Hour', emoji: '🌞', desc: 'x3 all coins for 60s', mult: 3, duration: 60, cost: 40, gradient: 'from-amber-300 to-orange-500' },
  { id: 'luck', name: 'Lucky Strike', emoji: '🎰', desc: 'x6 all coins for 30s', mult: 6, duration: 30, cost: 70, gradient: 'from-rose-400 to-red-500' },
  { id: 'thunder', name: 'Thunderstorm', emoji: '⛈️', desc: 'x8 all coins for 25s', mult: 8, duration: 25, cost: 95, gradient: 'from-indigo-400 to-purple-600' },
  { id: 'storm', name: 'Coin Storm', emoji: '🌪️', desc: 'x12 all coins for 20s', mult: 12, duration: 20, cost: 140, gradient: 'from-cyan-400 to-sky-600' },
  { id: 'royal', name: 'Royal Blessing', emoji: '👑', desc: 'x15 all coins for 18s', mult: 15, duration: 18, cost: 180, gradient: 'from-violet-400 to-fuchsia-600' },
  { id: 'god', name: 'God Mode', emoji: '✨', desc: 'x25 all coins for 15s', mult: 25, duration: 15, cost: 300, gradient: 'from-amber-300 via-yellow-400 to-fuchsia-500' },
  { id: 'dragon', name: 'Dragon Breach', emoji: '🐉', desc: 'x50 all coins for 12s', mult: 50, duration: 12, cost: 600, gradient: 'from-orange-500 to-red-600' },
];

/* ============================================================
   AUTO BOTS
   ============================================================ */
export interface AutoBotDef {
  id: string; name: string; emoji: string;
  unlockCost: number; unlockCurrency: 'coins' | 'gems';
  baseSpeed: number; speedCap: number; baseUpgradeCost: number; costMult: number;
  gradient: string; blurb: string; legend?: boolean;
}
export const AUTO_BOTS: AutoBotDef[] = [
  { id: 'basic', name: 'Basic Bot', emoji: '🤖', unlockCost: 50, unlockCurrency: 'gems', baseSpeed: 3, speedCap: 25, baseUpgradeCost: 2500, costMult: 1.7, gradient: 'from-violet-400 to-fuchsia-500', blurb: 'A trusty auto-tapper.' },
  { id: 'legend', name: 'Legend Autoclicker', emoji: '⚡', unlockCost: 1_000_000_000, unlockCurrency: 'coins', baseSpeed: 30, speedCap: 100, baseUpgradeCost: 50_000_000, costMult: 1.5, gradient: 'from-amber-300 via-yellow-400 to-orange-500', blurb: 'Blazing-fast legendary power.', legend: true },
];

/* ============================================================
   STORE  (packs / passes / daily)
   ============================================================ */
export const DAILY_GEMS_BASE = 25;
export const DAILY_COOLDOWN = 24 * 60 * 60 * 1000;

export const GEM_PACKS: GemPack[] = [
  { id: 'g1', label: 'Pile', emoji: '💵', gems: 80, bonus: 0, price: 99, gradient: 'from-sky-400 to-blue-500' },
  { id: 'g2', label: 'Bag', emoji: '💼', gems: 500, bonus: 30, price: 499, gradient: 'from-violet-400 to-purple-500' },
  { id: 'g3', label: 'Chest', emoji: '🏦', gems: 1300, bonus: 180, price: 999, gradient: 'from-amber-400 to-orange-500' },
  { id: 'g4', label: 'Mountain', emoji: '🏛️', gems: 3500, bonus: 800, price: 2499, gradient: 'from-pink-400 to-rose-500' },
];

export const COIN_PACKS: CoinPack[] = [
  { id: 'c1', emoji: '💵', coins: 50000, price: 5 },
  { id: 'c2', emoji: '💰', coins: 600000, price: 35 },
  { id: 'c3', emoji: '🤑', coins: 8000000, price: 250 },
  { id: 'c4', emoji: '💎', coins: 100000000, price: 1500 },
];

export const GAME_PASSES: GamePass[] = [
  { id: 'double_coins', name: '2x Coins Forever', emoji: '💰', desc: 'Doubles every coin you earn.', price: 99, gradient: 'from-yellow-400 to-amber-500' },
  { id: 'double_click', name: '2x Click Power', emoji: '👆', desc: 'Doubles your tap strength.', price: 79, gradient: 'from-orange-400 to-red-500' },
  { id: 'triple_click', name: '3x Click Power', emoji: '💪', desc: 'Triples your tap strength on top of every other boost.', price: 179, gradient: 'from-red-500 to-rose-600' },
  { id: 'auto_tapper', name: 'Auto Tapper', emoji: '🤖', desc: 'Automatically taps 8x per second.', price: 149, gradient: 'from-teal-400 to-emerald-500' },
  { id: 'mega_tapper', name: 'Mega Tapper', emoji: '🦾', desc: 'Auto taps 16x per second.', price: 299, gradient: 'from-emerald-500 to-teal-600' },
  { id: 'extra_slots', name: '+3 Pet Slots', emoji: '🐾', desc: 'Permanently equip 3 more pets.', price: 129, gradient: 'from-fuchsia-400 to-purple-500' },
  { id: 'extra_slots2', name: '+5 Pet Slots', emoji: '🐕', desc: 'Permanently equip 5 more pets.', price: 249, gradient: 'from-purple-500 to-indigo-600' },
  { id: 'vip', name: 'VIP Membership', emoji: '👑', desc: '+25% all coins & bigger daily gems.', price: 199, gradient: 'from-amber-300 to-yellow-500' },
  { id: 'lucky', name: 'Lucky Hatcher', emoji: '🍀', desc: '+5% chance to hatch a shiny pet.', price: 149, gradient: 'from-green-400 to-emerald-500' },
  { id: 'lucky2', name: 'Lucky Hatcher II', emoji: '🌟', desc: '+10% chance to hatch a shiny pet.', price: 299, gradient: 'from-cyan-400 to-teal-500' },
];

/* ============================================================
   ASCENSION  +  COSMIC SHOP  (stardust)
   ============================================================ */
export function rebirthMultFor(rebirths: number): number {
  return 1 + rebirths * 0.5;
}
/** Ascension grants a much bigger permanent multiplier than rebirth. */
export function ascensionMultFor(ascensions: number): number {
  return 1 + ascensions * 2;
}

export const COSMIC_UPGRADES: CosmicUpgDef[] = [
  { id: 'more_click', name: 'Cosmic Click', emoji: '⚡', desc: '+25% click power per level', baseCost: 5, costMult: 1.6, maxLevel: 20, gradient: 'from-orange-400 to-red-500' },
  { id: 'more_income', name: 'Cosmic Income', emoji: '⚙️', desc: '+25% coins/sec per level', baseCost: 8, costMult: 1.7, maxLevel: 20, gradient: 'from-emerald-400 to-teal-500' },
  { id: 'more_gems', name: 'Cosmic Greed', emoji: '💎', desc: '+1 gem per rebirth per level', baseCost: 12, costMult: 1.9, maxLevel: 10, gradient: 'from-cyan-400 to-blue-500' },
  { id: 'more_luck', name: 'Cosmic Luck', emoji: '🍀', desc: '+2% shiny hatch chance per level', baseCost: 20, costMult: 2.2, maxLevel: 5, gradient: 'from-lime-400 to-green-500' },
];

/* ============================================================
   ACHIEVEMENTS
   ============================================================ */
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_tap', name: 'First Tap', desc: 'Click once', emoji: '👆', reward: 2, check: (s) => s.clicks >= 1 },
  { id: 'taps_100', name: 'Getting Clicky', desc: 'Reach 100 taps', emoji: '⚡', reward: 5, check: (s) => s.clicks >= 100 },
  { id: 'taps_1k', name: 'Tap Master', desc: 'Reach 1,000 taps', emoji: '💥', reward: 15, check: (s) => s.clicks >= 1000 },
  { id: 'taps_10k', name: 'Carpal Tunnel', desc: 'Reach 10,000 taps', emoji: '🚀', reward: 40, check: (s) => s.clicks >= 10000 },
  { id: 'earn_1m', name: 'Pocket Change', desc: 'Earn 1M total coins', emoji: '💰', reward: 10, check: (s) => s.totalEarned.gte(1e6) },
  { id: 'earn_1b', name: 'Tycoon', desc: 'Earn 1B total coins', emoji: '💰', reward: 50, check: (s) => s.totalEarned.gte(1e9) },
  { id: 'earn_1t', name: 'Trillionaire', desc: 'Earn 1T total coins', emoji: '💰', reward: 200, check: (s) => s.totalEarned.gte(1e12) },
  { id: 'pet_1', name: 'First Pet', desc: 'Own a pet', emoji: '🐾', reward: 5, check: (s) => s.pets.length >= 1 },
  { id: 'pet_10', name: 'Pet Collector', desc: 'Own 10 pets', emoji: '🐾', reward: 20, check: (s) => s.pets.length >= 10 },
  { id: 'pet_25', name: 'Zookeeper', desc: 'Own 25 pets', emoji: '🐾', reward: 60, check: (s) => s.pets.length >= 25 },
  { id: 'shiny', name: 'Sparkly', desc: 'Hatch a shiny pet', emoji: '✨', reward: 30, check: (s) => s.stats.shinyHatches >= 1 },
  { id: 'hatch_10', name: 'Egg Incubator', desc: 'Hatch 10 eggs', emoji: '🥚', reward: 10, check: (s) => s.stats.hatches >= 10 },
  { id: 'hatch_100', name: 'Egg Farmer', desc: 'Hatch 100 eggs', emoji: '🥚', reward: 50, check: (s) => s.stats.hatches >= 100 },
  { id: 'world_3', name: 'Explorer', desc: 'Unlock 3 worlds', emoji: '🌍', reward: 15, check: (s) => s.unlockedWorlds.length >= 3 },
  { id: 'world_all', name: 'World Conqueror', desc: 'Unlock all worlds', emoji: '🏆', reward: 250, check: (s) => s.unlockedWorlds.length >= WORLDS.length },
  { id: 'rebirth_1', name: 'Born Again', desc: 'Rebirth once', emoji: '♻️', reward: 10, check: (s) => s.rebirths >= 1 },
  { id: 'rebirth_10', name: 'Phoenix', desc: 'Reach 10 rebirths', emoji: '♻️', reward: 50, check: (s) => s.rebirths >= 10 },
  { id: 'ascend_1', name: 'Ascended', desc: 'Ascend once', emoji: '🌟', reward: 100, check: (s) => s.ascensions >= 1 },
  { id: 'ascend_5', name: 'Cosmic Being', desc: 'Reach 5 ascensions', emoji: '🌟', reward: 500, check: (s) => s.ascensions >= 5 },
];

/* ============================================================
   CODES  (redeem for rewards)
   ============================================================ */
export const CODES: CodeDef[] = [
  { code: 'RELEASE', rewards: { gems: 100 }, label: '100 💎' },
  { code: 'BLOCKS', rewards: { coins: 100000 }, label: '100K 💵' },
  { code: 'STARDUST', rewards: { stardust: 5 }, label: '5 🌟' },
  { code: 'BIGPET', rewards: { gems: 250 }, label: '250 💎' },
  { code: 'LUCKY7', rewards: { coins: 7777777, gems: 7 }, label: '7.7M 💵 + 7 💎' },
];
