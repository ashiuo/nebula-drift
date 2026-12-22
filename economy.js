import { state, runtime } from './state.js';
import { GENERATORS } from '../data/generators.js';
import { planetMult } from './planets.js';
import { forgeMult } from './forge.js';

export const WARP_THRESHOLD = 1e6;
export const SECTORS = [
  [0, 'Asteroid Belt'], [1e4, 'Inner Sector'], [1e6, 'Nebula Reach'],
  [1e8, 'Deep Void'], [1e10, 'Galactic Core'],
];

export const fmt = n => n < 1000
  ? Math.floor(n).toLocaleString()
  : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(n);

export const sectorIndex = () => {
  let idx = 0;
  SECTORS.forEach(([min], i) => { if (state.total >= min) idx = i; });
  return idx;
};
export const sectorName = () => SECTORS[sectorIndex()][1];

const achMult = () => 1 + 0.01 * state.ach.length;
const warpMult = () => 1 + 0.1 * state.warp;
const buffVal = k => (runtime.buff && runtime.buff[k] != null ? runtime.buff[k] : 1);

export const prodMult = () =>
  warpMult() * achMult() * buffVal('prod') * planetMult() * forgeMult();
export const clickMult = () => warpMult() * achMult() * buffVal('click');

export const genCount = g => state.owned[g.id] || 0;
export const genCost = g => Math.floor(g.base * Math.pow(1.15, genCount(g)));
export const drillCost = () => Math.floor(50 * Math.pow(1.6, state.drill));
export const autoCost = () => Math.floor(250 * Math.pow(1.5, state.auto));
export const clickPower = () => (1 + state.drill) * clickMult();
export const autoRate = () => (state.autoOn ? state.auto * clickPower() : 0);
export const rate = () =>
  GENERATORS.reduce((sum, g) => sum + genCount(g) * g.cps, 0) * prodMult();
export const warpGain = () => Math.floor(Math.sqrt(state.total / WARP_THRESHOLD));

export function gain(amount) {
  state.ore += amount;
  state.total += amount;
}

export function buyGen(id) {
  const g = GENERATORS.find(x => x.id === id);
  const c = genCost(g);
  if (state.ore < c) return false;
  state.ore -= c;
  state.owned[g.id] = genCount(g) + 1;
  return true;
}
export function buyDrill() {
  const c = drillCost();
  if (state.ore < c) return false;
  state.ore -= c;
  state.drill++;
  return true;
}
export function buyAuto() {
  const c = autoCost();
  if (state.ore < c) return false;
  state.ore -= c;
  state.auto++;
  return true;
}
export function toggleAuto() {
  state.autoOn = !state.autoOn;
}
