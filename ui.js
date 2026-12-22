import { state, runtime } from './state.js';
import { ORES } from '../data/ores.js';
import { ACH } from './achievements.js';
import { GENERATORS } from '../data/generators.js';
import {
  fmt, sectorName, rate, clickPower, autoRate, genCost, genCount,
  drillCost, autoCost, warpGain, WARP_THRESHOLD, prodMult,
} from './economy.js';
import { visiblePlanets } from './planets.js';
import { forgeMult } from './forge.js';

export const $ = id => document.getElementById(id);

export function floatText(x, y, text, rare = false) {
  const el = document.createElement('div');
  el.className = 'float' + (rare ? ' rare' : '');
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  document.body.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

export function flash(el) {
  const row = el && el.closest('.upg');
  if (!row) return;
  row.classList.remove('flash');
  void row.offsetWidth;
  row.classList.add('flash');
}

// Eases the displayed ore value toward the real value
let shownOre = 0;
export function resetShownOre() { shownOre = state.ore; }

let rowsKey = '';
function renderUpgrades() {
  const vis = GENERATORS.filter(g => state.total >= g.unlock || genCount(g) > 0);
  const key = vis.map(g => g.id).join(',');
  if (key !== rowsKey) {
    rowsKey = key;
    $('upgrades').innerHTML = `
      <div class="upg">
        <div class="info"><div class="name">Auto-clicker <span class="small">x<span data-own="auto"></span></span></div>
          <div class="small" id="autoDesc"></div></div>
        <div style="display:flex;gap:6px">
          <button class="buy" data-buy="autoToggle" id="autoToggle"></button>
          <button class="buy" data-buy="auto"></button>
        </div>
      </div>
      <div class="upg">
        <div class="info"><div class="name">Plasma drill</div>
          <div class="small" id="drillDesc"></div></div>
        <button class="buy" data-buy="drill"></button>
      </div>` + vis.map(g => `
      <div class="upg">
        <div class="info"><div class="name">${g.name} <span class="small">x<span data-own="${g.id}"></span></span></div>
          <div class="small">${g.desc}</div></div>
        <button class="buy" data-buy="${g.id}"></button>
      </div>`).join('');
  }

  const ac = autoCost();
  const ab = document.querySelector('[data-buy="auto"]');
  ab.textContent = `${fmt(ac)} ore`;
  ab.disabled = state.ore < ac;
  const at = $('autoToggle');
  at.textContent = state.autoOn ? 'On' : 'Off';
  at.disabled = state.auto === 0;
  $('autoDesc').textContent = `${state.auto} click(s)/s  •  ${fmt(autoRate())} ore/s`;
  document.querySelector('[data-own="auto"]').textContent = state.auto;

  const dc = drillCost();
  const db = document.querySelector('[data-buy="drill"]');
  db.textContent = `${fmt(dc)} ore`;
  db.disabled = state.ore < dc;
  $('drillDesc').textContent = `+1 ore per click, now ${fmt(1 + state.drill)}`;

  GENERATORS.forEach(g => {
    const own = document.querySelector(`[data-own="${g.id}"]`);
    if (!own) return;
    const c = genCost(g);
    own.textContent = genCount(g);
    const b = document.querySelector(`[data-buy="${g.id}"]`);
    b.textContent = `${fmt(c)} ore`;
    b.disabled = state.ore < c;
  });
}

let planetKey = '';
function renderPlanets() {
  const vis = visiblePlanets();
  const key = vis.map(p => p.id + (state.planets.includes(p.id) ? '*' : '')).join(',');
  if (key !== planetKey) {
    planetKey = key;
    $('planets').innerHTML = vis.map(p => `
      <div class="upg">
        <div class="info"><div class="name">${p.name}</div><div class="small">${p.desc}</div></div>
        <button class="buy" data-planet="${p.id}"></button>
      </div>`).join('');
  }
  vis.forEach(p => {
    const b = document.querySelector(`[data-planet="${p.id}"]`);
    const owned = state.planets.includes(p.id);
    b.textContent = owned ? 'Colonized' : `${fmt(p.cost)} ore`;
    b.disabled = owned || state.ore < p.cost;
  });
  $('planetCount').textContent = `${state.planets.length}/5`;
}

let achKey = -1;
function renderAch() {
  if (achKey === state.ach.length) return;
  achKey = state.ach.length;
  $('achCount').textContent = `${state.ach.length}/${ACH.length}`;
  $('achList').innerHTML = ACH.map(a => {
    const done = state.ach.includes(a.id);
    return `<div class="ach ${done ? 'done' : ''}">
      <div class="mark">${done ? '✓' : '·'}</div>
      <div class="info"><div class="name">${a.name}</div><div class="small">${a.desc}</div></div>
    </div>`;
  }).join('');
}

function renderCargo() {
  const rows = ORES.filter(o => state.inventory[o.id]).map(o =>
    `<div class="cargo-row">
       <span class="tier-${o.tier}">${o.name}</span>
       <span class="small">x${fmt(state.inventory[o.id])}</span>
     </div>`).join('');
  $('cargo').innerHTML = rows || '<div class="small">No ore yet. Start mining.</div>';
}

function renderStats() {
  $('stats').innerHTML =
    `Sector: ${sectorName()}<br>` +
    `Total ore mined: ${fmt(state.total)}<br>` +
    `Warp points: ${state.warp} (+${state.warp * 10}% production)<br>` +
    `Achievement bonus: +${state.ach.length}%<br>` +
    `Production multiplier: x${prodMult().toFixed(2)}`;
}

export function openMenu() {
  $('menu').classList.add('open');
  $('menu').setAttribute('aria-hidden', 'false');
  renderCargo();
  renderStats();
}
export function closeMenu() {
  $('menu').classList.remove('open');
  $('menu').setAttribute('aria-hidden', 'true');
}
export function isMenuOpen() {
  return $('menu').classList.contains('open');
}

export function render() {
  $('sector').textContent = sectorName();

  shownOre += (state.ore - shownOre) * 0.25;
  if (Math.abs(state.ore - shownOre) < 1) shownOre = state.ore;
  $('ore').textContent = fmt(shownOre);
  $('rate').textContent = `${fmt(rate() + autoRate())} ore/s  •  ${fmt(clickPower())} per click`;

  const evBox = $('event');
  if (runtime.buff) {
    evBox.textContent = `${runtime.buff.name || 'Event'}: ${runtime.buff.desc || ''} (${Math.ceil(runtime.buff.left)}s)`;
    evBox.classList.add('show');
  } else {
    evBox.classList.remove('show');
  }

  renderUpgrades();
  renderPlanets();
  renderAch();

  $('forgeAmt').textContent = fmt(state.forge);
  $('forgeDesc').textContent =
    `Production +${((forgeMult() - 1) * 100).toFixed(1)}%. Converts your whole stockpile. Resets on warp.`;
  $('forgeBtn').disabled = state.ore <= 0;

  const gw = warpGain();
  $('warpInfo').textContent = state.warp > 0
    ? `Warp points: ${state.warp} (+${state.warp * 10}% production)`
    : 'Warp points: 0';
  const wb = $('warp');
  wb.textContent = gw >= 1 ? `Warp for +${gw} point(s)` : `Reach ${fmt(WARP_THRESHOLD)} total ore to warp`;
  wb.disabled = gw < 1;

  if (isMenuOpen()) {
    renderStats();
    renderCargo();
  }
}
