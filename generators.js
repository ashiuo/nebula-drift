export const GENERATORS = [
  { id: 'drone',     name: 'Mining drone',     base: 15,     cps: 0.1,  unlock: 0,    desc: '+0.1 ore/s' },
  { id: 'refinery',  name: 'Refinery',         base: 100,    cps: 1,    unlock: 0,    desc: '+1 ore/s' },
  { id: 'ship',      name: 'Mining ship',      base: 1100,   cps: 8,    unlock: 1000, desc: '+8 ore/s' },
  { id: 'base',      name: 'Starbase',         base: 12000,  cps: 47,   unlock: 5000, desc: '+47 ore/s' },
  { id: 'lab',       name: 'Gravity lab',      base: 130000, cps: 260,  unlock: 5e4,  desc: '+260 ore/s' },
  { id: 'harvester', name: 'Nebula harvester', base: 1.2e6,  cps: 1500, unlock: 2e5,  desc: '+1.5k ore/s' },
  { id: 'dyson',     name: 'Dyson swarm',      base: 1.5e8,  cps: 2e4,  unlock: 2e7,  desc: '+20k ore/s' },
  { id: 'forge',     name: 'Quantum forge',    base: 2e10,   cps: 3e5,  unlock: 2e9,  desc: '+300k ore/s' },
];
