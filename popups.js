import { state } from './state.js';

const $ = id => document.getElementById(id);
const queue = [];
let active = null;

// Shows a modal and resolves with the chosen button's value, or null if dismissed.
export function popup({ title, body = '', buttons }) {
  return new Promise(resolve => {
    queue.push({
      title,
      body,
      buttons: buttons || [{ label: 'OK', value: true, primary: true }],
      resolve,
    });
    pump();
  });
}

function pump() {
  if (active || !queue.length) return;
  active = queue.shift();
  $('modalTitle').textContent = active.title;
  $('modalBody').innerHTML = active.body;
  const holder = $('modalButtons');
  holder.innerHTML = '';
  active.buttons.forEach(b => {
    const el = document.createElement('button');
    el.className = 'btn' + (b.primary ? ' primary' : '');
    el.textContent = b.label;
    el.addEventListener('click', () => close(b.value));
    holder.appendChild(el);
  });
  $('modal').classList.add('open');
  $('modal').setAttribute('aria-hidden', 'false');
}

function close(value) {
  if (!active) return;
  const done = active;
  active = null;
  $('modal').classList.remove('open');
  $('modal').setAttribute('aria-hidden', 'true');
  done.resolve(value);
  setTimeout(pump, 260); // let the close animation finish before the next popup
}

export function initPopups() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && active) close(null);
  });
  $('modal').addEventListener('click', e => {
    if (e.target.id === 'modal' && active) close(null);
  });
}

export function toast(msg) {
  const box = $('toasts');
  while (box.children.length >= 3) box.firstChild.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 350);
  }, 2800);
}
