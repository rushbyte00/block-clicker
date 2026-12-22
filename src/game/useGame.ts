import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ActiveBoost, Currency, GameState, OwnedPet, Rarity } from './types';
import { BigNum } from './big';
import {
  ACHIEVEMENTS, AUTO_BOTS, BOOSTS, CODES, COSMIC_UPGRADES, DAILY_COOLDOWN, DAILY_GEMS_BASE,
  EGGS, PETS_BY_ID, UPGRADES, WORLDS_BY_ID, ascensionMultFor, rebirthMultFor, rollPet,
} from './data';
import {
  ascensionRequirement, autoSpeedCost, cosmicCost, maxAffordable, rebirthBulkCost,
  rebirthBulkReward, slotCost, stardustReward, upgradeCost,
} from './calc';
import { SAVE_ERROR_EVENT } from './storage';

const TICK_MS = 250;
const AUTO_CRIT_CHANCE = 0.07;
const AUTO_CRIT_MULT = 7;

function defaultAutoBots(): GameState['autoBots'] {
  return Object.fromEntries(AUTO_BOTS.map((b) => [b.id, { unlocked: false, enabled: false, speed: b.baseSpeed }]));
}

function expectedAutoGain(cp: number, clicks: number): number {
  return clicks * cp * (1 + AUTO_CRIT_CHANCE * (AUTO_CRIT_MULT - 1));
}

export function defaultState(): GameState {
  return {
    coins: BigNum.ZERO,
    gems: 0,
    stardust: 0,
    rebirths: 0,
    ascensions: 0,
    clicks: 0,
    totalEarned: BigNum.ZERO,
    upgrades: {},
    cosmic: {},
    currentWorld: 'spawn',
    unlockedWorlds: ['spawn'],
    pets: [],
    maxEquipped: 3,
    boosts: [],
    stats: { hatches: 0, shinyHatches: 0, bestRarity: null, rebirths: 0, ascensions: 0 },
    autoBots: defaultAutoBots(),
    achievements: [],
    codesClaimed: [],
    lastTick: Date.now(),
    muted: false,
    offlineGain: BigNum.ZERO,
    passes: [],
    lastDaily: 0,
    playtimeSec: 0,
  };
}

/** Parse a serialized save into a fresh GameState (used when loading a profile). */
export function parseSave(raw: unknown): GameState {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const parsed = raw as any;

  // Build autoBots (migrate old single autoclicker if present).
  const autoBots = defaultAutoBots();
  if (parsed.autoBots && typeof parsed.autoBots === 'object') {
    for (const def of AUTO_BOTS) {
      const rt = parsed.autoBots[def.id];
      if (rt) autoBots[def.id] = {
        unlocked: !!rt.unlocked, enabled: !!rt.enabled,
        speed: Math.min(def.speedCap, Math.max(def.baseSpeed, typeof rt.speed === 'number' ? rt.speed : def.baseSpeed)),
      };
    }
  } else if (parsed.autoClicker) {
    autoBots.basic = { unlocked: !!parsed.autoClicker.unlocked, enabled: !!parsed.autoClicker.enabled, speed: 3 };
  }

  // Restore boosts that have not expired yet (previously they were dropped on
  // every reload, so players silently lost active timed boosts).
  const now = Date.now();
  const boosts: ActiveBoost[] = Array.isArray(parsed.boosts)
    ? parsed.boosts.filter(
        (b: any) =>
          b && typeof b.defId === 'string' && typeof b.expiresAt === 'number' &&
          b.expiresAt > now && typeof b.mult === 'number',
      )
    : [];

  return {
    ...base,
    ...parsed,
    coins: BigNum.parse(parsed.coins),
    totalEarned: BigNum.parse(parsed.totalEarned),
    offlineGain: BigNum.ZERO,
    stats: { ...base.stats, ...(parsed.stats ?? {}) },
    upgrades: { ...(parsed.upgrades ?? {}) },
    cosmic: { ...(parsed.cosmic ?? {}) },
    unlockedWorlds: Array.from(new Set(['spawn', ...(parsed.unlockedWorlds ?? [])])),
    passes: Array.isArray(parsed.passes) ? parsed.passes : [],
    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    codesClaimed: Array.isArray(parsed.codesClaimed) ? parsed.codesClaimed : [],
    autoBots,
    boosts,
    stardust: typeof parsed.stardust === 'number' ? parsed.stardust : 0,
    ascensions: typeof parsed.ascensions === 'number' ? parsed.ascensions : 0,
    rebirths: typeof parsed.rebirths === 'number' ? parsed.rebirths : 0,
    playtimeSec: typeof parsed.playtimeSec === 'number' ? parsed.playtimeSec : 0,
    lastTick: typeof parsed.lastTick === 'number' ? parsed.lastTick : Date.now(),
    lastDaily: typeof parsed.lastDaily === 'number' ? parsed.lastDaily : 0,
  } as GameState;
}

export interface Derived {
  clickPower: number;
  cps: number;
  clickBase: number;
  cpsBase: number;
  worldMult: number;
  rebirthMult: number;
  ascensionMult: number;
  petMult: number;
  boostMult: number;
  passGlobalMult: number;
  cosmicClickMult: number;
  cosmicCpsMult: number;
  globalMult: number;
  autoTapper: boolean;
  shinyChance: number;
  equipped: OwnedPet[];
  activeBoosts: ActiveBoost[];
}

export function compute(s: GameState): Derived {
  let clickBase = 1;
  let cpsBase = 0;
  for (const up of UPGRADES) {
    const lvl = s.upgrades[up.id] ?? 0;
    if (lvl <= 0) continue;
    if (up.gainType === 'click') clickBase += lvl * up.gain;
    else cpsBase += lvl * up.gain;
  }

  const world = WORLDS_BY_ID[s.currentWorld] ?? WORLDS_BY_ID['spawn'];
  const worldMult = world.multiplier;
  const rebirthMult = rebirthMultFor(s.rebirths);
  const ascensionMult = ascensionMultFor(s.ascensions);

  const equipped: OwnedPet[] = [];
  let petSum = 0;
  for (const p of s.pets) {
    if (!p.equipped) continue;
    const def = PETS_BY_ID[p.petId];
    if (!def) continue;
    petSum += def.power * (p.shiny ? 2 : 1);
    equipped.push(p);
  }
  const petMult = 1 + petSum;

  const now = Date.now();
  let boostMult = 1;
  const activeBoosts: ActiveBoost[] = [];
  for (const b of s.boosts) {
    if (b.expiresAt > now) { boostMult *= b.mult; activeBoosts.push(b); }
  }

  const hasDoubleCoins = s.passes.includes('double_coins');
  const hasVip = s.passes.includes('vip');
  const hasDoubleClick = s.passes.includes('double_click');
  const hasTripleClick = s.passes.includes('triple_click');
  const autoTapper = s.passes.includes('auto_tapper');
  const megaTapper = s.passes.includes('mega_tapper');
  const tapperRate = megaTapper ? 16 : autoTapper ? 8 : 0;
  const passGlobalMult = (hasDoubleCoins ? 2 : 1) * (hasVip ? 1.25 : 1);

  const cosmicClickMult = 1 + 0.25 * (s.cosmic.more_click ?? 0);
  const cosmicCpsMult = 1 + 0.25 * (s.cosmic.more_income ?? 0);
  const shinyChance = 0.02 + 0.02 * (s.cosmic.more_luck ?? 0)
    + (s.passes.includes('lucky2') ? 0.10 : s.passes.includes('lucky') ? 0.05 : 0);

  const globalMult = worldMult * rebirthMult * ascensionMult * petMult * boostMult * passGlobalMult;
  const tapMult = (hasDoubleClick ? 2 : 1) * (hasTripleClick ? 3 : 1);
  const clickPower = clickBase * tapMult * globalMult * cosmicClickMult;
  const cps = cpsBase * globalMult * cosmicCpsMult + (tapperRate > 0 ? clickPower * tapperRate : 0);

  return {
    clickPower, cps, clickBase, cpsBase, worldMult, rebirthMult, ascensionMult, petMult, boostMult,
    passGlobalMult, cosmicClickMult, cosmicCpsMult, globalMult, autoTapper, shinyChance, equipped, activeBoosts,
  };
}

let uidCounter = 0;
function makeUid(): string {
  uidCounter += 1;
  return `${Date.now().toString(36)}-${uidCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useGame(opts: {
  profileId: string;
  initialSave: GameState;
  onSave: (state: GameState) => void;
  /** Blocking save used for the final flush (tab hidden / page unloading). */
  onSaveSync?: (state: GameState) => void;
}) {
  const { initialGame, onSave, onSaveSync } = {
    initialGame: opts.initialSave, onSave: opts.onSave, onSaveSync: opts.onSaveSync,
  };
  const [state, setState] = useState<GameState>(initialGame);
  const [hatchQueue, setHatchQueue] = useState<OwnedPet[]>([]);
  const [toasts, setToasts] = useState<{ id: number; text: string; emoji: string }[]>([]);

  const stateRef = useRef(state);
  stateRef.current = state;
  // Keep the latest save callback so effects with empty deps always save to
  // the correct profile without restarting their intervals on every render.
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;
  const onSaveSyncRef = useRef(onSaveSync);
  onSaveSyncRef.current = onSaveSync;
  // Currency refs are updated at render time AND synchronously when a purchase
  // is committed, so two rapid clicks in the same event loop cannot both pass
  // the affordability check against stale state.
  const coinsRef = useRef(state.coins);
  const gemsRef = useRef(state.gems);
  coinsRef.current = state.coins;
  gemsRef.current = state.gems;

  // Cached derived values so hot loops (tick + autoclickers) never recompute.
  const cpsRef = useRef(0);
  const clickPowerRef = useRef(0);

  const derived = useMemo(() => {
    const d = compute(state);
    cpsRef.current = d.cps;
    clickPowerRef.current = d.clickPower;
    return d;
    // Recompute only when structural values that feed compute() actually change
    // (upgrades, pets, boosts, passes, cosmic, world, rebirth/ascension count).
    // The per-tick coin updates keep the same object identity on these fields.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.upgrades, state.currentWorld, state.rebirths, state.ascensions, state.pets, state.boosts, state.passes, state.cosmic]);

  const toastTimersRef = useRef<number[]>([]);
  useEffect(() => () => toastTimersRef.current.forEach((t) => window.clearTimeout(t)), []);
  const pushToast = useCallback((text: string, emoji = '✨') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-4), { id, text, emoji }]);
    const timer = window.setTimeout(() => {
      toastTimersRef.current = toastTimersRef.current.filter((t) => t !== timer);
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 3200);
    toastTimersRef.current.push(timer);
  }, []);

  // Offline progress on first mount. Guarded by a ref so React StrictMode's
  // dev double-mount can never grant the offline bonus twice.
  const offlineAppliedRef = useRef(false);
  useEffect(() => {
    if (offlineAppliedRef.current) return;
    offlineAppliedRef.current = true;
    setState((prev) => {
      const d = compute(prev);
      const elapsedSec = Math.min((Date.now() - prev.lastTick) / 1000, 60 * 60 * 8);
      if (elapsedSec > 8 && d.cps > 0) {
        const gain = d.cps * elapsedSec * 0.5;
        const g = BigNum.from(gain);
        return { ...prev, coins: prev.coins.add(g), totalEarned: prev.totalEarned.add(g), offlineGain: g, lastTick: Date.now() };
      }
      return { ...prev, offlineGain: BigNum.ZERO, lastTick: Date.now() };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Main idle loop.
  // Optimization: cps/clickPower are cached in refs (recomputed only when the
  // multiplier graph changes) so the tick never calls full `compute()`. Idle
  // income and all auto-bot clicks are batched into ONE setState per tick, and
  // the tick is skipped entirely when nothing is earned and no boost expired.
  useEffect(() => {
    let lastMs = Date.now();
    let hiddenFlush = 0;
    const onVisible = () => { hiddenFlush = 0; };
    document.addEventListener("visibilitychange", onVisible);
    const id = window.setInterval(() => {
      const now = Date.now();
      const s = stateRef.current;
      const expired = s.boosts.some((b) => b.expiresAt <= now);
      const cps = cpsRef.current;
      const cp = clickPowerRef.current;

      // Delta-time tick: elapsed is the real wall-clock gap, so throttling the
      // render rate while the window is hidden never loses progress.
      const elapsed = (now - lastMs) / 1000;

      // When the window is not visible, coalesce state updates to ~1 per 5s.
      // `lastMs` is only advanced on ticks that actually settle the gain, so
      // the skipped ticks are accumulated and paid out in full by the flush.
      const hidden = typeof document !== "undefined" && document.hidden;
      if (hidden && ++hiddenFlush % 20 !== 0) return;
      hiddenFlush = 0;
      lastMs = now;

      const idleGain = cps * elapsed;
      let autoGain = 0;
      let autoClicks = 0;
      if (cp > 0) {
        for (const def of AUTO_BOTS) {
          const rt = s.autoBots[def.id];
          if (!rt?.enabled) continue;
          const clicks = rt.speed * elapsed;
          autoClicks += clicks;
          autoGain += expectedAutoGain(cp, clicks);
        }
      }

      if (autoGain <= 0 && idleGain <= 0 && !expired) return;

      setState((prev) => {
        const expiring = prev.boosts.some((b) => b.expiresAt <= now);
        const gain = BigNum.from(idleGain + autoGain);
        return {
          ...prev,
          coins: prev.coins.add(gain),
          totalEarned: prev.totalEarned.add(gain),
          clicks: prev.clicks + Math.round(autoClicks),
          boosts: expiring ? prev.boosts.filter((b) => b.expiresAt > now) : prev.boosts,
          lastTick: now,
        };
      });
    }, TICK_MS);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, []);

  // Autosave — routes through the storage layer (per-profile) and accumulates
  // playtime based on real elapsed wall-clock time. Playtime is tracked in a
  // ref so it survives renders and is never clobbered by a stale state object.
  const lastSaveAtRef = useRef(Date.now());
  const playtimeRef = useRef(initialGame.playtimeSec);
  const saveNowRef = useRef<(sync?: boolean) => void>(() => {});
  useEffect(() => {
    lastSaveAtRef.current = Date.now();
    const save = (sync = false) => {
      const now = Date.now();
      const elapsed = Math.max(0, (now - lastSaveAtRef.current) / 1000);
      lastSaveAtRef.current = now;
      playtimeRef.current += elapsed;
      const playtimeSec = Math.floor(playtimeRef.current);
      const s = stateRef.current;
      const payload = { ...s, playtimeSec, lastTick: now };
      // Final flushes (hidden tab, page unload, unmount) take the blocking
      // write path when available so the snapshot can't be dropped mid-exit.
      if (sync && onSaveSyncRef.current) onSaveSyncRef.current(payload);
      else onSaveRef.current(payload);
      // Keep the in-memory state in sync so the stats screen shows live playtime.
      if (!document.hidden && s.playtimeSec !== playtimeSec) {
        setState((prev) => (prev.playtimeSec === playtimeSec ? prev : { ...prev, playtimeSec }));
      }
    };
    saveNowRef.current = (sync = false) => save(sync);
    const id = setInterval(() => save(false), 4000);
    // `visibilitychange` lives on document (not window), and `pagehide`
    // covers bfcache / app-switcher closes that never fire `beforeunload`.
    const onVisibility = () => { if (document.hidden) save(true); };
    const onUnload = () => save(true);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onUnload);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onUnload);
      window.removeEventListener('beforeunload', onUnload);
      save(true);
    };
  }, []);

  // A failed write (quota, disk full, IPC error) must never be silent.
  useEffect(() => {
    const onErr = () => pushToast('Save failed — storage may be full', '⚠️');
    window.addEventListener(SAVE_ERROR_EVENT, onErr);
    return () => window.removeEventListener(SAVE_ERROR_EVENT, onErr);
  }, [pushToast]);

  const saveNow = useCallback(() => saveNowRef.current(false), []);
  const saveNowSync = useCallback(() => saveNowRef.current(true), []);

  /* ---------------- Actions ---------------- */

  const click = useCallback((amount: number) => {
    setState((prev) => {
      const g = BigNum.from(amount);
      return { ...prev, coins: prev.coins.add(g), totalEarned: prev.totalEarned.add(g), clicks: prev.clicks + 1, lastTick: Date.now() };
    });
  }, []);

  const unlockAuto = useCallback((botId: string) => {
    const def = AUTO_BOTS.find((b) => b.id === botId);
    if (!def) return;
    const prev = stateRef.current;
    const rt = prev.autoBots[botId];
    if (rt?.unlocked) return;
    if (def.unlockCurrency === 'gems' && prev.gems < def.unlockCost) return;
    if (def.unlockCurrency === 'coins' && prev.coins.lt(def.unlockCost)) return;
    pushToast(`${def.name} unlocked!`, def.emoji);
    setState((cur) => {
      const curRt = cur.autoBots[botId];
      if (curRt?.unlocked) return cur;
      return {
        ...cur,
        gems: def.unlockCurrency === 'gems' ? cur.gems - def.unlockCost : cur.gems,
        coins: def.unlockCurrency === 'coins' ? cur.coins.sub(def.unlockCost) : cur.coins,
        autoBots: { ...cur.autoBots, [botId]: { unlocked: true, enabled: true, speed: curRt?.speed ?? def.baseSpeed } },
      };
    });
  }, [pushToast]);

  const toggleAuto = useCallback((botId: string) => {
    setState((prev) => {
      const rt = prev.autoBots[botId];
      if (!rt?.unlocked) return prev;
      return { ...prev, autoBots: { ...prev.autoBots, [botId]: { ...rt, enabled: !rt.enabled } } };
    });
  }, []);

  const upgradeAutoSpeed = useCallback((botId: string) => {
    setState((prev) => {
      const def = AUTO_BOTS.find((b) => b.id === botId);
      if (!def) return prev;
      const rt = prev.autoBots[botId];
      if (!rt || rt.speed >= def.speedCap) return prev;
      const cost = autoSpeedCost(def, rt.speed);
      if (prev.coins.lt(cost)) return prev;
      return { ...prev, coins: prev.coins.sub(cost), autoBots: { ...prev.autoBots, [botId]: { ...rt, speed: rt.speed + 1 } } };
    });
  }, []);

  const buyUpgrade = useCallback((id: string, count: number | 'max') => {
    setState((prev) => {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return prev;
      const level = prev.upgrades[id] ?? 0;
      const n = count === 'max' ? maxAffordable(def, level, prev.coins) : count;
      if (n <= 0) return prev;
      const cost = upgradeCost(def, level, n);
      if (prev.coins.lt(cost)) return prev;
      return { ...prev, coins: prev.coins.sub(cost), upgrades: { ...prev.upgrades, [id]: level + n } };
    });
  }, []);

  const equipPet = useCallback((uid: string) => {
    const prev = stateRef.current;
    const target = prev.pets.find((p) => p.uid === uid);
    if (!target) return;
    if (!target.equipped && prev.pets.filter((p) => p.equipped).length >= prev.maxEquipped) {
      pushToast('No free equip slots! Buy more in the Gem Shop.', '🐾');
      return;
    }
    setState((cur) => ({
      ...cur,
      pets: cur.pets.map((p) => (p.uid === uid ? { ...p, equipped: !p.equipped } : p)),
    }));
  }, [pushToast]);

  const sellPet = useCallback((uid: string) => {
    setState((prev) => {
      const pet = prev.pets.find((p) => p.uid === uid);
      if (!pet) return prev;
      const def = PETS_BY_ID[pet.petId];
      if (!def) return prev;
      const refund = Math.max(1, Math.round(def.power * 8)) * (pet.shiny ? 3 : 1);
      return { ...prev, gems: prev.gems + refund, pets: prev.pets.filter((p) => p.uid !== uid) };
    });
  }, []);

  const buyEgg = useCallback((eggId: string, qty: number) => {
    const egg = EGGS.find((e) => e.id === eggId);
    if (!egg) return;
    const coinsCost = BigNum.from(egg.cost).mul(qty);
    const gemsCost = egg.cost * qty;
    const cur = stateRef.current;
    // Use the synchronously-updated currency refs so a second click in the
    // same event loop can't double-spend before React re-renders.
    if (egg.currency === 'coins' && coinsRef.current.lt(coinsCost)) return;
    if (egg.currency === 'gems' && gemsRef.current < gemsCost) return;
    if (egg.currency === 'coins') coinsRef.current = coinsRef.current.sub(coinsCost);
    else gemsRef.current -= gemsCost;

    // Roll outside the state updater (updaters must stay pure — no side
    // effects or randomness) so React StrictMode can't double-hatch.
    const luck = 0.02 * (cur.cosmic.more_luck ?? 0)
      + (cur.passes.includes('lucky2') ? 0.10 : cur.passes.includes('lucky') ? 0.05 : 0);
    const ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary', 'mythical', 'secret'];
    const newPets: OwnedPet[] = [];
    let bestRank = -1;
    let shinyCount = 0;
    for (let i = 0; i < qty; i++) {
      const roll = rollPet(egg, luck);
      if (roll.shiny) shinyCount += 1;
      bestRank = Math.max(bestRank, ORDER.indexOf(roll.rarity));
      newPets.push({ uid: makeUid(), petId: roll.petId, equipped: false, shiny: roll.shiny });
    }

    setState((prev) => {
      // Affordability was verified (and the ref debited) synchronously above.
      const prevBestRank = prev.stats.bestRarity ? ORDER.indexOf(prev.stats.bestRarity) : -1;
      const bestRarity = bestRank > prevBestRank ? ORDER[bestRank] : prev.stats.bestRarity;

      return {
        ...prev,
        coins: egg.currency === 'coins' ? prev.coins.sub(coinsCost) : prev.coins,
        gems: egg.currency === 'gems' ? prev.gems - gemsCost : prev.gems,
        pets: [...prev.pets, ...newPets],
        stats: { ...prev.stats, hatches: prev.stats.hatches + qty, shinyHatches: prev.stats.shinyHatches + shinyCount, bestRarity },
      };
    });

    setHatchQueue((q) => [...q, ...newPets]);
  }, []);

  const travelWorld = useCallback((id: string) => {
    const world = WORLDS_BY_ID[id];
    if (!world) return;
    const prev = stateRef.current;
    if (!prev.unlockedWorlds.includes(id)) {
      if (prev.coins.lt(world.cost)) return;
      pushToast(`Unlocked ${world.name}!`, world.icon);
      setState((cur) =>
        cur.unlockedWorlds.includes(id)
          ? { ...cur, currentWorld: id }
          : { ...cur, coins: cur.coins.sub(world.cost), unlockedWorlds: [...cur.unlockedWorlds, id], currentWorld: id },
      );
      return;
    }
    setState((cur) => ({ ...cur, currentWorld: id }));
  }, [pushToast]);

  const rebirthMany = useCallback((count: number) => {
    const n = Math.max(1, Math.floor(count));
    const prev = stateRef.current;
    const total = rebirthBulkCost(prev.rebirths, n);
    if (prev.coins.lt(total)) return;
    const reward = rebirthBulkReward(prev.coins, prev.rebirths, n, prev.cosmic.more_gems ?? 0);
    pushToast(n > 1 ? `Rebirth ×${n}! +${reward} 💎` : `Rebirth! +${reward} 💎`, '♻️');
    // Active boosts are preserved across a rebirth (they are time-limited and
    // were paid for with gems; wiping them silently was a bug).
    setState((cur) => {
      // Re-check inside the updater so two clicks in one frame can't double-rebirth.
      if (cur.coins.lt(rebirthBulkCost(cur.rebirths, n))) return cur;
      const rewardNow = rebirthBulkReward(cur.coins, cur.rebirths, n, cur.cosmic.more_gems ?? 0);
      return {
        ...cur,
        coins: BigNum.ZERO,
        gems: cur.gems + rewardNow,
        rebirths: cur.rebirths + n,
        upgrades: {},
        stats: { ...cur.stats, rebirths: cur.stats.rebirths + n },
      };
    });
  }, [pushToast]);

  const rebirth = useCallback(() => rebirthMany(1), [rebirthMany]);

  const ascend = useCallback(() => {
    const prev = stateRef.current;
    const req = ascensionRequirement(prev.ascensions);
    if (prev.coins.lt(req)) return;
    const reward = stardustReward(prev.coins);
    pushToast(`Ascended! +${reward} 🌟`, '🌟');
    setState((cur) => {
      if (cur.coins.lt(ascensionRequirement(cur.ascensions))) return cur;
      const rewardNow = stardustReward(cur.coins);
      return {
        ...cur,
        coins: BigNum.ZERO,
        upgrades: {},
        rebirths: 0,
        boosts: [],
        ascensions: cur.ascensions + 1,
        stardust: cur.stardust + rewardNow,
        stats: { ...cur.stats, rebirths: 0, ascensions: cur.stats.ascensions + 1 },
      };
    });
  }, [pushToast]);

  const buyCosmic = useCallback((id: string) => {
    const def = COSMIC_UPGRADES.find((c) => c.id === id);
    if (!def) return;
    const prev = stateRef.current;
    const lvl = prev.cosmic[id] ?? 0;
    if (lvl >= def.maxLevel) return;
    const cost = cosmicCost(def, lvl);
    if (prev.stardust < cost) return;
    pushToast(`${def.name} → Lv ${lvl + 1}`, def.emoji);
    setState((cur) => {
      // Recompute level + cost from the freshest state so rapid clicks can never
      // pay twice for the same level.
      const curLvl = cur.cosmic[id] ?? 0;
      if (curLvl >= def.maxLevel) return cur;
      const curCost = cosmicCost(def, curLvl);
      if (cur.stardust < curCost) return cur;
      return { ...cur, stardust: cur.stardust - curCost, cosmic: { ...cur.cosmic, [id]: curLvl + 1 } };
    });
  }, [pushToast]);

  const buyBoost = useCallback((defId: string) => {
    const def = BOOSTS.find((b) => b.id === defId);
    if (!def) return;
    const prev = stateRef.current;
    if (prev.gems < def.cost) return;
    const now = Date.now();
    const existing = prev.boosts.find((b) => b.defId === defId);
    pushToast(existing ? `${def.name} stacked +${def.duration}s!` : `${def.name} activated!`, def.emoji);
    setState((cur) => {
      if (cur.gems < def.cost) return cur;
      const has = cur.boosts.find((b) => b.defId === defId);
      if (has) {
        return {
          ...cur,
          gems: cur.gems - def.cost,
          boosts: cur.boosts.map((b) =>
            b.defId === defId ? { ...b, expiresAt: Math.max(b.expiresAt, now) + def.duration * 1000 } : b,
          ),
        };
      }
      return { ...cur, gems: cur.gems - def.cost, boosts: [...cur.boosts, { defId: def.id, label: def.name, emoji: def.emoji, mult: def.mult, expiresAt: now + def.duration * 1000 }] };
    });
  }, [pushToast]);

  const buyPetSlot = useCallback(() => {
    const prev = stateRef.current;
    if (prev.maxEquipped >= 8) return;
    const cost = slotCost(prev.maxEquipped);
    if (prev.gems < cost) return;
    pushToast('+1 Pet Equip Slot!', '🐾');
    setState((cur) => {
      if (cur.maxEquipped >= 8) return cur;
      const curCost = slotCost(cur.maxEquipped);
      if (cur.gems < curCost) return cur;
      return { ...cur, gems: cur.gems - curCost, maxEquipped: cur.maxEquipped + 1 };
    });
  }, [pushToast]);

  const grant = useCallback((currency: Currency, amount: number) => {
    setState((prev) => (currency === 'gems' ? { ...prev, gems: prev.gems + amount } : { ...prev, coins: prev.coins.add(amount), totalEarned: prev.totalEarned.add(amount) }));
  }, []);

  const buyCoinPack = useCallback((coins: number, price: number) => {
    setState((prev) => (prev.gems >= price ? { ...prev, gems: prev.gems - price, coins: prev.coins.add(coins), totalEarned: prev.totalEarned.add(coins) } : prev));
  }, []);

  const grantPass = useCallback((id: string) => {
    const prev = stateRef.current;
    if (prev.passes.includes(id)) return;
    const bonus = id === 'extra_slots' ? 3 : id === 'extra_slots2' ? 5 : 0;
    pushToast('Game Pass activated!', '⭐');
    setState((cur) => {
      if (cur.passes.includes(id)) return cur;
      const patch = bonus > 0 ? { maxEquipped: cur.maxEquipped + bonus } : {};
      return { ...cur, passes: [...cur.passes, id], ...patch };
    });
  }, [pushToast]);

  const claimDaily = useCallback(() => {
    const prev = stateRef.current;
    const now = Date.now();
    if (now - prev.lastDaily < DAILY_COOLDOWN) return;
    const reward = DAILY_GEMS_BASE + prev.rebirths * 5 + (prev.passes.includes('vip') ? 25 : 0);
    pushToast(`Daily reward: +${reward} 💎`, '🎁');
    setState((cur) => ({ ...cur, gems: cur.gems + reward, lastDaily: now }));
  }, [pushToast]);

  const redeemCode = useCallback((code: string): 'ok' | 'used' | 'invalid' => {
    const found = CODES.find((c) => c.code.toLowerCase() === code.trim().toLowerCase());
    if (!found) return 'invalid';
    if (stateRef.current.codesClaimed.includes(found.code)) return 'used';
    const r = found.rewards;
    pushToast(`Redeemed: ${found.label}`, '🎫');
    setState((prev) => {
      // Guard inside the updater as well, so a double submit in the same frame
      // can never pay the same code twice.
      if (prev.codesClaimed.includes(found.code)) return prev;
      return {
        ...prev,
        gems: prev.gems + (r.gems ?? 0),
        coins: prev.coins.add(r.coins ?? 0),
        totalEarned: prev.totalEarned.add(r.coins ?? 0),
        stardust: prev.stardust + (r.stardust ?? 0),
        codesClaimed: [...prev.codesClaimed, found.code],
      };
    });
    return 'ok';
  }, [pushToast]);

  // Achievement checker — runs whenever a tracked stat changes.
  useEffect(() => {
    const s = stateRef.current;
    const newly = ACHIEVEMENTS.filter((a) => !s.achievements.includes(a.id) && a.check(s));
    if (newly.length === 0) return;
    newly.forEach((a) => pushToast(`Achievement: ${a.name} (+${a.reward}💎)`, a.emoji));
    // Dedupe inside the updater so a StrictMode double-run (dev) can never pay
    // the same achievement reward twice.
    setState((prev) => {
      const fresh = newly.filter((a) => !prev.achievements.includes(a.id));
      if (fresh.length === 0) return prev;
      const reward = fresh.reduce((t, a) => t + a.reward, 0);
      return { ...prev, gems: prev.gems + reward, achievements: [...prev.achievements, ...fresh.map((a) => a.id)] };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.clicks, state.totalEarned, state.pets.length, state.stats.hatches, state.stats.shinyHatches, state.unlockedWorlds.length, state.rebirths, state.ascensions]);

  const toggleMute = useCallback(() => setState((prev) => ({ ...prev, muted: !prev.muted })), []);

  const hardReset = useCallback(() => {
    const fresh = defaultState();
    setState(fresh);
    setHatchQueue([]);
    setToasts([]);
    playtimeRef.current = 0;
    lastSaveAtRef.current = Date.now();
    onSaveRef.current(fresh);
  }, []);

  const popHatch = useCallback(() => setHatchQueue((q) => q.slice(1)), []);
  const claimOffline = useCallback(() => setState((prev) => ({ ...prev, offlineGain: BigNum.ZERO })), []);

  const actions = useMemo(
    () => ({
      click, buyUpgrade, buyEgg, equipPet, sellPet, travelWorld, rebirth, rebirthMany, ascend, buyCosmic, buyBoost, buyPetSlot,
      grant, buyCoinPack, grantPass, claimDaily, redeemCode, toggleMute, hardReset, popHatch, claimOffline,
      unlockAuto, toggleAuto, upgradeAutoSpeed, saveNow, saveNowSync,
    }),
    [
      click, buyUpgrade, buyEgg, equipPet, sellPet, travelWorld, rebirth, rebirthMany, ascend, buyCosmic, buyBoost, buyPetSlot,
      grant, buyCoinPack, grantPass, claimDaily, redeemCode, toggleMute, hardReset, popHatch, claimOffline,
      unlockAuto, toggleAuto, upgradeAutoSpeed, saveNow, saveNowSync,
    ],
  );

  return { state, derived, hatchQueue, toasts, actions };
}

export type GameApi = ReturnType<typeof useGame>;
