// CINDERWAKE shell: input, the frame loop and ?shot= staging for screenshots.
import { buyShop, chooseNode, endTurn, newRun, playCard, restChoice, stageShot, takeReward } from './game.js';
import { cardRect, draw, endTurnRect, foeRect, nodePos, rewardRect, shopRect } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed')) || 20261212;
let state = newRun(seed);
if (shot !== null) stageShot(state, Number(shot) || 0);

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
function restart() { seed = (seed * 1103515245 + 12345) % 2147483647; state = newRun(seed); }

canvas.addEventListener('pointerdown', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (1280 / rect.width);
  const y = (ev.clientY - rect.top) * (480 / rect.height);
  if (state.showDeck) { state.showDeck = false; return; }
  if (x > 1024 && y > 398 && y < 436) { state.showDeck = true; return; }
  if (state.screen === 'combat') {
    if (inRect(x, y, endTurnRect)) { endTurn(state); return; }
    for (let i = 0; i < state.foes.length; i++) {
      if (inRect(x, y, { ...foeRect(i, state.foes.length), y: 50, h: 282 }) && state.selected >= 0) {
        if (playCard(state, state.selected, i)) state.selected = -1;
        return;
      }
    }
    for (let i = state.hand.length - 1; i >= 0; i--) {
      if (inRect(x, y, cardRect(i, state.hand.length))) {
        if (state.selected === i) { if (playCard(state, i, 0)) state.selected = -1; }
        else state.selected = i;
        return;
      }
    }
  } else if (state.screen === 'map') {
    for (const row of state.map) for (const node of row) {
      const p = nodePos(node);
      if (Math.hypot(x - p.x, y - p.y) < 34 && chooseNode(state, node.id)) return;
    }
  } else if (state.screen === 'reward') {
    for (let i = 0; i < state.rewards.length; i++) if (inRect(x, y, rewardRect(i))) { takeReward(state, i); return; }
    for (let i = 0; i < state.shop.length; i++) if (inRect(x, y, { ...shopRect(i), h: 58 })) { buyShop(state, i); return; }
  } else if (state.screen === 'shop') {
    for (let i = 0; i < state.shop.length; i++) if (inRect(x, y, { ...rewardRect(i), y: rewardRect(i).y + 14 })) { buyShop(state, i); return; }
  } else if (state.screen === 'rest') {
    if (x > 372 && x < 600 && y > 196 && y < 314) restChoice(state, 'heal');
    else if (x > 624 && x < 852 && y > 196 && y < 314) restChoice(state, 'forge');
  } else if (state.screen === 'results') restart();
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'r') restart();
  else if (k === 'd') state.showDeck = !state.showDeck;
  else if (k === 'e' || k === ' ') { ev.preventDefault(); endTurn(state); }
  else if (k === 'm' && state.screen === 'shop') state.screen = 'map';
  else if (/^[1-9]$/.test(k)) {
    const i = Number(k) - 1;
    if (state.screen === 'reward') takeReward(state, i);
    else if (state.screen === 'combat' && i < state.hand.length) {
      if (state.selected === i) { if (playCard(state, i, 0)) state.selected = -1; }
      else state.selected = i;
    }
  }
});

let last = performance.now(), elapsed = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
  if (shot === null) state.timer += dt;
  state.shake = Math.max(0, state.shake - dt * 26);
  for (const f of state.floaters) f.life -= dt * 0.8;
  state.floaters = state.floaters.filter((f) => f.life > 0);
  draw(ctx, state, shot === null ? elapsed : 2.4);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__cinderwake = { get state() { return state; }, playCard, endTurn, chooseNode };
