import { state } from './state.js';
import { GENERATORS } from '../data/generators.js';

export const ACH = [
  { id: 'first',   name: 'First ore',         desc: 'Mine your first asteroid',  check: () => state.total >= 1 },
  { id: 'k1',      name: 'Hundred club',      desc: 'Reach 1,000 total ore',     check: () => state.total >= 1e3 },
  { id: 'k2',      name: 'Millionaire miner', desc: 'Reach 1M total ore',        check: () => state.total >= 1e6 },
  { id: 'k3',      name: 'Galactic wealth',   desc: 'Reach 1B total ore',        check: () => state.total >= 1e9 },
  { id: 'drone10', name: 'Drone swarm',       desc: 'Own 10 mining drones',      check: () => (state.owned[GENERATORS[0].id] || 0) >= 10 },
  { id: 'fleet',   name: 'Fleet admiral',     desc: 'Own 25 mining ships',       check: () => (state.owned[GENERATORS[2].id] || 0) >= 25 },
  { id: 'drill10', name: 'Drill sergeant',    desc: 'Buy 10 plasma drills',      check: () => state.drill >= 10 },
  { id: 'event',   name: 'Lucky break',       desc: 'Trigger your first event',  check: () => state.eventsSeen >= 1 },
  { id: 'rare',    name: 'Treasure hunter',   desc: 'Find a rare ore',           check: () => ['cobaltine', 'argentite'].some(id => state.inventory[id]) },
  { id: 'tier3',   name: 'Into the nebula',   desc: 'Reach Nebula Reach',        check: () => state.total >= 1e6 },
  { id: 'tier5',   name: 'Core diver',        desc: 'Reach Galactic Core',       check: () => state.total >= 1e10 },
  { id: 'warp1',   name: 'First jump',        desc: 'Warp once',                 check: () => state.warp >= 1 },
  { id: 'warp5',   name: 'Veteran warper',    desc: 'Reach 5 warp points',       check: () => state.warp >= 5 },
];

// Returns the names of achievements unlocked by this check.
export function checkAch() {
  const unlocked = [];
  for (const a of ACH) {
    if (!state.ach.includes(a.id) && a.check()) {
      state.ach.push(a.id);
      unlocked.push(a.name);
    }
  }
  return unlocked;
}
