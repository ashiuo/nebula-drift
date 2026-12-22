import { state, runtime } from './state.js';
import { ORES, TIER_CHANCE } from '../data/ores.js';
import { sectorIndex } from './economy.js';

// Rolls rarity from rarest down. Luck comes from sector depth, warp points and event buffs.
export function rollTier() {
  const buffLuck = runtime.buff && runtime.buff.luck != null ? runtime.buff.luck : 1;
  const luck = buffLuck * (1 + sectorIndex() * 0.4) * (1 + 0.1 * state.warp);
  for (const tier of ['godlike', 'epic', 'legendary', 'rare', 'uncommon']) {
    if (Math.random() < TIER_CHANCE[tier] * luck) return tier;
  }
  return 'common';
}

// Picks a random ore of the tier and adds it to cargo.
export function pickOre(tier) {
  const list = ORES.filter(o => o.tier === tier);
  const ore = list[Math.floor(Math.random() * list.length)];
  state.inventory[ore.id] = (state.inventory[ore.id] || 0) + 1;
  return ore;
}

export function mineOnce() {
  return pickOre(rollTier());
}
