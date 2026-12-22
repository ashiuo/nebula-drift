export const SAVE_KEY = 'nebula-drift-save';
export const MAX_OFFLINE = 8 * 3600 * 1000;

// Kept across warps
const PERSISTENT = () => ({
  warp: 0,
  planets: [],
  ach: [],
  eventsSeen: 0,
  inventory: {},
});

// Reset on every warp
export const freshRun = () => ({
  ore: 0,
  total: 0,
  drill: 0,
  auto: 0,
  autoOn: true,
  forge: 0,
  owned: {},
});

export const state = { ...PERSISTENT(), ...freshRun(), last: Date.now() };

// Runtime-only values, never saved
export const runtime = {
  buff: null,        // { name, desc, prod, click, luck, left }
  eventBusy: false,
  autoAccum: 0,
};

export function resetRun(warpPoints) {
  Object.assign(state, freshRun(), { warp: warpPoints });
}

export function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
}

// Returns the timestamp of the last save, or null if there is none
export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    Object.assign(state, PERSISTENT(), freshRun(), saved);
    state.ach = Array.isArray(state.ach) ? state.ach : [];
    state.planets = Array.isArray(state.planets) ? state.planets : [];
    state.inventory = state.inventory || {};
    return saved.last || null;
  } catch (e) {
    return null;
  }
}
