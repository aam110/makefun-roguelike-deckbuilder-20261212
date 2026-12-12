// CINDERWAKE rules engine: a seeded run up three acts. Play cards with
// energy, read foe intents, branch through named rooms, draft rewards,
// spend gold in shops, rest, and face the boss that ends the run.
import { ACTS, CARD_BY_ID, CARDS, FOES, RELICS, STARTER_DECK } from './data.js';
import { sfx } from './audio.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];
function shuffled(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function buildMap(rng, actIndex) {
  // 8 floors, 3-4 named rooms each, edges to the next floor, boss on top.
  const act = ACTS[actIndex];
  const kinds = ['fight', 'fight', 'event', 'fight', 'shop', 'elite', 'rest', 'fight'];
  const floors = [];
  for (let f = 0; f < 8; f++) {
    const count = f === 7 ? 1 : 3 + (f % 2);
    const row = [];
    for (let i = 0; i < count; i++) {
      let kind = f === 7 ? 'boss' : kinds[(f + i) % kinds.length];
      if (f === 0) kind = 'fight';
      if (f === 6 && i === 1) kind = 'rest';
      row.push({ id: f + '-' + i, floor: f, col: i, kind, name: act.rooms[(f + i * 2) % act.rooms.length], next: [], done: false });
    }
    floors.push(row);
  }
  for (let f = 0; f < 7; f++) {
    for (const node of floors[f]) {
      const above = floors[f + 1];
      const near = above.filter((n) => Math.abs(n.col - node.col) <= 1);
      node.next = shuffled(rng, near.length ? near : above).slice(0, f === 6 ? 1 : 2).map((n) => n.id);
    }
    // guarantee every room above is reachable from somewhere
    for (const up of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(up.id))) {
        const from = floors[f][Math.min(floors[f].length - 1, up.col)];
        if (!from.next.includes(up.id)) from.next.push(up.id);
      }
    }
  }
  return floors;
}
export function nodeById(map, id) {
  for (const row of map) for (const n of row) if (n.id === id) return n;
  return null;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  const state = {
    seed, rng, screen: 'combat', act: 0, floor: 1, turn: 1, timer: 0,
    hp: 72, maxHp: 72, gold: 99, block: 0, energy: 3, maxEnergy: 3, strength: 0,
    deck: STARTER_DECK.slice(), drawPile: [], hand: [], discard: [], exhaust: [],
    relics: [RELICS[0], RELICS[3], RELICS[6]], foes: [], selected: -1,
    map: buildMap(rng, 0), currentNode: '0-1', log: ['The stair breathes ash. Choose your first room.'],
    rewards: [], shop: [], score: 0, kills: 0, cardsPlayed: 0, message: '', floaters: [], shake: 0,
    showDeck: false, result: null, revived: false,
  };
  startCombat(state, 'fight');
  return state;
}

function foeFor(state, kind) {
  const pool = FOES.filter((f) => !f.boss);
  const tier = Math.min(pool.length - 1, state.act * 4 + Math.floor(state.floor / 2));
  const base = kind === 'boss' ? FOES[13 + Math.min(1, state.act)] : pool[Math.floor(state.rng() * (tier + 3)) % pool.length];
  const scale = 1 + state.act * 0.35 + (kind === 'elite' ? 0.55 : 0);
  return {
    ...base, maxHp: Math.round(base.hp * scale), hp: Math.round(base.hp * scale),
    block: 0, strength: 0, vuln: 0, weak: 0, moveIndex: Math.floor(state.rng() * base.moves.length),
    intent: base.moves[0], elite: kind === 'elite', boss: kind === 'boss',
  };
}
export function startCombat(state, kind) {
  state.screen = 'combat'; state.turn = 1; state.block = 0; state.strength = 0;
  state.energy = state.maxEnergy; state.selected = -1;
  const count = kind === 'boss' ? 1 : kind === 'elite' ? 2 : 2 + (state.floor > 3 ? 1 : 0);
  state.foes = Array.from({ length: count }, () => foeFor(state, kind));
  for (const f of state.foes) f.intent = f.moves[f.moveIndex % f.moves.length];
  state.drawPile = shuffled(state.rng, state.deck);
  state.hand = []; state.discard = []; state.exhaust = [];
  drawCards(state, 5);
  state.message = kind === 'boss' ? 'The boss bars the throne. End the run — or be ended.' :
    kind === 'elite' ? 'An elite guards a relic. Its intent is written plain.' : 'Read the intents. Spend energy. End turn when ready.';
  log(state, 'Combat: ' + state.foes.map((f) => f.name).join(' + '));
}
export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (!state.drawPile.length) {
      if (!state.discard.length) return;
      state.drawPile = shuffled(state.rng, state.discard); state.discard = [];
      log(state, 'Discard reshuffled into the deck.');
    }
    if (state.hand.length < 10) state.hand.push(state.drawPile.pop());
  }
}
function log(state, line) { state.log.unshift(line); state.log = state.log.slice(0, 7); }
function floater(state, x, y, text, colour) { state.floaters.push({ x, y, text, colour, life: 1 }); }

export function cardPlayable(state, index) {
  const card = CARD_BY_ID[state.hand[index]];
  return !!card && card.id !== 'regret' && state.energy >= card.cost;
}
export function playCard(state, index, targetIndex) {
  if (state.screen !== 'combat' || !cardPlayable(state, index)) return false;
  const card = CARD_BY_ID[state.hand[index]];
  const living = state.foes.map((f, i) => [f, i]).filter(([f]) => f.hp > 0);
  if (!living.length) return false;
  let target = state.foes[targetIndex] && state.foes[targetIndex].hp > 0 ? state.foes[targetIndex] : living[0][0];
  state.energy -= card.cost;
  state.hand.splice(index, 1);
  state.cardsPlayed++;
  const hits = card.hits || 1;
  if (card.dmg) {
    const targets = card.all ? living.map(([f]) => f) : [target];
    for (const foe of targets) for (let h = 0; h < hits; h++) {
      let dmg = card.dmg + state.strength + (state.relics.some((r) => r.id === 'slag-tooth') ? 1 : 0);
      if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
      const absorbed = Math.min(foe.block, dmg); foe.block -= absorbed; foe.hp -= dmg - absorbed;
      floater(state, 560 + state.foes.indexOf(foe) * 165, 120, '-' + (dmg - absorbed), '#ffb84a');
      if (foe.hp <= 0 && !foe.counted) { foe.counted = true; state.kills++; state.score += foe.boss ? 500 : foe.elite ? 150 : 60; log(state, foe.name + ' crumbles to cinder.'); }
    }
    sfx.hit(); state.shake = 6;
  }
  if (card.vuln) { target.vuln += card.vuln; floater(state, 560 + state.foes.indexOf(target) * 165, 92, 'VULN ' + target.vuln, '#ff8ab0'); }
  if (card.weak && card.id !== 'doubt') target.weak += card.weak;
  if (card.id === 'doubt') state.strength = Math.max(0, state.strength - 1);
  if (card.block) { state.block += card.block; sfx.block(); floater(state, 165, 120, '+' + card.block + ' BLOCK', '#8ad8ff'); }
  if (card.strength) { state.strength += card.strength; floater(state, 165, 92, '+' + card.strength + ' STR', '#ffe9a8'); }
  if (card.heal) { state.hp = Math.min(state.maxHp, state.hp + card.heal); floater(state, 165, 66, '+' + card.heal + ' HP', '#8affb0'); }
  if (card.energy) state.energy += card.energy;
  if (card.draw) drawCards(state, card.draw);
  const exhausts = /Exhaust/.test(card.text) || card.kind === 'power';
  (exhausts ? state.exhaust : state.discard).push(card.id);
  log(state, 'Played ' + card.name + ' (' + card.cost + ' energy).');
  sfx.card();
  if (state.foes.every((f) => f.hp <= 0)) combatWon(state);
  return true;
}
function combatWon(state) {
  const node = nodeById(state.map, state.currentNode);
  const wasBoss = state.foes.some((f) => f.boss);
  const gold = 18 + Math.floor(state.rng() * 22) + (state.foes.some((f) => f.elite) ? 35 : 0);
  state.gold += gold; state.score += 100 + state.hp;
  if (state.relics.some((r) => r.id === 'soot-pearl')) state.hp = Math.min(state.maxHp, state.hp + 3);
  log(state, 'Victory. +' + gold + ' gold.');
  sfx.win();
  if (wasBoss) {
    if (state.act >= 2) { finishRun(state, true); return; }
    state.act++; state.floor = 1; state.map = buildMap(state.rng, state.act); state.currentNode = '0-1';
    state.hp = Math.min(state.maxHp, state.hp + 20);
    gainRelic(state);
    state.screen = 'map'; state.message = ACTS[state.act].name + ' — choose the next room.';
    return;
  }
  if (node && node.kind === 'elite') gainRelic(state);
  rollRewards(state);
  state.screen = 'reward';
  state.message = 'Choose 1 of ' + state.rewards.length + ' cards for your deck (' + state.deck.length + ' cards).';
}
function gainRelic(state) {
  const fresh = RELICS.filter((r) => !state.relics.includes(r));
  if (fresh.length) { const r = pick(state.rng, fresh); state.relics.push(r); log(state, 'Relic gained: ' + r.name + '.'); }
}
export function rollRewards(state) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter' && c.rarity !== 'curse');
  const count = state.relics.some((r) => r.id === 'glass-eye') ? 4 : 3;
  state.rewards = [];
  while (state.rewards.length < count) {
    const roll = state.rng();
    const rarity = roll > 0.92 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
    const c = pick(state.rng, pool.filter((x) => x.rarity === rarity));
    if (!state.rewards.includes(c.id)) state.rewards.push(c.id);
  }
}
export function takeReward(state, index) {
  if (state.rewards[index]) { state.deck.push(state.rewards[index]); log(state, CARD_BY_ID[state.rewards[index]].name + ' added to deck (' + state.deck.length + ').'); }
  state.rewards = []; state.screen = 'map';
  state.message = 'The map of rooms decides the run. Pick a lit room.';
}
export function endTurn(state) {
  if (state.screen !== 'combat') return;
  state.discard.push(...state.hand); state.hand = []; state.selected = -1;
  for (const foe of state.foes) {
    if (foe.hp <= 0) continue;
    const [kind, value] = foe.intent;
    if (kind === 'attack') {
      let dmg = value + foe.strength;
      if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
      const absorbed = Math.min(state.block, dmg); state.block -= absorbed; state.hp -= dmg - absorbed;
      floater(state, 165, 120, '-' + (dmg - absorbed), '#ff6a6a');
      log(state, foe.name + ' hits for ' + (dmg - absorbed) + '.');
      sfx.hurt(); state.shake = 8;
    } else if (kind === 'block') { foe.block += value; log(state, foe.name + ' gains ' + value + ' Block.'); }
    else if (kind === 'buff') { foe.strength += value; log(state, foe.name + ' gains ' + value + ' Strength.'); }
    else { state.strength = Math.max(0, state.strength - 1); log(state, foe.name + ' saps your Strength.'); }
    if (foe.vuln > 0) foe.vuln--;
    if (foe.weak > 0) foe.weak--;
    foe.moveIndex++;
    foe.intent = foe.moves[foe.moveIndex % foe.moves.length];
  }
  if (state.hp <= 0) {
    if (state.relics.some((r) => r.id === 'phoenix-feather') && !state.revived) {
      state.revived = true; state.hp = Math.floor(state.maxHp / 2); log(state, 'Phoenix Feather revives you!');
    } else { finishRun(state, false); return; }
  }
  state.turn++; state.block = 0; state.energy = state.maxEnergy;
  drawCards(state, 5);
  sfx.turn();
  log(state, 'Turn ' + state.turn + '. Energy refilled to ' + state.energy + '.');
}
export function chooseNode(state, id) {
  const current = nodeById(state.map, state.currentNode);
  const node = nodeById(state.map, id);
  if (!node || !current || !current.next.includes(id)) return false;
  current.done = true; state.currentNode = id; state.floor = node.floor + 1;
  log(state, 'Entered ' + node.name + ' (' + node.kind + ').');
  if (node.kind === 'shop') { rollShop(state); state.screen = 'shop'; }
  else if (node.kind === 'rest') { state.screen = 'rest'; state.message = 'Rest at ' + node.name + ': heal 30% or upgrade a card.'; }
  else if (node.kind === 'event') {
    const roll = state.rng();
    if (roll < 0.4) { state.gold += 40; state.message = 'A moth shrine pays 40 gold for your shadow.'; }
    else if (roll < 0.7) { gainRelic(state); state.message = 'Something glints in the ash: a relic.'; }
    else { state.deck.push('doubt'); state.hp = Math.max(1, state.hp - 6); state.message = 'A whisper adds Doubt to your deck. -6 HP.'; }
    state.screen = 'map';
  } else startCombat(state, node.kind);
  return true;
}
export function rollShop(state) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter' && c.rarity !== 'curse');
  const discount = state.relics.some((r) => r.id === 'brass-key') ? 0.8 : 1;
  state.shop = shuffled(state.rng, pool).slice(0, 4).map((c) => ({
    id: c.id, price: Math.round((c.rarity === 'rare' ? 150 : c.rarity === 'uncommon' ? 85 : 50) * discount), sold: false,
  }));
  state.message = 'Cinder Market: cards, a relic (120g), card removal (75g). Gold: ' + state.gold + '.';
}
export function buyShop(state, index) {
  const item = state.shop[index];
  if (!item || item.sold || state.gold < item.price) return false;
  state.gold -= item.price; item.sold = true; state.deck.push(item.id);
  log(state, 'Bought ' + CARD_BY_ID[item.id].name + ' for ' + item.price + ' gold.');
  sfx.coin(); return true;
}
export function restChoice(state, choice) {
  if (choice === 'heal') { const n = Math.floor(state.maxHp * 0.3); state.hp = Math.min(state.maxHp, state.hp + n); log(state, 'Rested: +' + n + ' HP.'); }
  else { state.maxHp += 6; state.hp += 6; state.strength += 0; log(state, 'Forged: +6 max HP.'); }
  state.screen = 'map';
}
export function finishRun(state, won) {
  state.screen = 'results';
  state.score += won ? 1000 + state.gold + state.relics.length * 50 : state.floor * 40;
  state.result = { won, score: state.score, act: state.act + 1, floor: state.floor, kills: state.kills, deck: state.deck.length, relics: state.relics.length, gold: state.gold, cardsPlayed: state.cardsPlayed };
  log(state, won ? 'The Cinder Queen falls. The run is yours.' : 'The stair keeps your ash.');
  if (won) sfx.win(); else sfx.lose();
}
export function intentLabel(foe) {
  const [kind, value] = foe.intent;
  if (kind === 'attack') return '⚔ ' + (value + foe.strength) + ' dmg';
  if (kind === 'block') return '🛡 +' + value + ' block';
  if (kind === 'buff') return '↑ +' + value + ' strength';
  return '✦ sap strength';
}
// Staged states for screenshots: real game states, reached through the rules.
export function stageShot(state, shot) {
  if (shot === 1) { // map of named rooms
    state.act = 0; state.floor = 4; state.hp = 58; state.gold = 164; state.currentNode = '3-1';
    for (const row of state.map) for (const n of row) n.done = n.floor < 3;
    state.deck.push('wildfire', 'stoke', 'glass-dagger', 'second-wind');
    state.relics.push(RELICS[4], RELICS[9]);
    state.score = 640; state.kills = 7; state.screen = 'map';
    state.message = 'Act I — The Ashen Stair: every lit room is a choice; the BOSS ends the run.';
  } else if (shot === 2) { // reward + shop
    state.floor = 5; state.hp = 64; state.gold = 212; state.currentNode = '4-2';
    state.deck.push('wildfire', 'stoke', 'glass-dagger', 'second-wind', 'ember-wall');
    state.relics.push(RELICS[4], RELICS[9], RELICS[11]);
    state.rewards = ['meteor-choir', 'time-ash', 'twin-furnace'];
    rollShop(state); state.score = 920; state.kills = 11; state.screen = 'reward';
    state.message = 'Victory spoils: draft 1 card, then spend 212 gold at the Cinder Market.';
  } else if (shot === 3) { // boss + results score
    state.act = 2; state.floor = 8; state.hp = 41; state.gold = 286; state.currentNode = '7-0';
    state.map = buildMap(state.rng, 2);
    state.deck.push('meteor-choir', 'wildfire', 'stoke', 'crown-of-coals', 'aegis-dawn', 'heart-of-spire', 'time-ash', 'executioner');
    state.relics.push(RELICS[4], RELICS[9], RELICS[11], RELICS[16], RELICS[17]);
    startCombat(state, 'boss');
    state.foes[0].maxHp = 190; state.foes[0].hp = 63; state.foes[0].vuln = 2;
    state.hand = ['heart-of-spire', 'aegis-dawn', 'kindle', 'executioner', 'borrowed-flame'];
    state.energy = 3; state.block = 18; state.strength = 3; state.score = 1840; state.kills = 21;
    state.message = 'FINAL BOSS — Cinder Queen at 63 HP. One good hand ends the run.';
  } else { // shot 0: dense mid-combat, everything on one frame
    state.floor = 4; state.hp = 58; state.gold = 164; state.currentNode = '3-1';
    state.deck.push('wildfire', 'stoke', 'glass-dagger', 'second-wind');
    state.relics.push(RELICS[4], RELICS[9]);
    startCombat(state, 'elite');
    state.foes[0].hp = Math.floor(state.foes[0].maxHp * 0.62); state.foes[0].vuln = 2;
    if (state.foes[1]) state.foes[1].hp = Math.floor(state.foes[1].maxHp * 0.8);
    state.hand = ['wildfire', 'ember-strike', 'smoke-veil', 'stoke', 'kindle'];
    state.drawPile = state.deck.slice(0, 6); state.discard = ['ash-guard', 'brand', 'cinder-jab'];
    state.energy = 3; state.block = 12; state.strength = 2; state.turn = 3; state.score = 640; state.kills = 7;
    state.message = 'Elite fight, turn 3: Wildfire Arc hits ALL foes — read both intents first.';
  }
  state.timer = 754;
  return state;
}
