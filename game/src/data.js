// CINDERWAKE catalogue: every card, relic, foe and room is named here.
// 36 cards, 18 relics, 15 foes, 3 acts. Rarity drives reward odds and frame colour.
export const RARITY = {
  starter: { label: 'Starter', frame: '#8a7a5c', glow: '#d8c49a' },
  common: { label: 'Common', frame: '#5f7d8c', glow: '#bfe3f2' },
  uncommon: { label: 'Uncommon', frame: '#3f8c5a', glow: '#b8f2c9' },
  rare: { label: 'Rare', frame: '#b8862e', glow: '#ffe9a8' },
  curse: { label: 'Curse', frame: '#7a2e4a', glow: '#ffb8d0' },
};

// kind: attack | skill | power. dmg/block/draw/energy/strength/vuln/weak/heal are resolved in game.js.
export const CARDS = [
  { id: 'ember-strike', name: 'Ember Strike', cost: 1, rarity: 'starter', kind: 'attack', icon: 'flame', dmg: 7, text: 'Deal 7 damage.' },
  { id: 'ash-guard', name: 'Ash Guard', cost: 1, rarity: 'starter', kind: 'skill', icon: 'shield', block: 6, text: 'Gain 6 Block.' },
  { id: 'kindle', name: 'Kindle', cost: 0, rarity: 'common', kind: 'skill', icon: 'spark', draw: 1, energy: 1, text: 'Draw 1. Gain 1 Energy.' },
  { id: 'cinder-jab', name: 'Cinder Jab', cost: 0, rarity: 'common', kind: 'attack', icon: 'dagger', dmg: 4, text: 'Deal 4 damage.' },
  { id: 'smoke-veil', name: 'Smoke Veil', cost: 1, rarity: 'common', kind: 'skill', icon: 'smoke', block: 8, weak: 1, text: 'Gain 8 Block. Apply 1 Weak.' },
  { id: 'coal-heart', name: 'Coal Heart', cost: 1, rarity: 'common', kind: 'power', icon: 'heart', strength: 1, text: 'Gain 1 Strength.' },
  { id: 'brand', name: 'Brand the Foe', cost: 1, rarity: 'common', kind: 'attack', icon: 'brand', dmg: 5, vuln: 2, text: 'Deal 5. Apply 2 Vulnerable.' },
  { id: 'soot-step', name: 'Soot Step', cost: 1, rarity: 'common', kind: 'skill', icon: 'boot', block: 5, draw: 1, text: 'Gain 5 Block. Draw 1.' },
  { id: 'forge-blow', name: 'Forge Blow', cost: 2, rarity: 'common', kind: 'attack', icon: 'hammer', dmg: 14, text: 'Deal 14 damage.' },
  { id: 'iron-ribs', name: 'Iron Ribs', cost: 2, rarity: 'common', kind: 'skill', icon: 'ribs', block: 15, text: 'Gain 15 Block.' },
  { id: 'spark-shower', name: 'Spark Shower', cost: 1, rarity: 'uncommon', kind: 'attack', icon: 'shower', dmg: 5, hits: 2, text: 'Deal 5 damage twice.' },
  { id: 'bellows', name: 'Bellows Breath', cost: 1, rarity: 'uncommon', kind: 'skill', icon: 'bellows', energy: 2, text: 'Gain 2 Energy. Exhaust.' },
  { id: 'slag-armour', name: 'Slag Armour', cost: 2, rarity: 'uncommon', kind: 'power', icon: 'armour', block: 10, strength: 1, text: 'Gain 10 Block, 1 Strength.' },
  { id: 'wildfire', name: 'Wildfire Arc', cost: 2, rarity: 'uncommon', kind: 'attack', icon: 'arc', dmg: 11, all: true, text: 'Deal 11 to ALL foes.' },
  { id: 'second-wind', name: 'Second Wind', cost: 1, rarity: 'uncommon', kind: 'skill', icon: 'wind', heal: 6, draw: 1, text: 'Heal 6. Draw 1.' },
  { id: 'glass-dagger', name: 'Glass Dagger', cost: 1, rarity: 'uncommon', kind: 'attack', icon: 'glass', dmg: 12, text: 'Deal 12. Exhaust.' },
  { id: 'twin-furnace', name: 'Twin Furnace', cost: 2, rarity: 'uncommon', kind: 'attack', icon: 'twin', dmg: 8, hits: 2, text: 'Deal 8 damage twice.' },
  { id: 'cracked-bell', name: 'Cracked Bell', cost: 1, rarity: 'uncommon', kind: 'skill', icon: 'bell', weak: 2, vuln: 1, draw: 1, text: '2 Weak, 1 Vulnerable. Draw 1.' },
  { id: 'ember-wall', name: 'Ember Wall', cost: 2, rarity: 'uncommon', kind: 'skill', icon: 'wall', block: 18, text: 'Gain 18 Block.' },
  { id: 'stoke', name: 'Stoke the Core', cost: 1, rarity: 'uncommon', kind: 'power', icon: 'core', strength: 2, text: 'Gain 2 Strength.' },
  { id: 'phoenix-pact', name: 'Phoenix Pact', cost: 3, rarity: 'rare', kind: 'power', icon: 'phoenix', heal: 12, strength: 2, text: 'Heal 12. Gain 2 Strength.' },
  { id: 'meteor-choir', name: 'Meteor Choir', cost: 3, rarity: 'rare', kind: 'attack', icon: 'meteor', dmg: 24, all: true, text: 'Deal 24 to ALL foes.' },
  { id: 'crown-of-coals', name: 'Crown of Coals', cost: 2, rarity: 'rare', kind: 'power', icon: 'crown', strength: 3, text: 'Gain 3 Strength.' },
  { id: 'time-ash', name: 'Time in Ash', cost: 2, rarity: 'rare', kind: 'skill', icon: 'hourglass', draw: 3, energy: 1, text: 'Draw 3. Gain 1 Energy.' },
  { id: 'executioner', name: 'Executioner', cost: 2, rarity: 'rare', kind: 'attack', icon: 'axe', dmg: 18, vuln: 2, text: 'Deal 18. Apply 2 Vulnerable.' },
  { id: 'aegis-dawn', name: 'Aegis of Dawn', cost: 2, rarity: 'rare', kind: 'skill', icon: 'aegis', block: 24, draw: 1, text: 'Gain 24 Block. Draw 1.' },
  { id: 'heart-of-spire', name: 'Heart of the Spire', cost: 3, rarity: 'rare', kind: 'attack', icon: 'spire', dmg: 16, hits: 2, text: 'Deal 16 damage twice.' },
  { id: 'borrowed-flame', name: 'Borrowed Flame', cost: 0, rarity: 'rare', kind: 'skill', icon: 'borrow', energy: 2, draw: 2, text: 'Gain 2 Energy. Draw 2. Exhaust.' },
  { id: 'rusted-nail', name: 'Rusted Nail', cost: 1, rarity: 'common', kind: 'attack', icon: 'nail', dmg: 9, text: 'Deal 9 damage.' },
  { id: 'tar-cloak', name: 'Tar Cloak', cost: 1, rarity: 'common', kind: 'skill', icon: 'cloak', block: 7, weak: 1, text: 'Gain 7 Block. 1 Weak.' },
  { id: 'choir-knife', name: 'Choir Knife', cost: 1, rarity: 'uncommon', kind: 'attack', icon: 'knife', dmg: 6, draw: 1, text: 'Deal 6. Draw 1.' },
  { id: 'anvil-drop', name: 'Anvil Drop', cost: 3, rarity: 'uncommon', kind: 'attack', icon: 'anvil', dmg: 28, text: 'Deal 28 damage.' },
  { id: 'ember-saint', name: 'Ember Saint', cost: 2, rarity: 'rare', kind: 'skill', icon: 'saint', heal: 10, block: 10, text: 'Heal 10. Gain 10 Block.' },
  { id: 'doubt', name: 'Doubt', cost: 1, rarity: 'curse', kind: 'skill', icon: 'doubt', weak: 1, text: 'Curse. Apply 1 Weak to yourself.' },
  { id: 'regret', name: 'Regret', cost: 2, rarity: 'curse', kind: 'skill', icon: 'regret', text: 'Curse. Unplayable weight.' },
  { id: 'last-lantern', name: 'Last Lantern', cost: 1, rarity: 'rare', kind: 'power', icon: 'lantern', draw: 2, block: 8, text: 'Draw 2. Gain 8 Block.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export const RELICS = [
  { id: 'warm-coin', name: 'Warm Coin', icon: 'coin', text: '+25 gold now' },
  { id: 'ashen-anklet', name: 'Ashen Anklet', icon: 'anklet', text: 'Draw +1 turn 1' },
  { id: 'iron-lung', name: 'Iron Lung', icon: 'lung', text: '+1 Energy turn 1' },
  { id: 'soot-pearl', name: 'Soot Pearl', icon: 'pearl', text: 'Heal 3 after combat' },
  { id: 'cracked-mirror', name: 'Cracked Mirror', icon: 'mirror', text: 'Start with 8 Block' },
  { id: 'ember-seed', name: 'Ember Seed', icon: 'seed', text: '+1 Strength in elites' },
  { id: 'brass-key', name: 'Brass Key', icon: 'key', text: 'Shops 20% cheaper' },
  { id: 'widow-veil', name: 'Widow Veil', icon: 'veil', text: 'First hit halved' },
  { id: 'choir-bell', name: 'Choir Bell', icon: 'bell', text: 'Cards cost -1 once' },
  { id: 'slag-tooth', name: 'Slag Tooth', icon: 'tooth', text: 'Attacks +1 damage' },
  { id: 'paper-crown', name: 'Paper Crown', icon: 'crown', text: '+10 max HP' },
  { id: 'tide-lantern', name: 'Tide Lantern', icon: 'lantern', text: 'See foe intents +1' },
  { id: 'grave-salt', name: 'Grave Salt', icon: 'salt', text: 'Curses exhaust' },
  { id: 'furnace-heart', name: 'Furnace Heart', icon: 'heart', text: '+1 Energy every 3rd turn' },
  { id: 'moth-compass', name: 'Moth Compass', icon: 'compass', text: 'Map reveals elites' },
  { id: 'glass-eye', name: 'Glass Eye', icon: 'eye', text: 'Rewards: 4 choices' },
  { id: 'king-ash', name: 'King in Ash', icon: 'king', text: 'Bosses take +10%' },
  { id: 'phoenix-feather', name: 'Phoenix Feather', icon: 'feather', text: 'Revive once at 50%' },
];

export const FOES = [
  { id: 'soot-imp', name: 'Soot Imp', hp: 28, hue: 18, moves: [['attack', 6], ['attack', 8], ['buff', 2]] },
  { id: 'cinder-hound', name: 'Cinder Hound', hp: 34, hue: 8, moves: [['attack', 9], ['attack', 7], ['attack', 11]] },
  { id: 'ash-acolyte', name: 'Ash Acolyte', hp: 30, hue: 265, moves: [['debuff', 1], ['attack', 7], ['buff', 2]] },
  { id: 'slag-brute', name: 'Slag Brute', hp: 52, hue: 32, moves: [['attack', 12], ['block', 10], ['attack', 15]] },
  { id: 'moth-witch', name: 'Moth Witch', hp: 38, hue: 300, moves: [['debuff', 2], ['attack', 10], ['attack', 8]] },
  { id: 'iron-choir', name: 'Iron Choir', hp: 46, hue: 210, moves: [['block', 12], ['attack', 11], ['buff', 3]] },
  { id: 'grave-lantern', name: 'Grave Lantern', hp: 42, hue: 150, moves: [['attack', 10], ['debuff', 1], ['attack', 13]] },
  { id: 'tar-knight', name: 'Tar Knight', hp: 64, hue: 240, moves: [['attack', 14], ['block', 14], ['attack', 17]] },
  { id: 'ember-serpent', name: 'Ember Serpent', hp: 58, hue: 0, moves: [['attack', 13], ['attack', 9], ['buff', 3]] },
  { id: 'glass-regent', name: 'Glass Regent', hp: 72, hue: 190, moves: [['attack', 16], ['debuff', 2], ['attack', 19]] },
  { id: 'widow-engine', name: 'Widow Engine', hp: 88, hue: 330, moves: [['attack', 18], ['block', 18], ['attack', 22]] },
  { id: 'ashen-twin', name: 'Ashen Twin', hp: 55, hue: 45, moves: [['attack', 12], ['attack', 12], ['buff', 2]] },
  { id: 'bell-warden', name: 'Bell Warden', hp: 96, hue: 55, moves: [['attack', 20], ['debuff', 2], ['attack', 24]] },
  { id: 'moth-king', name: 'The Moth King', hp: 150, hue: 285, boss: true, moves: [['attack', 21], ['buff', 4], ['attack', 27], ['debuff', 2]] },
  { id: 'cinder-queen', name: 'Cinder Queen', hp: 190, hue: 350, boss: true, moves: [['attack', 24], ['attack', 18], ['buff', 5], ['attack', 32]] },
];

export const ACTS = [
  { name: 'Act I — The Ashen Stair', rooms: ['Soot Gate', 'Ember Chapel', 'Cinder Market', 'Hound Kennels', 'Ash Rest', 'Slag Vault', 'Moth Shrine', 'Bell Landing'] },
  { name: 'Act II — The Glass Furnace', rooms: ['Glass Atrium', 'Tar Barracks', 'Choir Loft', 'Serpent Pit', 'Lantern Rest', 'Regent Gallery', 'Engine Yard', 'Widow Door'] },
  { name: 'Act III — The Crown of Coals', rooms: ['Coal Throne Steps', 'Twin Gallery', 'Warden Bell', 'Queen Antechamber', 'Last Rest', 'Phoenix Vault', 'Crown Market', 'The Cinder Throne'] },
];
export const NODE_KINDS = {
  fight: { label: 'Fight', icon: 'swords', colour: '#e07a4a' },
  elite: { label: 'ELITE', icon: 'skull', colour: '#e04a6a' },
  shop: { label: 'Shop', icon: 'coin', colour: '#e8c85a' },
  rest: { label: 'Rest', icon: 'flame', colour: '#6ad08c' },
  event: { label: 'Event', icon: 'eye', colour: '#9a7ae0' },
  boss: { label: 'BOSS', icon: 'crown', colour: '#ff4a4a' },
};
export const STARTER_DECK = ['ember-strike', 'ember-strike', 'ember-strike', 'ember-strike', 'ash-guard', 'ash-guard', 'ash-guard', 'ash-guard', 'kindle', 'brand'];
