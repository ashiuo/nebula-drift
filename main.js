import { state, runtime, save, load, resetRun, MAX_OFFLINE } from './state.js';
import {
  gain, rate, autoRate, clickPower, buyGen, buyDrill, buyAuto, toggleAuto,
  warpGain, fmt,
} from './economy.js';
import { mineOnce } from './mining.js';
import { updateEvents } from './events.js';
import { popup, toast, initPopups } from './popups.js';
import { checkAch } from './achievements.js';
import { buyPlanet } from './planets.js';
import { convertAll } from './forge.js';
import {
  $, flash, floatText, render, resetShownOre, openMenu, closeMenu, isMenuOpen,
} from './ui.js';

const TIER_LABEL = {
  uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary',
  epic: 'Epic', godlike: 'Godlike',
};

// Mining button: one ore roll per click
$('mine').addEventListener('click', e => {
  const amt = clickPower();
  gain(amt);
  const ore = mineOnce();

  const btn = $('mine');
  btn.classList.remove('pop');
  void btn.offsetWidth;
  btn.classList.add('pop');

  const r = btn.getBoundingClientRect();
  const x = e.clientX || r.left + r.width / 2;
  const y = e.clientY || r.top + r.height / 2;
  floatText(x, y, `+${fmt(amt)}`);

  if (ore.tier !== 'common') {
    floatText(x, y - 28, `${TIER_LABEL[ore.tier]}: ${ore.name}`, true);
    toast(`${TIER_LABEL[ore.tier]} find: ${ore.name}`);
  }
});

// Upgrades: one delegated listener covers all buy buttons
$('upgrades').addEventListener('click', e => {
  const b = e.target.closest('button[data-buy]');
  if (!b || b.disabled) return;
  const k = b.dataset.buy;
  let ok = false;
  if (k === 'autoToggle') { toggleAuto(); ok = false; }
  else if (k === 'auto') ok = buyAuto();
  else if (k === 'drill') ok = buyDrill();
  else ok = buyGen(k);
  if (ok) flash(b);
  render();
});

$('planets').addEventListener('click', e => {
  const b = e.target.closest('button[data-planet]');
  if (!b || b.disabled) return;
  const p = buyPlanet(b.dataset.planet);
  if (p) {
    toast(`Colonized ${p.name}: ${p.desc}`);
    flash(b);
    render();
  }
});

$('forgeBtn').addEventListener('click', () => {
  const amount = convertAll();
  if (!amount) return;
  toast(`Forged ${fmt(amount)} ore into production`);
  flash($('forgeBtn'));
  render();
});

$('menuBtn').addEventListener('click', openMenu);
$('closeBtn').addEventListener('click', closeMenu);
$('menu').addEventListener('click', e => { if (e.target.id === 'menu') closeMenu(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && isMenuOpen()) closeMenu();
});

$('warp').addEventListener('click', async () => {
  const g = warpGain();
  if (g < 1) return;
  const ok = await popup({
    title: 'Warp',
    body: `Warp for +${g} warp point(s)?<br><br>Ore, buildings, drills and forge stock reset. Achievements, planets, cargo and warp points are kept. Each warp point gives +10% production.`,
    buttons: [
      { label: 'Cancel', value: false },
      { label: 'Warp', value: true, primary: true },
    ],
  });
  if (!ok) return;
  resetRun(state.warp + g);
  resetShownOre();
  runtime.buff = null;
  toast(`Warped! +${g} warp point(s)`);
  save();
  render();
});

let lastTick = Date.now();
function tick() {
  const now = Date.now();
  const dt = (now - lastTick) / 1000;
  lastTick = now;

  updateEvents(dt);
  gain((rate() + autoRate()) * dt);

  // Auto-clicks also roll for ore, capped per tick so high levels stay smooth
  if (state.autoOn && state.auto > 0) {
    runtime.autoAccum += state.auto * dt;
    let rolls = 0;
    while (runtime.autoAccum >= 1 && rolls < 20) {
      const ore = mineOnce();
      if (ore.tier !== 'common') toast(`Auto-clicker found ${ore.name}`);
      runtime.autoAccum -= 1;
      rolls++;
    }
    if (runtime.autoAccum >= 20) runtime.autoAccum = 0;
  }

  state.last = now;
  checkAch().forEach(name => toast(`Achievement: ${name} (+1% production)`));
  render();
}

function start() {
  initPopups();
  const savedAt = load();
  if (savedAt) {
    const elapsed = Math.min(Date.now() - savedAt, MAX_OFFLINE);
    const earned = rate() * elapsed / 1000;
    if (earned > 0) {
      gain(earned);
      setTimeout(() => toast(`Welcome back: +${fmt(earned)} ore while away`), 400);
    }
  }
  state.last = Date.now();
  resetShownOre();
  setInterval(tick, 100);
  setInterval(save, 5000);
  window.addEventListener('beforeunload', save);
  render();
}

start();
