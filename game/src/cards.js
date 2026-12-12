// Every card Wick can carry. Effects are plain data; combat.js interprets them.
// fx fields: dmg, hits, block, draw, energy, vuln, weak, scorch, kindle, heal,
// all (hits every foe), exhaust (burns after use), frailSelf, power (a lasting rule).
const C = (id, name, cost, type, rarity, icon, flavor, fx, up) =>
  ({ id, name, cost, type, rarity, icon, flavor, fx, up });

export const CARDS = [
  C('spark', 'Spark Jab', 1, 'attack', 'starter', '✦', 'A quick tongue of flame.', { dmg: 6 }, { dmg: 9 }),
  C('guard', 'Lantern Guard', 1, 'skill', 'starter', '🛡', 'Hold the light between you and it.', { block: 5 }, { block: 8 }),
  C('oil', 'Oil the Wick', 0, 'skill', 'starter', '🫙', 'Brighter, for a breath.', { energy: 1, exhaust: true }, { energy: 1, draw: 1, exhaust: true }),
  C('flare', 'Flare Burst', 2, 'attack', 'common', '💥', 'The dark flinches first.', { dmg: 11 }, { dmg: 15 }),
  C('twin', 'Twin Candles', 1, 'attack', 'common', '🕯', 'Two flames, one promise.', { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }),
  C('sweep', 'Ash Sweep', 1, 'attack', 'common', '🌪', 'Sweep the whole stair.', { dmg: 5, all: true }, { dmg: 7, all: true }),
  C('soot', 'Soot in the Eyes', 1, 'skill', 'common', '🌫', 'It cannot aim at what it cannot see.', { weak: 2 }, { weak: 3 }),
  C('tar', 'Tar Pitch', 1, 'skill', 'common', '🖤', 'Sticky, and it burns beautifully.', { vuln: 2 }, { vuln: 3 }),
  C('kindle', 'Kindling', 1, 'power', 'common', '🔥', 'Feed the flame; it feeds you back.', { kindle: 1 }, { kindle: 2 }),
  C('brace', 'Iron Shutter', 1, 'skill', 'common', '🚪', 'Close the lantern. Weather it.', { block: 8 }, { block: 11 }),
  C('read', 'Read the Draft', 1, 'skill', 'common', '🍃', 'Air moves before trouble does.', { draw: 2 }, { draw: 3 }),
  C('ember', 'Ember Kiss', 1, 'attack', 'common', '🧡', 'It keeps burning after you leave.', { dmg: 4, scorch: 3 }, { dmg: 5, scorch: 5 }),
  C('bell', 'Toll the Bell', 2, 'attack', 'uncommon', '🔔', 'The tower answers, loudly.', { dmg: 9, vuln: 1, all: true }, { dmg: 12, vuln: 2, all: true }),
  C('mirror', 'Mirror Shard', 1, 'skill', 'uncommon', '🪞', 'Show it its own dark.', { block: 6, draw: 1 }, { block: 9, draw: 1 }),
  C('gale', 'Gale Draft', 0, 'skill', 'uncommon', '💨', 'A helpful wind, briefly.', { draw: 1, energy: 1, exhaust: true }, { draw: 2, energy: 1, exhaust: true }),
  C('pyre', 'Pyre Stack', 2, 'attack', 'uncommon', '🏮', 'Build it high. Light it once.', { dmg: 7, scorch: 6 }, { dmg: 9, scorch: 9 }),
  C('mantle', 'Mantle of Moths', 2, 'power', 'uncommon', '🦋', 'They gather. They shield.', { power: { blockPerTurn: 4 } }, { power: { blockPerTurn: 6 } }),
  C('second', 'Second Wick', 2, 'power', 'uncommon', '♨', 'One flame is a candle. Two is a plan.', { power: { drawPerTurn: 1 } }, { power: { drawPerTurn: 1, energyPerTurn: 1 } }),
  C('leech', 'Warmth Thief', 1, 'attack', 'uncommon', '🩸', 'Borrow its heat. Keep the change.', { dmg: 7, heal: 3 }, { dmg: 9, heal: 5 }),
  C('glass', 'Glassblower', 1, 'skill', 'uncommon', '🔮', 'A wall you can see through.', { block: 4, kindle: 1 }, { block: 6, kindle: 1, draw: 1 }),
  C('nova', 'Lantern Nova', 3, 'attack', 'rare', '☀', 'For one heartbeat, noon.', { dmg: 14, all: true, exhaust: true }, { dmg: 19, all: true, exhaust: true }),
  C('heart', 'Heart of the Tower', 3, 'power', 'rare', '💛', 'The old light remembers you.', { power: { blockPerTurn: 3, drawPerTurn: 1, kindlePerTurn: 1 } }, { cost: 2, power: { blockPerTurn: 3, drawPerTurn: 1, kindlePerTurn: 1 } }),
  C('execution', 'Last Light', 2, 'attack', 'rare', '🌅', 'Spend the dark itself.', { dmg: 16, exhaust: true }, { dmg: 22, exhaust: true }),
  C('phoenix', 'Phoenix Oil', 1, 'skill', 'rare', '🐦‍🔥', 'Burn, then come back brighter.', { heal: 8, exhaust: true }, { heal: 13, exhaust: true }),
  C('storm', 'Cinder Storm', 2, 'attack', 'rare', '🌋', 'Every spark finds a home.', { dmg: 3, hits: 4 }, { dmg: 4, hits: 4 }),
  C('anchor', 'Anchor Chain', 1, 'skill', 'common', '⚓', 'Hold fast. Nothing moves you.', { block: 7, weak: 1 }, { block: 10, weak: 1 }),
  C('whisper', 'Whisper Wick', 0, 'attack', 'uncommon', '🕊', 'Quiet. Precise. Gone.', { dmg: 3, draw: 1 }, { dmg: 5, draw: 1 }),
  C('flood', 'Floodgate', 2, 'skill', 'uncommon', '🌊', 'Let the tide do the pushing.', { block: 10, energy: 1 }, { block: 14, energy: 1 }),
];

export const cardById = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// A card in a deck: which definition, whether upgraded, and a stable instance id.
let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, upgraded };
}
export function fxOf(card) {
  const def = cardById[card.id];
  return card.upgraded && def.up ? { ...def.fx, ...def.up } : def.fx;
}
export function costOf(card) {
  const def = cardById[card.id];
  return card.upgraded && def.up && def.up.cost !== undefined ? def.up.cost : def.cost;
}

// Human rules text, built from the numbers so upgrades never lie.
export function cardText(card) {
  const def = cardById[card.id];
  const fx = fxOf(card);
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits > 1 ? ` × ${fx.hits}` : ''} damage${fx.all ? ' to ALL foes' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Exposed${fx.all ? ' to ALL' : ''} (takes +50% damage).`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Dimmed (deals −25% damage).`);
  if (fx.scorch) parts.push(`Apply ${fx.scorch} Scorch (burns each turn).`);
  if (fx.kindle) parts.push(`Gain ${fx.kindle} Kindle (+damage).`);
  if (fx.draw) parts.push(`Draw ${fx.draw}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.power) {
    const p = fx.power;
    if (p.blockPerTurn) parts.push(`Each turn: +${p.blockPerTurn} Block.`);
    if (p.drawPerTurn) parts.push(`Each turn: draw ${p.drawPerTurn}.`);
    if (p.energyPerTurn) parts.push(`Each turn: +${p.energyPerTurn} Energy.`);
    if (p.kindlePerTurn) parts.push(`Each turn: +${p.kindlePerTurn} Kindle.`);
  }
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ') || def.flavor;
}

export const STARTER_DECK = [
  'spark', 'spark', 'spark', 'spark', 'guard', 'guard', 'guard', 'guard', 'oil', 'ember',
];
export const rewardPool = (rarity) => CARDS.filter((c) => c.rarity === rarity);
