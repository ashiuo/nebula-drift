import { state } from './state.js';

export const forgeMult = () => 1 + Math.sqrt(state.forge) / 1000;

// Converts the whole ore stockpile into forge stock. Returns the amount converted.
export function convertAll() {
  if (state.ore <= 0) return 0;
  const amount = state.ore;
  state.forge += amount;
  state.ore = 0;
  return amount;
}
