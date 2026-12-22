import { state, runtime } from './state.js';
import { popup, toast } from './popups.js';
import { gain, rate } from './economy.js';
import { pickOre } from './mining.js';

const TIMED = [
  { name: 'Solar flare',  desc: 'Production halved for 30s', dur: 30, prod: 0.5 },
  { name: 'Rich vein',    desc: 'Clicks x5 for 20s',         dur: 20, click: 5 },
  { name: 'Trade convoy', desc: 'Production x2 for 25s',     dur: 25, prod: 2 },
];

function startBuff(b) {
  runtime.buff = { ...b, left: b.dur };
}

function triggerTimed(e) {
  startBuff(e);
  state.eventsSeen++;
  toast(`${e.name}: ${e.desc}`);
}

function triggerComet() {
  state.eventsSeen++;
  const amount = rate() * 60;
  gain(amount);
  toast(`Comet shower: +${Math.floor(amount).toLocaleString()} ore`);
}

async function triggerDerelict() {
  runtime.eventBusy = true;
  state.eventsSeen++;
  const choice = await popup({
    title: 'Derelict freighter',
    body: 'A drifting wreck. Salvage it for ore now, or scan it for a chance at rarer finds?',
    buttons: [
      { label: 'Ignore', value: null },
      { label: 'Scan', value: 'scan' },
      { label: 'Salvage', value: 'salvage', primary: true },
    ],
  });
  runtime.eventBusy = false;
  if (choice === 'salvage') {
    gain(rate() * 30);
    toast('Salvaged the wreck for 30s of ore');
  } else if (choice === 'scan') {
    startBuff({ name: 'Scanned', desc: 'Rarer finds x3 for 60s', dur: 60, luck: 3 });
    toast('Scanner locked on: rare finds x3 for 60s');
  }
}

async function triggerAnomaly() {
  runtime.eventBusy = true;
  state.eventsSeen++;
  const choice = await popup({
    title: 'Glowing ore pocket',
    body: 'A pocket of ore glows in the dark. Mine it carefully for a rare find, or leave it be?',
    buttons: [
      { label: 'Leave it', value: null },
      { label: 'Mine it', value: 'mine', primary: true },
    ],
  });
  runtime.eventBusy = false;
  if (choice === 'mine') {
    const ore = pickOre('rare');
    toast(`Rare find: ${ore.name}`);
  }
}

const CHOICE_EVENTS = [triggerDerelict, triggerAnomaly];

// Called every tick with elapsed seconds.
export function updateEvents(dt) {
  if (runtime.buff) {
    runtime.buff.left -= dt;
    if (runtime.buff.left <= 0) runtime.buff = null;
  }
  if (runtime.eventBusy) return;
  if (Math.random() >= dt / 90) return; // about one event per 90 seconds

  const roll = Math.floor(Math.random() * (TIMED.length + 2));
  if (roll < TIMED.length) triggerTimed(TIMED[roll]);
  else if (roll === TIMED.length) triggerComet();
  else CHOICE_EVENTS[Math.floor(Math.random() * CHOICE_EVENTS.length)]();
}
