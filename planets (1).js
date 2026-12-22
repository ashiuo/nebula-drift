import { state } from './state.js';
import { PLANETS } from '../data/planets.js';

export const planetMult = () =>
  1 + PLANETS.filter(p => state.planets.includes(p.id)).reduce((a, p) => a + p.bonus, 0);

export const visiblePlanets = () =>
  PLANETS.filter(p => state.total >= p.need || state.planets.includes(p.id));

export function buyPlanet(id) {
  const p = PLANETS.find(x => x.id === id);
  if (!p || state.planets.includes(id) || state.ore < p.cost) return null;
  state.ore -= p.cost;
  state.planets.push(id);
  return p;
}
