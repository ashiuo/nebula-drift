export const TIERS = ['common', 'uncommon', 'rare', 'legendary', 'epic', 'godlike'];

// Chance per mining roll of landing on each tier above common. Common takes the remainder.
export const TIER_CHANCE = {
  uncommon:  0.12,
  rare:      0.02,
  legendary: 0.003,
  epic:      0.0005,
  godlike:   0.00005,
};

export const ORES = [
  { id: 'ferrite',    name: 'Ferrite Rock', tier: 'common',    value: 1 },
  { id: 'basalt',     name: 'Basalt Shard', tier: 'common',    value: 2 },
  { id: 'cuprite',    name: 'Cuprite',      tier: 'uncommon',  value: 5 },
  { id: 'tinstone',   name: 'Tinstone',     tier: 'uncommon',  value: 8 },
  { id: 'cobaltine',  name: 'Cobaltine',    tier: 'rare',      value: 25 },
  { id: 'argentite',  name: 'Argentite',    tier: 'rare',      value: 40 },
  { id: 'aurelium',   name: 'Aurelium',     tier: 'legendary', value: 150 },
  { id: 'starsilver', name: 'Starsilver',   tier: 'legendary', value: 220 },
  { id: 'voidsteel',  name: 'Voidsteel',    tier: 'epic',      value: 800 },
  { id: 'pyrolite',   name: 'Pyrolite',     tier: 'epic',      value: 1100 },
  { id: 'chronite',   name: 'Chronite',     tier: 'godlike',   value: 5000 },
  { id: 'eternium',   name: 'Eternium',     tier: 'godlike',   value: 7500 },
];
