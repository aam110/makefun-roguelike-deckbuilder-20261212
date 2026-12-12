// CINDERWAKE renderer: every frame is procedural Canvas 2D — furnished
// furnace halls, living torchlight, named foes with intent plaques, a hand
// of framed cards, a branching room map and a full side HUD panel.
import { ACTS, CARD_BY_ID, NODE_KINDS, RARITY } from './data.js';
import { intentLabel, nodeById } from './game.js';

export const W = 1280, H = 480, HUD_X = 1024;
const INK = '#f3e2c7', DIM = '#c9a86a', PANEL = 'rgba(24,12,28,0.88)';
export const cardRect = (i, n) => ({ x: 200 + i * 130 - Math.max(0, n - 5) * 30, y: 338, w: 134, h: 134 });
export const foeRect = (i, n) => ({ x: (n === 1 ? 640 : n === 2 ? 520 + i * 230 : 440 + i * 205), y: 96, w: 170, h: 210 });
export const rewardRect = (i) => ({ x: 150 + i * 255, y: 92, w: 225, h: 216 });
export const shopRect = (i) => ({ x: 120 + i * 215, y: 386, w: 200, h: 92 });
export const nodePos = (node) => node.kind === 'boss' ? { x: 512, y: 132 } : { x: 140 + node.col * 228 + (node.floor % 2) * 40, y: 440 - node.floor * 44 };
export const endTurnRect = { x: 880, y: 356, w: 128, h: 52 };

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, fill) { c.fillStyle = fill || PANEL; rr(c, x, y, w, h, 9); c.fill(); c.strokeStyle = 'rgba(232,200,122,0.55)'; c.lineWidth = 1.4; c.stroke(); }
function text(c, s, x, y, size, colour, align, bold) {
  c.fillStyle = colour || INK; c.font = (bold ? '700 ' : '') + size + 'px Georgia, serif';
  c.textAlign = align || 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y);
}
function wrap(c, s, x, y, maxW, size, colour, lh) {
  c.font = size + 'px Georgia, serif'; c.fillStyle = colour || INK; c.textAlign = 'center';
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) { c.fillText(line, x, yy); yy += lh || 15; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) c.fillText(line, x, yy);
  return yy;
}
const seedRand = (n) => { let s = n * 2654435761 >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

function drawHall(c, act, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, ['#2b1430', '#14263a', '#33101c'][act]); g.addColorStop(0.62, '#3d1c2e'); g.addColorStop(1, '#180b18');
  c.fillStyle = g; c.fillRect(0, 0, HUD_X, H);
  // stone courses
  const rnd = seedRand(77 + act);
  for (let y = 48; y < 330; y += 26) for (let x = 0; x < HUD_X; x += 64) {
    c.fillStyle = 'rgba(' + (70 + rnd() * 60) + ',' + (38 + rnd() * 30) + ',' + (66 + rnd() * 44) + ',0.35)';
    c.fillRect(x + (y % 52 ? 32 : 0) - 32, y, 62, 24);
  }
  // arched furnace windows with living light
  for (let i = 0; i < 5; i++) {
    const x = 70 + i * 205, flick = 0.75 + Math.sin(t * 3 + i * 1.7) * 0.18;
    const wg = c.createRadialGradient(x + 45, 150, 6, x + 45, 150, 130);
    wg.addColorStop(0, 'rgba(255,190,90,' + 0.85 * flick + ')'); wg.addColorStop(0.45, 'rgba(255,110,50,' + 0.34 * flick + ')'); wg.addColorStop(1, 'rgba(255,80,40,0)');
    c.fillStyle = wg; c.fillRect(x - 70, 30, 230, 280);
    c.fillStyle = '#170b1c'; rr(c, x, 62, 90, 190, 44); c.fill();
    const ig = c.createLinearGradient(0, 62, 0, 252); ig.addColorStop(0, '#ffd98a'); ig.addColorStop(0.6, '#ff8a3c'); ig.addColorStop(1, '#a83226');
    c.fillStyle = ig; rr(c, x + 7, 69, 76, 176, 38); c.fill();
    c.strokeStyle = 'rgba(30,12,20,0.85)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x + 45, 69); c.lineTo(x + 45, 245); c.moveTo(x + 7, 130); c.lineTo(x + 83, 130); c.moveTo(x + 7, 190); c.lineTo(x + 83, 190); c.stroke();
    // hanging banner between windows
    if (i < 4) {
      const bx = x + 128; c.fillStyle = ['#6a1f3a', '#1f4a5a', '#5a3a12'][act]; c.fillRect(bx, 52, 42, 118);
      c.beginPath(); c.moveTo(bx, 170); c.lineTo(bx + 21, 192); c.lineTo(bx + 42, 170); c.fill();
      c.strokeStyle = '#e8c87a'; c.lineWidth = 2; c.strokeRect(bx + 3, 55, 36, 112);
      text(c, '♨', bx + 21, 112, 30, '#ffd98a', 'center', true);
      text(c, ['I', 'II', 'III'][act], bx + 21, 142, 17, INK, 'center', true);
    }
  }
  // pillars, torches, floor
  for (const x of [8, 330, 660, 986]) {
    c.fillStyle = '#241226'; c.fillRect(x, 44, 34, 288);
    c.fillStyle = '#4a2a44'; c.fillRect(x - 4, 44, 42, 18); c.fillRect(x - 4, 306, 42, 22);
    c.fillStyle = 'rgba(255,214,150,0.20)'; c.fillRect(x + 5, 62, 6, 244);
  }
  const fg = c.createLinearGradient(0, 318, 0, H); fg.addColorStop(0, '#4a2436'); fg.addColorStop(1, '#1c0d1e');
  c.fillStyle = fg; c.fillRect(0, 318, HUD_X, H - 318);
  c.strokeStyle = 'rgba(232,200,122,0.28)'; c.lineWidth = 1;
  for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(i * 82 - 60, H); c.lineTo(i * 62 + 90, 318); c.stroke(); }
  for (let y = 336; y < H; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(HUD_X, y); c.stroke(); }
  // rug, crates, barrels, books, anvil — a furnished room, not a void
  c.fillStyle = 'rgba(122,32,52,0.75)'; rr(c, 250, 300, 560, 34, 8); c.fill();
  c.strokeStyle = '#e8c87a'; c.strokeRect(262, 306, 536, 22);
  for (const [x, y, s] of [[36, 272, 46], [88, 284, 34], [930, 276, 42]]) {
    c.fillStyle = '#5a3a22'; c.fillRect(x, y, s, s); c.strokeStyle = '#2c1a0e'; c.lineWidth = 3; c.strokeRect(x, y, s, s);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + s); c.moveTo(x + s, y); c.lineTo(x, y + s); c.stroke();
  }
  for (const x of [140, 884]) {
    c.fillStyle = '#6a4426'; rr(c, x, 268, 40, 56, 12); c.fill();
    c.strokeStyle = '#33200f'; c.lineWidth = 4;
    for (const y of [282, 300, 316]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y); c.stroke(); }
  }
  const bookCols = ['#8c2e3a', '#2e5a8c', '#3a7a4a', '#b8862e', '#6a3a8c', '#a85a2e'];
  for (let i = 0; i < 12; i++) { c.fillStyle = bookCols[i % 6]; c.fillRect(408 + i * 11, 286 - (i % 3) * 4, 9, 34 + (i % 3) * 4); }
  c.fillStyle = '#3a3f4a'; c.fillRect(846, 300, 56, 14); c.fillRect(862, 314, 24, 18);
  // drifting embers
  const er = seedRand(9);
  for (let i = 0; i < 90; i++) {
    const ex = er() * HUD_X, ey = (er() * H + t * (8 + er() * 16)) % H;
    c.fillStyle = 'rgba(255,' + (150 + er() * 90) + ',70,' + (0.25 + er() * 0.6) + ')';
    c.beginPath(); c.arc(ex, H - ey, 1 + er() * 2.2, 0, 7); c.fill();
  }
  // vignette
  const vg = c.createRadialGradient(512, 230, 240, 512, 240, 760);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,2,8,0.55)');
  c.fillStyle = vg; c.fillRect(0, 0, HUD_X, H);
}

function drawHero(c, state, t) {
  const x = 168, y = 300 + Math.sin(t * 2) * 3;
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(x, 330, 62, 13, 0, 0, 7); c.fill();
  const glow = c.createRadialGradient(x, y - 90, 8, x, y - 90, 120);
  glow.addColorStop(0, 'rgba(255,180,90,0.5)'); glow.addColorStop(1, 'rgba(255,120,50,0)');
  c.fillStyle = glow; c.fillRect(x - 120, y - 215, 240, 240);
  // cloak, hood, lantern, ember blade
  c.fillStyle = '#27355e'; c.beginPath(); c.moveTo(x - 42, y + 28); c.quadraticCurveTo(x - 52, y - 92, x, y - 128);
  c.quadraticCurveTo(x + 52, y - 92, x + 42, y + 28); c.quadraticCurveTo(x, y + 44, x - 42, y + 28); c.fill();
  c.fillStyle = '#3a4f8c'; c.beginPath(); c.moveTo(x - 30, y + 26); c.quadraticCurveTo(x - 34, y - 80, x, y - 112);
  c.quadraticCurveTo(x + 34, y - 80, x + 30, y + 26); c.quadraticCurveTo(x, y + 36, x - 30, y + 26); c.fill();
  c.fillStyle = '#1d2a4d'; c.beginPath(); c.arc(x, y - 104, 29, 0, 7); c.fill();
  c.fillStyle = '#f2c49a'; c.beginPath(); c.arc(x, y - 100, 20, 0, 7); c.fill();
  c.fillStyle = '#27355e'; c.beginPath(); c.arc(x, y - 112, 24, Math.PI, Math.PI * 2); c.quadraticCurveTo(x, y - 128, x - 24, y - 112); c.fill();
  c.fillStyle = '#20142a'; c.beginPath(); c.arc(x - 7, y - 102, 3, 0, 7); c.arc(x + 8, y - 102, 3, 0, 7); c.fill();
  c.strokeStyle = '#8c4a2e'; c.lineWidth = 3; c.beginPath(); c.arc(x + 1, y - 92, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.strokeStyle = '#e8c87a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 34, y - 58); c.lineTo(x + 34, y - 58); c.stroke();
  text(c, '♨', x, y - 28, 30, '#ffb84a', 'center', true);
  // blade toward foes
  c.strokeStyle = '#dfe9f5'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 40, y - 66); c.lineTo(x + 104, y - 108); c.stroke();
  c.strokeStyle = 'rgba(255,150,60,0.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 52, y - 74); c.lineTo(x + 104, y - 108); c.stroke();
  c.fillStyle = '#5a3a22'; c.fillRect(x + 32, y - 72, 16, 9);
  // lantern in left hand
  c.strokeStyle = '#e8c87a'; c.lineWidth = 3; c.strokeRect(x - 72, y - 66, 26, 34);
  const lg = c.createRadialGradient(x - 59, y - 49, 2, x - 59, y - 49, 44);
  lg.addColorStop(0, 'rgba(255,230,160,0.95)'); lg.addColorStop(1, 'rgba(255,160,60,0)');
  c.fillStyle = lg; c.fillRect(x - 103, y - 93, 88, 88);
  text(c, '✦', x - 59, y - 40, 22, '#fff2c4', 'center', true);
  // name + hp + block plaque
  panel(c, x - 82, 84, 164, 50);
  text(c, 'WREN, ASH-WARDEN', x, 104, 14, '#ffd98a', 'center', true);
  bar(c, x - 68, 112, 136, 13, state.hp / state.maxHp, '#c23a4a', '♥ ' + state.hp + '/' + state.maxHp);
  if (state.block > 0) { c.fillStyle = '#2e6a9a'; rr(c, x + 48, 140, 62, 24, 12); c.fill(); text(c, '🛡 ' + state.block, x + 79, 157, 15, '#dff2ff', 'center', true); }
  if (state.strength > 0) { c.fillStyle = '#8c5a1e'; rr(c, x - 112, 140, 62, 24, 12); c.fill(); text(c, 'STR ' + state.strength, x - 81, 157, 14, '#ffe9a8', 'center', true); }
}
function bar(c, x, y, w, h, frac, colour, label) {
  c.fillStyle = 'rgba(10,6,14,0.85)'; rr(c, x, y, w, h, h / 2); c.fill();
  c.fillStyle = colour; if (frac > 0) { rr(c, x + 1, y + 1, Math.max(h - 2, (w - 2) * Math.min(1, frac)), h - 2, h / 2); c.fill(); }
  c.strokeStyle = 'rgba(243,226,199,0.6)'; c.lineWidth = 1; rr(c, x, y, w, h, h / 2); c.stroke();
  if (label) text(c, label, x + w / 2, y + h - 2.5, 11.5, '#fff6e0', 'center', true);
}

function drawFoe(c, foe, rect, t, targeted) {
  const cx = rect.x + rect.w / 2, base = 326, bob = Math.sin(t * 2.4 + cx) * 4;
  const dead = foe.hp <= 0;
  c.save(); if (dead) c.globalAlpha = 0.32;
  c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.ellipse(cx, 332, 66, 13, 0, 0, 7); c.fill();
  const scale = foe.boss ? 1.42 : foe.elite ? 1.18 : 1;
  const hue = foe.hue;
  // wings / mantle
  c.fillStyle = 'hsl(' + hue + ',45%,24%)';
  c.beginPath(); c.moveTo(cx, base - 128 * scale + bob);
  c.quadraticCurveTo(cx - 92 * scale, base - 168 * scale + bob, cx - 78 * scale, base - 40 + bob);
  c.quadraticCurveTo(cx - 40 * scale, base - 76 * scale + bob, cx - 30 * scale, base + bob);
  c.lineTo(cx + 30 * scale, base + bob);
  c.quadraticCurveTo(cx + 40 * scale, base - 76 * scale + bob, cx + 78 * scale, base - 40 + bob);
  c.quadraticCurveTo(cx + 92 * scale, base - 168 * scale + bob, cx, base - 128 * scale + bob); c.fill();
  // body robe with patterned trim
  const bg = c.createLinearGradient(0, base - 150 * scale, 0, base);
  bg.addColorStop(0, 'hsl(' + hue + ',55%,42%)'); bg.addColorStop(1, 'hsl(' + hue + ',60%,18%)');
  c.fillStyle = bg;
  c.beginPath(); c.moveTo(cx - 44 * scale, base + bob); c.quadraticCurveTo(cx - 50 * scale, base - 104 * scale + bob, cx, base - 138 * scale + bob);
  c.quadraticCurveTo(cx + 50 * scale, base - 104 * scale + bob, cx + 44 * scale, base + bob);
  c.quadraticCurveTo(cx, base + 14 + bob, cx - 44 * scale, base + bob); c.fill();
  c.strokeStyle = 'hsla(' + ((hue + 40) % 360) + ',85%,72%,0.8)'; c.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(cx - 38 * scale, base - 22 - i * 24 * scale + bob); c.quadraticCurveTo(cx, base - 10 - i * 24 * scale + bob, cx + 38 * scale, base - 22 - i * 24 * scale + bob); c.stroke(); }
  // head, horns, eyes, crown for boss/elite
  const hy = base - 148 * scale + bob;
  c.fillStyle = 'hsl(' + hue + ',38%,72%)'; c.beginPath(); c.arc(cx, hy, 27 * scale, 0, 7); c.fill();
  c.strokeStyle = 'hsl(' + hue + ',50%,30%)'; c.lineWidth = 6 * scale;
  c.beginPath(); c.moveTo(cx - 20 * scale, hy - 18 * scale); c.quadraticCurveTo(cx - 46 * scale, hy - 44 * scale, cx - 34 * scale, hy - 62 * scale); c.stroke();
  c.beginPath(); c.moveTo(cx + 20 * scale, hy - 18 * scale); c.quadraticCurveTo(cx + 46 * scale, hy - 44 * scale, cx + 34 * scale, hy - 62 * scale); c.stroke();
  if (foe.boss || foe.elite) {
    c.fillStyle = '#e8c85a'; c.beginPath();
    c.moveTo(cx - 24 * scale, hy - 30 * scale); c.lineTo(cx - 14 * scale, hy - 54 * scale); c.lineTo(cx - 4 * scale, hy - 34 * scale);
    c.lineTo(cx + 6 * scale, hy - 58 * scale); c.lineTo(cx + 15 * scale, hy - 34 * scale); c.lineTo(cx + 25 * scale, hy - 50 * scale);
    c.lineTo(cx + 24 * scale, hy - 28 * scale); c.closePath(); c.fill();
    text(c, '◆', cx + 1, hy - 36 * scale, 15, '#c23a4a', 'center', true);
  }
  c.fillStyle = '#ffdf6a'; c.beginPath(); c.arc(cx - 10 * scale, hy - 2, 4.4 * scale, 0, 7); c.arc(cx + 10 * scale, hy - 2, 4.4 * scale, 0, 7); c.fill();
  c.fillStyle = '#1c0d1e'; c.beginPath(); c.arc(cx - 10 * scale, hy - 2, 2 * scale, 0, 7); c.arc(cx + 10 * scale, hy - 2, 2 * scale, 0, 7); c.fill();
  c.strokeStyle = '#5a2436'; c.lineWidth = 3; c.beginPath(); c.arc(cx, hy + 12 * scale, 10 * scale, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
  c.fillStyle = '#fff6e0';
  for (const dx of [-7, 5]) { c.beginPath(); c.moveTo(cx + dx * scale, hy + 14 * scale); c.lineTo(cx + (dx + 3) * scale, hy + 24 * scale); c.lineTo(cx + (dx + 6) * scale, hy + 14 * scale); c.fill(); }
  // claws / weapon
  c.strokeStyle = 'hsl(' + hue + ',55%,36%)'; c.lineWidth = 11 * scale;
  c.beginPath(); c.moveTo(cx - 38 * scale, base - 92 * scale + bob); c.quadraticCurveTo(cx - 74 * scale, base - 70 * scale + bob, cx - 66 * scale, base - 38 + bob); c.stroke();
  c.beginPath(); c.moveTo(cx + 38 * scale, base - 92 * scale + bob); c.quadraticCurveTo(cx + 74 * scale, base - 70 * scale + bob, cx + 66 * scale, base - 38 + bob); c.stroke();
  c.strokeStyle = '#f3e2c7'; c.lineWidth = 3;
  for (const sx of [-66, 66]) for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(cx + sx * scale + i * 7, base - 38 + bob); c.lineTo(cx + sx * scale + i * 11, base - 20 + bob); c.stroke(); }
  c.restore();
  if (targeted && !dead) { c.strokeStyle = '#ffd98a'; c.lineWidth = 3; c.setLineDash([8, 6]); rr(c, rect.x - 4, 58, rect.w + 8, 278, 14); c.stroke(); c.setLineDash([]); }
  // name, intent plaque, hp — the intent is the plan
  panel(c, cx - 82, 50, 164, 62, dead ? 'rgba(20,14,20,0.7)' : PANEL);
  text(c, (foe.boss ? '👑 ' : foe.elite ? '☠ ' : '') + foe.name.toUpperCase(), cx, 68, foe.name.length > 13 ? 12.5 : 14, foe.boss ? '#ff9a8a' : '#ffd98a', 'center', true);
  if (!dead) {
    const intent = foe.intent[0];
    c.fillStyle = intent === 'attack' ? '#8c2436' : intent === 'block' ? '#245a7a' : intent === 'buff' ? '#7a5a14' : '#4a2e7a';
    rr(c, cx - 70, 74, 140, 22, 11); c.fill();
    text(c, 'INTENT  ' + intentLabel(foe), cx, 89.5, 13.5, '#fff6e0', 'center', true);
  } else text(c, '— cinder —', cx, 89, 13, DIM, 'center', true);
  bar(c, cx - 70, 99, 140, 12, Math.max(0, foe.hp) / foe.maxHp, '#c23a4a', Math.max(0, foe.hp) + '/' + foe.maxHp + ' HP');
  const badges = [];
  if (foe.block > 0) badges.push(['🛡 ' + foe.block, '#245a7a']);
  if (foe.vuln > 0) badges.push(['VULN ' + foe.vuln, '#8c2e5a']);
  if (foe.weak > 0) badges.push(['WEAK ' + foe.weak, '#4a5a2e']);
  if (foe.strength > 0) badges.push(['STR +' + foe.strength, '#7a5a14']);
  badges.forEach(([label, col], i) => {
    c.fillStyle = col; rr(c, cx - 76 + i * 54, 114, 50, 19, 9); c.fill();
    text(c, label, cx - 51 + i * 54, 128, 11, '#fff6e0', 'center', true);
  });
}

const ICONS = { flame: '♨', shield: '🛡', spark: '✦', dagger: '🗡', smoke: '☁', heart: '♥', brand: '✧', boot: '➤', hammer: '⚒', ribs: '♜', shower: '✺', bellows: '≋', armour: '♞', arc: '⌒', wind: '≈', glass: '◆', twin: '♨♨', bell: '🔔', wall: '▦', core: '◎', phoenix: '🕊', meteor: '☄', crown: '👑', hourglass: '⌛', axe: '🪓', aegis: '☀', spire: '♜', borrow: '✦✦', nail: '†', cloak: '☾', knife: '🗡', anvil: '⚒', saint: '✚', doubt: '?', regret: '…', lantern: '✦', coin: '●', skull: '☠', swords: '⚔', eye: '◉' };
export function drawCard(c, card, x, y, w, h, opts) {
  const o = opts || {}, rar = RARITY[card.rarity];
  c.save();
  if (o.lift) y -= o.lift;
  c.fillStyle = 'rgba(0,0,0,0.5)'; rr(c, x + 4, y + 6, w, h, 12); c.fill();
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#fdf3d8'); g.addColorStop(0.55, '#f0dcb2'); g.addColorStop(1, '#d9bc84');
  c.fillStyle = g; rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = o.selected ? '#fff2c4' : rar.frame; c.lineWidth = o.selected ? 5 : 3.5; rr(c, x, y, w, h, 12); c.stroke();
  c.strokeStyle = 'rgba(90,58,34,0.5)'; c.lineWidth = 1.2; rr(c, x + 5, y + 5, w - 10, h - 10, 9); c.stroke();
  // art window: a little furnace scene per card
  const ax = x + 10, ay = y + 30, aw = w - 20, ah = h * 0.36;
  const ag = c.createLinearGradient(0, ay, 0, ay + ah);
  ag.addColorStop(0, card.kind === 'attack' ? '#5a1f2e' : card.kind === 'power' ? '#3a2a5e' : '#1f3a4a');
  ag.addColorStop(1, '#c25a2e');
  c.fillStyle = ag; rr(c, ax, ay, aw, ah, 8); c.fill();
  const rnd = seedRand(card.id.length * 31 + card.name.length);
  for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,' + (170 + rnd() * 70) + ',90,' + (0.35 + rnd() * 0.6) + ')'; c.beginPath(); c.arc(ax + rnd() * aw, ay + rnd() * ah, 1 + rnd() * 2.4, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(20,10,22,0.75)';
  c.beginPath(); c.moveTo(ax, ay + ah); c.lineTo(ax + aw * 0.3, ay + ah * 0.45); c.lineTo(ax + aw * 0.55, ay + ah); c.fill();
  c.beginPath(); c.moveTo(ax + aw * 0.45, ay + ah); c.lineTo(ax + aw * 0.78, ay + ah * 0.35); c.lineTo(ax + aw, ay + ah); c.fill();
  text(c, ICONS[card.icon] || '✦', x + w / 2, ay + ah * 0.72, Math.min(40, w * 0.3), rar.glow, 'center', true);
  // name, cost orb, type line, rules text
  text(c, card.name, x + w / 2 + 10, y + 21, card.name.length > 15 ? 13 : w > 180 ? 17 : 14.5, '#3a2414', 'center', true);
  const cg = c.createRadialGradient(x + 15, y + 13, 2, x + 17, y + 15, 17);
  cg.addColorStop(0, '#ffe9a8'); cg.addColorStop(1, '#c2781e');
  c.fillStyle = cg; c.beginPath(); c.arc(x + 17, y + 15, 15, 0, 7); c.fill();
  c.strokeStyle = '#7a4a10'; c.lineWidth = 2; c.stroke();
  text(c, String(card.cost), x + 17, y + 21, 17, '#3a2414', 'center', true);
  c.fillStyle = rar.frame; rr(c, x + 12, ay + ah + 5, w - 24, 17, 8); c.fill();
  text(c, rar.label + ' · ' + card.kind[0].toUpperCase() + card.kind.slice(1), x + w / 2, ay + ah + 17.5, 11.5, '#fff6e0', 'center', true);
  wrap(c, card.text, x + w / 2, ay + ah + 40, w - 22, w > 180 ? 15 : 13, '#3a2414', 16);
  if (h > 180) {
    const flavour = { attack: '“The stair remembers every spark.”', skill: '“Ash is just fire, resting.”', power: '“It burns brighter for being carried.”' }[card.kind];
    c.strokeStyle = 'rgba(122,90,52,0.55)'; c.beginPath(); c.moveTo(x + 26, y + h - 52); c.lineTo(x + w - 26, y + h - 52); c.stroke();
    wrap(c, flavour, x + w / 2, y + h - 32, w - 36, 12.5, '#7a5a34', 15);
    text(c, ICONS[card.icon] || '✦', x + w - 24, y + h - 12, 16, rar.frame, 'center', true);
  }
  if (o.unplayable) { c.fillStyle = 'rgba(24,12,28,0.55)'; rr(c, x, y, w, h, 12); c.fill(); text(c, 'NO ENERGY', x + w / 2, y + h / 2, 14, '#ffb8a8', 'center', true); }
  if (o.price !== undefined) {
    c.fillStyle = o.sold ? '#4a4a4a' : '#8c6a14'; rr(c, x + w / 2 - 44, y + h - 4, 88, 24, 12); c.fill();
    text(c, o.sold ? 'SOLD' : '● ' + o.price + ' gold', x + w / 2, y + h + 13, 14, '#fff6e0', 'center', true);
  }
  c.restore();
}

function drawHand(c, state) {
  // energy orb, draw/discard piles, hand, end turn
  const eg = c.createRadialGradient(66, 392, 4, 72, 398, 46);
  eg.addColorStop(0, '#fff2c4'); eg.addColorStop(0.55, '#ffb84a'); eg.addColorStop(1, '#c25a1e');
  c.fillStyle = eg; c.beginPath(); c.arc(72, 398, 42, 0, 7); c.fill();
  c.strokeStyle = '#ffe9a8'; c.lineWidth = 3; c.stroke();
  text(c, state.energy + '/' + state.maxEnergy, 72, 408, 27, '#3a1c08', 'center', true);
  text(c, 'ENERGY', 72, 452, 13, '#ffd98a', 'center', true);
  for (const [x, label, count, col] of [[128, 'DRAW', state.drawPile.length, '#2e5a8c'], [128, 'DISCARD', state.discard.length, '#6a3a5a']]) {
    const y = label === 'DRAW' ? 340 : 408;
    c.fillStyle = col; rr(c, x, y, 52, 60, 7); c.fill(); c.strokeStyle = '#e8c87a'; c.lineWidth = 2; c.stroke();
    text(c, '♨', x + 26, y + 30, 24, '#ffd98a', 'center', true);
    text(c, String(count), x + 26, y + 50, 17, '#fff6e0', 'center', true);
    text(c, label, x + 26, y + 13, 9.5, '#ffe9a8', 'center', true);
  }
  state.hand.forEach((id, i) => {
    const r = cardRect(i, state.hand.length), card = CARD_BY_ID[id];
    drawCard(c, card, r.x, r.y, r.w, r.h, { selected: state.selected === i, lift: state.selected === i ? 16 : 0, unplayable: state.energy < card.cost || id === 'regret' });
    text(c, String(i + 1), r.x + r.w - 13, r.y + 20, 13, '#7a5a34', 'center', true);
  });
  const e = endTurnRect;
  const bg = c.createLinearGradient(0, e.y, 0, e.y + e.h); bg.addColorStop(0, '#a83226'); bg.addColorStop(1, '#6a1a20');
  c.fillStyle = bg; rr(c, e.x, e.y, e.w, e.h, 12); c.fill(); c.strokeStyle = '#ffd98a'; c.lineWidth = 2.5; c.stroke();
  text(c, 'END TURN ▸', e.x + e.w / 2, e.y + 33, 19, '#fff6e0', 'center', true);
  panel(c, e.x, e.y + 60, e.w, 54);
  text(c, 'Turn ' + state.turn + ' · ' + state.foes.filter((f) => f.hp > 0).length + ' foes', e.x + e.w / 2, e.y + 82, 14, INK, 'center', true);
  text(c, 'deck ' + state.deck.length + ' cards', e.x + e.w / 2, e.y + 102, 13, DIM, 'center');
}

function annotation(c, x, y, label, tx, ty) {
  c.strokeStyle = 'rgba(255,217,138,0.85)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x, y + 10); c.lineTo(tx, ty); c.stroke();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(tx, ty, 3.4, 0, 7); c.fill();
  c.font = '700 12px Georgia, serif';
  const w = c.measureText(label).width + 16;
  c.fillStyle = 'rgba(16,8,20,0.88)'; rr(c, x, y, w, 21, 10); c.fill();
  c.strokeStyle = 'rgba(255,217,138,0.7)'; c.lineWidth = 1.2; c.stroke();
  text(c, label, x + w / 2, y + 14.5, 12, '#ffe9a8', 'center', true);
}

function drawTopBar(c, state) {
  c.fillStyle = 'rgba(14,7,18,0.94)'; c.fillRect(0, 0, W, 44);
  c.fillStyle = '#e8c87a'; c.fillRect(0, 43, W, 2);
  text(c, '♨ CINDERWAKE', 14, 29, 21, '#ffd98a', 'left', true);
  text(c, '3 Acts · 36 Cards · 18 Relics · 15 Foes', 196, 28, 13.5, DIM);
  const mm = String(Math.floor(state.timer / 60)).padStart(2, '0'), ss = String(state.timer % 60).padStart(2, '0');
  const chips = [
    ['♥ ' + state.hp + '/' + state.maxHp, '#8c2436'], ['🛡 ' + state.block, '#245a7a'],
    ['⚡ ' + state.energy + '/' + state.maxEnergy, '#8c6a14'], ['● ' + state.gold + ' gold', '#6a5a10'],
    ['▦ Deck ' + state.deck.length, '#3a4a7a'], ['⏱ ' + mm + ':' + ss, '#4a2e5a'],
    ['Floor ' + state.floor + '/8', '#5a3a5a'], ['Score ' + state.score, '#2e5a3a'],
  ];
  let x = 452;
  for (const [label, col] of chips) {
    c.font = '700 13.5px Georgia, serif'; const w = c.measureText(label).width + 20;
    c.fillStyle = col; rr(c, x, 9, w, 26, 13); c.fill();
    text(c, label, x + w / 2, 27, 13.5, '#fff6e0', 'center', true);
    x += w + 7;
  }
}

function drawHud(c, state) {
  c.fillStyle = 'rgba(18,9,24,0.97)'; c.fillRect(HUD_X, 44, W - HUD_X, H - 44);
  c.fillStyle = '#e8c87a'; c.fillRect(HUD_X, 44, 2, H - 44);
  const x = HUD_X + 14, w = W - HUD_X - 28;
  text(c, ACTS[state.act].name, x, 66, 14.5, '#ffd98a', 'left', true);
  text(c, 'Floor ' + state.floor + ' of 8 · Turn ' + state.turn + ' · Kills ' + state.kills, x, 84, 12.5, DIM);
  bar(c, x, 92, w, 15, state.hp / state.maxHp, '#c23a4a', 'WREN  ♥ ' + state.hp + '/' + state.maxHp + '   🛡 ' + state.block + '   STR ' + state.strength);
  // relics, named and counted
  text(c, 'RELICS ×' + state.relics.length + ' / 18', x, 128, 13, '#ffd98a', 'left', true);
  state.relics.slice(0, 8).forEach((r, i) => {
    const rx = x + (i % 4) * 58, ry = 136 + Math.floor(i / 4) * 44;
    c.fillStyle = 'rgba(90,58,30,0.65)'; rr(c, rx, ry, 52, 40, 8); c.fill();
    c.strokeStyle = 'rgba(232,200,122,0.6)'; c.lineWidth = 1.2; c.stroke();
    text(c, ICONS[r.icon] || '✦', rx + 26, ry + 20, 17, '#ffe9a8', 'center', true);
    text(c, r.name.split(' ')[0], rx + 26, ry + 35, 9.5, INK, 'center');
  });
  const relicNames = state.relics.slice(0, 6).map((r) => r.name).join(' · ') + (state.relics.length > 6 ? ' · +' + (state.relics.length - 6) + ' more' : '');
  wrap(c, relicNames, x + w / 2, 238, w, 11, DIM, 14);
  // mini map: the branching rooms, always visible
  text(c, 'MAP — ROOMS TO THE BOSS', x, 268, 13, '#ffd98a', 'left', true);
  panel(c, x, 274, w, 104, 'rgba(30,16,38,0.9)');
  const mx = (node) => x + 22 + node.col * 56 + (node.floor % 2) * 14;
  const my = (node) => 368 - node.floor * 11.5;
  c.strokeStyle = 'rgba(201,168,106,0.5)'; c.lineWidth = 1.3;
  for (const row of state.map) for (const n of row) for (const id of n.next) {
    const up = nodeById(state.map, id); if (!up) continue;
    c.beginPath(); c.moveTo(mx(n), my(n)); c.lineTo(mx(up), my(up)); c.stroke();
  }
  const current = nodeById(state.map, state.currentNode);
  for (const row of state.map) for (const n of row) {
    const kind = NODE_KINDS[n.kind];
    c.fillStyle = n.done ? '#4a3a4a' : kind.colour;
    c.beginPath(); c.arc(mx(n), my(n), n.kind === 'boss' ? 8 : 5.5, 0, 7); c.fill();
    if (current && current.next.includes(n.id)) { c.strokeStyle = '#fff2c4'; c.lineWidth = 2.4; c.stroke(); }
    if (n.id === state.currentNode) { c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.beginPath(); c.arc(mx(n), my(n), 9.5, 0, 7); c.stroke(); }
  }
  text(c, '⚔ fight  ☠ elite  ● shop  ♨ rest  👑 boss', x + w / 2, 392, 11.5, DIM, 'center');
  // deck viewer count + log
  text(c, 'DECK VIEWER — ' + state.deck.length + ' CARDS  (D)', x, 412, 13, '#ffd98a', 'left', true);
  const counts = {};
  for (const id of state.deck) counts[CARD_BY_ID[id].rarity] = (counts[CARD_BY_ID[id].rarity] || 0) + 1;
  text(c, Object.entries(counts).map(([k, v]) => RARITY[k].label + ' ' + v).join(' · '), x, 428, 11.5, DIM);
  state.log.slice(0, 3).forEach((line, i) => {
    c.font = '11px Georgia, serif'; c.fillStyle = i ? 'rgba(201,168,106,0.75)' : INK; c.textAlign = 'left';
    let s = line; while (c.measureText(s).width > w && s.length > 4) s = s.slice(0, -2);
    c.fillText((i ? '· ' : '▸ ') + s, x, 446 + i * 14);
  });
}

function drawCombat(c, state, t) {
  drawHall(c, state.act, t);
  drawHero(c, state, t);
  state.foes.forEach((foe, i) => drawFoe(c, foe, foeRect(i, state.foes.length), t, state.selected >= 0));
  panel(c, 300, 50, 150, 30);
  text(c, '⚔ ' + (nodeById(state.map, state.currentNode)?.name || 'The Stair'), 375, 70, 13.5, '#ffd98a', 'center', true);
  annotation(c, 330, 196, 'intent = next move, plan around it', 560, 88);
  annotation(c, 60, 252, 'block absorbs before HP', 240, 152);
  annotation(c, 716, 252, 'vulnerable = +50% damage', 730, 128);
  drawHand(c, state);
  annotation(c, 26, 322, 'energy refills each turn', 72, 358);
}

function drawMap(c, state, t) {
  drawHall(c, state.act, t);
  panel(c, 36, 54, 952, 40);
  text(c, ACTS[state.act].name.toUpperCase() + ' — CHOOSE A LIT ROOM', 512, 72, 19, '#ffd98a', 'center', true);
  text(c, state.message, 512, 89, 13, INK, 'center');
  const current = nodeById(state.map, state.currentNode);
  // edges
  for (const row of state.map) for (const n of row) for (const id of n.next) {
    const up = nodeById(state.map, id); if (!up) continue;
    const a = nodePos(n), b = nodePos(up), lit = current && n.id === current.id;
    c.strokeStyle = lit ? 'rgba(255,230,160,0.95)' : 'rgba(201,168,106,0.42)';
    c.lineWidth = lit ? 3.4 : 1.8; c.setLineDash(lit ? [] : [5, 6]);
    c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 12, b.x, b.y); c.stroke(); c.setLineDash([]);
  }
  for (const row of state.map) for (const n of row) {
    const p = nodePos(n), kind = NODE_KINDS[n.kind];
    const reachable = current && current.next.includes(n.id), here = n.id === state.currentNode;
    if (reachable) { const gl = c.createRadialGradient(p.x, p.y, 4, p.x, p.y, 52); gl.addColorStop(0, 'rgba(255,220,140,0.75)'); gl.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = gl; c.fillRect(p.x - 52, p.y - 52, 104, 104); }
    c.fillStyle = n.done ? 'rgba(52,38,56,0.92)' : 'rgba(24,12,30,0.94)';
    c.beginPath(); c.arc(p.x, p.y, n.kind === 'boss' ? 27 : 21, 0, 7); c.fill();
    c.strokeStyle = here ? '#ffffff' : reachable ? '#ffe9a8' : kind.colour; c.lineWidth = here || reachable ? 3.4 : 2.2; c.stroke();
    text(c, ICONS[kind.icon] || '✦', p.x, p.y + 7, n.kind === 'boss' ? 24 : 19, n.done ? DIM : kind.colour, 'center', true);
    text(c, n.name, p.x, p.y - 27, 11.5, here ? '#ffffff' : INK, 'center', true);
    text(c, kind.label + ' · F' + (n.floor + 1), p.x, p.y + 36, 10.5, kind.colour, 'center', true);
    if (here) { c.fillStyle='rgba(16,8,20,0.9)'; rr(c,p.x-52,p.y+40,104,17,8); c.fill(); text(c, 'YOU ARE HERE', p.x, p.y + 52.5, 10, '#fff2c4', 'center', true); }
  }
  annotation(c, 56, 300, 'branching rooms — no two runs alike', 180, 352);
  annotation(c, 700, 108, 'the BOSS room ends the run', 620, 132);
  annotation(c, 706, 404, 'rest heals 30% or forges +6 max HP', 820, 440);
}

function drawReward(c, state, t) {
  drawHall(c, state.act, t);
  panel(c, 36, 52, 952, 36);
  text(c, '★ VICTORY SPOILS — DRAFT 1 CARD FOR YOUR DECK (' + state.deck.length + ' → ' + (state.deck.length + 1) + ')', 512, 76, 18, '#ffd98a', 'center', true);
  state.rewards.forEach((id, i) => {
    const r = rewardRect(i);
    drawCard(c, CARD_BY_ID[id], r.x, r.y, r.w, r.h, {});
    text(c, 'press ' + (i + 1) + ' to draft', r.x + r.w / 2, r.y + r.h - 8, 12, '#7a5a34', 'center', true);
  });
  // shop strip beneath the draft: gold has somewhere to go
  panel(c, 60, 340, 904, 128);
  text(c, '● CINDER MARKET — ' + state.gold + ' gold · relic 120g · remove a card 75g · Brass Key −20%', 512, 366, 15, '#ffd98a', 'center', true);
  state.shop.forEach((item, i) => {
    const r = shopRect(i), card = CARD_BY_ID[item.id];
    c.fillStyle = item.sold ? 'rgba(40,32,44,0.9)' : 'rgba(52,30,40,0.95)'; rr(c, r.x, r.y, r.w, 58, 9); c.fill();
    c.strokeStyle = RARITY[card.rarity].frame; c.lineWidth = 2.4; c.stroke();
    text(c, (ICONS[card.icon] || '✦') + ' ' + card.name, r.x + r.w / 2, r.y + 24, 14.5, INK, 'center', true);
    text(c, card.cost + '⚡ · ' + RARITY[card.rarity].label + ' · ' + (item.sold ? 'SOLD' : item.price + ' gold'), r.x + r.w / 2, r.y + 44, 12.5, item.sold ? DIM : '#ffe9a8', 'center', true);
  });
  annotation(c, 120, 300, 'rare cards bend the whole run', 260, 250);
}

function drawShop(c, state, t) {
  drawHall(c, state.act, t);
  panel(c, 36, 52, 952, 40);
  text(c, '● CINDER MARKET — ' + state.gold + ' GOLD', 512, 72, 20, '#ffd98a', 'center', true);
  text(c, state.message, 512, 89, 13, INK, 'center');
  state.shop.forEach((item, i) => {
    const r = rewardRect(i);
    drawCard(c, CARD_BY_ID[item.id], r.x, r.y + 14, r.w, r.h, { price: item.price, sold: item.sold });
  });
  panel(c, 250, 356, 524, 96);
  text(c, 'Relic of the stair — 120 gold        Remove a card — 75 gold', 512, 392, 16, INK, 'center', true);
  text(c, 'Click a card to buy it. Press M to return to the map of rooms.', 512, 420, 14, DIM, 'center');
}
function drawRest(c, state, t) {
  drawHall(c, state.act, t); drawHero(c, state, t);
  panel(c, 330, 70, 560, 300);
  text(c, '♨ ' + (nodeById(state.map, state.currentNode)?.name || 'Rest').toUpperCase(), 610, 112, 24, '#ffd98a', 'center', true);
  wrap(c, state.message, 610, 142, 480, 15, INK, 20);
  for (const [i, title, body] of [[0, 'REST — heal 30%', 'Recover ' + Math.floor(state.maxHp * 0.3) + ' HP beside the ember shrine.'], [1, 'FORGE — +6 max HP', 'Hammer your resolve thinner and stronger.']]) {
    const x = 372 + i * 252;
    c.fillStyle = i ? 'rgba(90,58,20,0.9)' : 'rgba(30,80,52,0.9)'; rr(c, x, 196, 228, 118, 12); c.fill();
    c.strokeStyle = '#ffd98a'; c.lineWidth = 2.4; c.stroke();
    text(c, i ? '⚒' : '♥', x + 114, 238, 34, '#ffe9a8', 'center', true);
    text(c, title, x + 114, 268, 16, '#fff6e0', 'center', true);
    wrap(c, body, x + 114, 290, 200, 12.5, INK, 16);
  }
}
function drawResults(c, state, t) {
  drawHall(c, 2, t);
  const r = state.result || { won: false, score: state.score, act: state.act + 1, floor: state.floor, kills: state.kills, deck: state.deck.length, relics: state.relics.length, gold: state.gold, cardsPlayed: state.cardsPlayed };
  panel(c, 120, 58, 560, 372);
  text(c, r.won ? '👑 THE CINDER QUEEN FALLS' : '☠ THE STAIR KEEPS YOUR ASH', 400, 104, 25, r.won ? '#ffd98a' : '#ff9a8a', 'center', true);
  text(c, r.won ? 'Run complete — Wren walks out of the furnace dawn.' : 'The run ends here. The deck remembers.', 400, 130, 14.5, INK, 'center');
  const rows = [['FINAL SCORE', r.score], ['Act reached', r.act + ' / 3'], ['Floor reached', r.floor + ' / 8'], ['Foes turned to cinder', r.kills], ['Cards in final deck', r.deck], ['Relics carried', r.relics + ' / 18'], ['Gold unspent', r.gold], ['Cards played', r.cardsPlayed]];
  rows.forEach(([k, v], i) => {
    const y = 162 + i * 30;
    if (i % 2 === 0) { c.fillStyle = 'rgba(255,220,150,0.08)'; c.fillRect(150, y - 19, 500, 27); }
    text(c, k, 168, y, 15, DIM); text(c, String(v), 632, y, 16, '#ffe9a8', 'right', true);
  });
  text(c, 'Press R — a new seed, a new stair, a new deck.', 400, 416, 14.5, INK, 'center', true);
  // final deck + relics beside the score
  panel(c, 706, 58, 286, 372);
  text(c, 'FINAL DECK ×' + state.deck.length, 849, 86, 15, '#ffd98a', 'center', true);
  const names = [...new Set(state.deck)].slice(0, 12);
  names.forEach((id, i) => text(c, '· ' + CARD_BY_ID[id].name + ' ×' + state.deck.filter((d) => d === id).length, 726, 112 + i * 19, 12.5, INK));
  text(c, 'RELICS ×' + state.relics.length, 849, 352, 15, '#ffd98a', 'center', true);
  wrap(c, state.relics.map((x) => x.name).join(' · '), 849, 374, 256, 11.5, DIM, 15);
}
function drawDeckOverlay(c, state) {
  c.fillStyle = 'rgba(8,4,12,0.88)'; c.fillRect(0, 44, HUD_X, H - 44);
  text(c, 'DECK VIEWER — ' + state.deck.length + ' CARDS (click or D to close)', 512, 76, 20, '#ffd98a', 'center', true);
  const counts = {};
  for (const id of state.deck) counts[id] = (counts[id] || 0) + 1;
  Object.entries(counts).slice(0, 24).forEach(([id, n], i) => {
    const card = CARD_BY_ID[id], x = 56 + (i % 4) * 238, y = 96 + Math.floor(i / 4) * 58;
    c.fillStyle = 'rgba(40,22,44,0.95)'; rr(c, x, y, 224, 50, 9); c.fill();
    c.strokeStyle = RARITY[card.rarity].frame; c.lineWidth = 2.2; c.stroke();
    text(c, card.cost + '⚡ ' + card.name + ' ×' + n, x + 12, y + 22, 14, INK, 'left', true);
    text(c, RARITY[card.rarity].label + ' ' + card.kind + ' — ' + card.text, x + 12, y + 40, 11, DIM);
  });
}

export function draw(c, state, t) {
  c.save();
  if (state.shake > 0) { c.translate((Math.sin(t * 90) * state.shake) / 2, Math.cos(t * 80) * state.shake / 3); }
  if (state.screen === 'map') drawMap(c, state, t);
  else if (state.screen === 'reward') drawReward(c, state, t);
  else if (state.screen === 'shop') drawShop(c, state, t);
  else if (state.screen === 'rest') drawRest(c, state, t);
  else if (state.screen === 'results') drawResults(c, state, t);
  else drawCombat(c, state, t);
  // message ribbon above the hand / below the scene
  if (state.screen === 'combat') {
    panel(c, 300, 302, 560, 30, 'rgba(16,8,20,0.88)');
    text(c, state.message, 580, 322, 13.5, '#ffe9a8', 'center', true);
  }
  drawHud(c, state);
  drawTopBar(c, state);
  if (state.showDeck) drawDeckOverlay(c, state);
  for (const f of state.floaters) {
    c.globalAlpha = Math.max(0, f.life);
    text(c, f.text, f.x, f.y - (1 - f.life) * 44, 21, f.colour, 'center', true);
  }
  c.globalAlpha = 1;
  c.restore();
}
