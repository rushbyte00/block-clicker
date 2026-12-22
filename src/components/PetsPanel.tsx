import { memo, useCallback, useMemo } from 'react';
import type { CSSProperties } from 'react';
import type { GameApi } from '../game/useGame';
import { EGGS, EGG_TIERS, EGG_TIERS_BY_ID, PETS_BY_ID, RARITY } from '../game/data';
import { slotCost } from '../game/calc';
import { fmt } from '../game/format';
import { chime, purchase } from '../game/sound';
import { Coin, Gem, Panel, PanelHeading, RarityChip, SectionTitle } from './ui';
import type { EggDef, OwnedPet, PetDef } from '../game/types';
import { cn } from '../utils/cn';

export function PetsPanel({ api }: { api: GameApi }) {
  const { state, derived } = api;
  const muted = state.muted;
  const equippedPets = state.pets.filter((p) => p.equipped);

  const sorted = useMemo(
    () =>
      [...state.pets]
        .map((p) => ({ owned: p, def: PETS_BY_ID[p.petId] }))
        .filter((x) => x.def)
        .sort((a, b) => b.def.power * (b.owned.shiny ? 2 : 1) - a.def.power * (a.owned.shiny ? 2 : 1)),
    [state.pets],
  );

  const slotPrice = slotCost(state.maxEquipped);
  const slotsMaxed = state.maxEquipped >= 8;

  // Stable callback so the memoized egg cards only re-render when their own
  // affordability booleans flip (not on every idle tick).
  const buyEgg = useCallback((eggId: string, qty: number) => {
    chime(muted);
    api.actions.buyEgg(eggId, qty);
  }, [api.actions.buyEgg, muted]);

  const canAfford = useCallback(
    (egg: EggDef, qty: number) => {
      const total = egg.cost * qty;
      return egg.currency === 'coins' ? state.coins.gte(total) : state.gems >= total;
    },
    [state.coins, state.gems],
  );

  return (
    <div className="flex h-full flex-col">
      <PanelHeading icon="pets" category="COLLECTION" right={<span className="panel-badge">×{fmt(derived.petMult)} bonus</span>}>Pets</PanelHeading>

      <div className="stagger game-scroll flex-1 space-y-3 overflow-y-auto p-3">
        {/* Equip slots */}
        <Panel className="p-3">
          <SectionTitle icon="🎖️" right={<span className="m-chip">{equippedPets.length}/{state.maxEquipped} equipped</span>}>Equip Slots</SectionTitle>
          <div className="pet-slots">
            {Array.from({ length: state.maxEquipped }).map((_, i) => {
              const ep = equippedPets[i];
              const emoji = ep ? PETS_BY_ID[ep.petId]?.emoji : null;
              return (
                <div key={i} className={cn('pet-slot', emoji && 'is-filled')} title={emoji ? 'Equipped pet' : 'Empty slot'}>
                  {emoji ?? <span aria-hidden="true">+</span>}
                </div>
              );
            })}
            <button
              type="button"
              disabled={slotsMaxed || state.gems < slotPrice}
              onClick={() => { purchase(muted); api.actions.buyPetSlot(); }}
              className="pet-slot-buy"
            >
              <span>{slotsMaxed ? 'MAX' : '+ Slot'}</span>
              {!slotsMaxed && (
                <span className="pet-slot-price"><Gem className="h-3.5 w-3.5" /> {fmt(slotPrice)}</span>
              )}
            </button>
          </div>
        </Panel>

        {/* Egg shop — organised by tier like a pet shop */}
        <Panel className="p-3">
          <SectionTitle icon="🥚" right={<span className="m-chip m-chip-violet">{EGGS.length} egg types</span>}>
            Egg Shop
          </SectionTitle>
          <div className="space-y-4">
            {EGG_TIERS.map((tier) => {
              const tierEggs = EGGS.filter((e) => e.tier === tier.id);
              if (tierEggs.length === 0) return null;
              const tierDef = EGG_TIERS_BY_ID[tier.id];
              return (
                <div key={tier.id}>
                  <div className="egg-tier">
                    <span className={cn('egg-tier-icon bg-gradient-to-br', tierDef.gradient)}>{tier.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <strong className="truncate">{tier.name}</strong>
                      <span className="tier-desc truncate">{tier.desc}</span>
                    </div>
                  </div>
                  <div className="egg-grid">
                    {tierEggs.map((egg) => (
                      <EggCard key={egg.id} egg={egg} onBuy={buyEgg} canBuy1={canAfford(egg, 1)} canBuy3={canAfford(egg, 3)} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        {/* Inventory */}
        <Panel className="p-3">
          <SectionTitle icon="📦" right={<span className="m-chip">{sorted.length} owned</span>}>
            Inventory
          </SectionTitle>
          {sorted.length === 0 ? (
            <div className="pet-empty">
              No pets yet — hatch an egg above! 🥚
            </div>
          ) : (
            <div className="pet-grid">
              {sorted.map(({ owned, def }) => (
                <div key={owned.uid} className="cv-auto">
                  <PetCard
                    owned={owned}
                    def={def}
                    muted={muted}
                    onEquip={api.actions.equipPet}
                    onSell={api.actions.sellPet}
                  />
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

const EggCard = memo(function EggCard({
  egg, onBuy, canBuy1, canBuy3,
}: {
  egg: EggDef;
  onBuy: (id: string, qty: number) => void;
  canBuy1: boolean;
  canBuy3: boolean;
}) {
  const isGem = egg.currency === 'gems';
  return (
    <div className="egg-card">
      <div className={cn('egg-head', isGem && 'is-gem')}>
        <div className="egg-emoji" aria-hidden="true">{egg.icon}</div>
        <div className="min-w-0 flex-1">
          <div className="egg-name">{egg.name}</div>
          <span className="egg-cur">
            {isGem ? <Gem className="h-2.5 w-2.5" /> : <Coin className="h-2.5 w-2.5" />}
            {isGem ? 'Gem Egg' : 'Coin Egg'}
          </span>
        </div>
      </div>

      <div className="egg-body">
        <p className="egg-desc">{egg.desc}</p>
        <div className="egg-buys">
          {[1, 3].map((qty) => {
            const total = egg.cost * qty;
            const afford = qty === 1 ? canBuy1 : canBuy3;
            return (
              <button
                key={qty}
                type="button"
                disabled={!afford}
                onClick={() => onBuy(egg.id, qty)}
                className={cn('egg-buy', isGem && 'is-gem')}
              >
                {isGem ? <Gem className="h-3 w-3 shrink-0" /> : <Coin className="h-3 w-3 shrink-0" />}
                <span className="truncate">{fmt(total)}</span>
                <span className="qty shrink-0">x{qty}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

const PetCard = memo(function PetCard({
  owned, def, muted, onEquip, onSell,
}: {
  owned: OwnedPet;
  def: PetDef;
  muted: boolean;
  onEquip: (uid: string) => void;
  onSell: (uid: string) => void;
}) {
  const r = RARITY[def.rarity];
  const power = def.power * (owned.shiny ? 2 : 1);
  const refund = Math.max(1, Math.round(def.power * 8)) * (owned.shiny ? 3 : 1);
  const glowStyle = { '--glow': r.glow } as CSSProperties;

  return (
    <div className={cn('pet-card', owned.equipped && 'is-equipped')} style={glowStyle}>
      {owned.equipped && <span className="pet-equipped-badge">EQUIPPED</span>}
      {owned.shiny && <span className="pet-shiny" aria-label="Shiny">✨</span>}
      <div className="pet-orb" aria-hidden="true">{def.emoji}</div>
      <div className="pet-name">{def.name}</div>
      <RarityChip rarity={def.rarity} shiny={owned.shiny} />
      <div className="pet-power">x{fmt(power)}</div>
      <div className="pet-actions">
        <button
          type="button"
          onClick={() => onEquip(owned.uid)}
          aria-pressed={owned.equipped}
          className={cn('pet-equip-btn', owned.equipped && 'is-on')}
        >
          {owned.equipped ? 'Equipped' : 'Equip'}
        </button>
        <button
          type="button"
          onClick={() => { purchase(muted); onSell(owned.uid); }}
          title={`Sell for ${refund} gems`}
          aria-label={`Sell ${def.name} for ${refund} gems`}
          className="pet-sell-btn"
        >
          <Gem className="h-3 w-3" />
          {fmt(refund)}
        </button>
      </div>
    </div>
  );
});
