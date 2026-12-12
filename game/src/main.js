// Emberwick game logic: run state, turn-based card combat, rooms, rewards.
// Rendering lives in render.js; this file owns every rule and every click.
import { CARDS, STARTER_DECK, cardById, costOf, fxOf, makeCard, rewardPool } from './cards.js';
import { encounterFor, foeById } from './foes.js';
import { POTIONS, RELICS, potionById, relicById } from './relics.js';
import { buildMap } from './map.js';
import { EVENTS } from './events.js';
import { makeRng, seedFromText } from './rng.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import * as view from './render.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let run = null;
let screen = 'title';
let returnScreen = 'map';
let foeUid = 1;
let pileView = null; // 'draw' | 'discard' | 'exhaust' while the pile inspector is open

function newRun(hard = false) {
  const seedText = params.get('seed') || String(Math.floor(Math.random() * 1e9));
  const rng = makeRng(seedFromText(seedText));
  run = {
    rng, seed: seedText, hard,
    hp: hard ? 62 : 72, maxHp: hard ? 62 : 72, gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], potions: ['tonic'],
    map: buildMap(rng), currentId: null, floor: 0, kills: 0,
    combat: null, reward: null, shop: null, event: null, pick: null,
    floaters: [], muted: isMuted(), startedAt: Date.now(), message: '',
  };
  pileView = null;
  screen = 'map';
}

function hasRelic(id) { return run.relics.includes(id); }
function relicSum(key) {
  return run.relics.reduce((sum, id) => sum + (relicById[id][key] || 0), 0);
}
function gainRelic(id) {
  if (!id || hasRelic(id)) return null;
  run.relics.push(id);
  const r = relicById[id];
  if (r.maxHp) { run.maxHp += r.maxHp; run.hp = Math.min(run.maxHp, run.hp + r.maxHp); }
  if (id === 'secondflask' && run.potions.length < 3) run.potions.push(run.rng.pick(POTIONS).id);
  return r;
}
function randomRelic() {
  const left = RELICS.filter((r) => !hasRelic(r.id));
  return left.length ? run.rng.pick(left).id : null;
}
function floater(x, y, text, cls = '') {
  const f = { x, y, text, cls, id: Math.random() };
  run.floaters.push(f);
  setTimeout(() => {
    run.floaters = run.floaters.filter((o) => o.id !== f.id);
    if (screen === 'combat') render();
  }, 1200);
}
const foeSpotX = (i, n) => ({ 1: [70], 2: [60, 83], 3: [52, 70, 88] }[n] || [70])[i];

/* ---------------- combat setup ---------------- */
function rollIntent(foe) {
  const def = foeById[foe.id];
  const total = def.moves.reduce((s, m) => s + m[2], 0);
  let roll = run.rng.next() * total;
  let move = def.moves[0];
  for (const m of def.moves) { roll -= m[2]; if (roll <= 0) { move = m; break; } }
  const scale = Math.floor(run.floor / 4) + (run.hard ? 1 : 0);
  const amount = move[0] === 'attack' ? move[1] + foe.kindle + scale : move[1];
  foe.intent = { kind: move[0], amount };
}

function startCombat(kind) {
  const ids = encounterFor(run.rng, run.floor, kind);
  const foes = ids.map((id) => {
    const def = foeById[id];
    const hp = Math.round((def.hp + run.floor * 2) * (run.hard ? 1.15 : 1));
    const foe = {
      uid: foeUid++, id, hp, maxHp: hp, block: 0,
      vuln: 0, weak: 0, scorch: 0, kindle: 0, intent: null, flash: false,
    };
    rollIntent(foe);
    return foe;
  });
  run.combat = {
    kind, foes, turn: 0, energy: 0, maxEnergy: 3,
    draw: run.rng.shuffle(run.deck.slice()), hand: [], discard: [], exhaust: [],
    block: 0, kindle: relicSum('startKindle'), dim: 0, powers: [],
    selectedUid: null, busy: false, heroFlash: false,
    log: kind === 'boss'
      ? 'She rises from the flooded stair. Read her intent. End this.'
      : 'Read their intents above their heads, then spend your Energy.',
  };
  run.combat.block = relicSum('startBlock');
  pileView = null;
  screen = 'combat';
  startPlayerTurn(true);
}

function drawCards(n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) {
      if (!c.discard.length) return;
      c.draw = run.rng.shuffle(c.discard);
      c.discard = [];
      c.log = 'Discard pile shuffled back into the draw pile.';
    }
    if (c.hand.length < 10) c.hand.push(c.draw.pop());
  }
}

function startPlayerTurn(first = false) {
  const c = run.combat;
  c.turn += 1;
  if (!first) c.block = 0;
  c.energy = c.maxEnergy
    + (first ? relicSum('firstEnergy') : 0)
    + c.powers.reduce((s, p) => s + (p.energyPerTurn || 0), 0);
  for (const p of c.powers) {
    if (p.blockPerTurn) c.block += p.blockPerTurn;
    if (p.kindlePerTurn) c.kindle += p.kindlePerTurn;
  }
  drawCards(5 + (first ? relicSum('firstDraw') : 0)
    + c.powers.reduce((s, p) => s + (p.drawPerTurn || 0), 0));
  if (c.dim > 0 && !first) c.dim -= 1;
  render();
}

/* ---------------- damage ---------------- */
function damageFoe(foe, raw, ignoreBlock = false) {
  if (foe.hp <= 0) return 0;
  let dmg = Math.max(0, Math.round(raw));
  if (!ignoreBlock && foe.block > 0) {
    const soaked = Math.min(foe.block, dmg);
    foe.block -= soaked; dmg -= soaked;
  }
  foe.hp -= dmg;
  foe.flash = true;
  setTimeout(() => { foe.flash = false; }, 420);
  const i = run.combat.foes.indexOf(foe);
  floater(foeSpotX(i, run.combat.foes.length), 30, dmg > 0 ? `−${dmg}` : 'Blocked!',
    dmg > 0 ? '' : 'block');
  if (foe.hp <= 0) { run.kills += 1; sfx.hit(); }
  return dmg;
}
function damageHero(raw) {
  const c = run.combat;
  let dmg = Math.max(0, Math.round(raw));
  if (c.block > 0) {
    const soaked = Math.min(c.block, dmg);
    c.block -= soaked; dmg -= soaked;
    if (soaked) floater(15, 34, `🛡 −${soaked}`, 'block');
  }
  if (dmg > 0) {
    run.hp -= dmg;
    c.heroFlash = true;
    setTimeout(() => { c.heroFlash = false; }, 420);
    floater(15, 27, `−${dmg} HP`, 'hurt');
    sfx.hurt();
  }
  return dmg;
}
function attackDamage(base, foe) {
  const c = run.combat;
  let dmg = base + c.kindle;
  if (c.dim > 0) dmg = Math.floor(dmg * 0.75);
  if (foe && foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return dmg;
}

/* ---------------- playing cards ---------------- */
function needsTarget(card) {
  const fx = fxOf(card);
  return !fx.all && (fx.dmg || fx.vuln || fx.weak || fx.scorch);
}
function tryPlay(uid) {
  const c = run.combat;
  if (!c || c.busy) return;
  const card = c.hand.find((h) => h.uid === uid);
  if (!card) return;
  if (costOf(card) > c.energy) {
    c.log = `Not enough Energy for ${cardById[card.id].name} (needs ${costOf(card)}, you have ${c.energy}).`;
    render(); return;
  }
  const alive = c.foes.filter((f) => f.hp > 0);
  if (needsTarget(card) && alive.length > 1) {
    c.selectedUid = c.selectedUid === uid ? null : uid;
    c.log = `Choose a target for ${cardById[card.id].name}.`;
    render(); return;
  }
  playCard(card, alive[0]);
}

function playCard(card, target) {
  const c = run.combat;
  const def = cardById[card.id];
  const fx = fxOf(card);
  c.energy -= costOf(card);
  c.hand = c.hand.filter((h) => h.uid !== card.uid);
  c.selectedUid = null;
  sfx.card();
  const targets = fx.all ? c.foes.filter((f) => f.hp > 0) : target ? [target] : [];
  if (fx.dmg) {
    for (const foe of targets) {
      for (let hit = 0; hit < (fx.hits || 1); hit++) {
        if (foe.hp > 0) damageFoe(foe, attackDamage(fx.dmg, foe));
      }
    }
    sfx.hit();
  }
  for (const foe of targets) {
    if (foe.hp <= 0) continue;
    if (fx.vuln) foe.vuln += fx.vuln;
    if (fx.weak) foe.weak += fx.weak;
    if (fx.scorch) foe.scorch += fx.scorch;
  }
  if (fx.block) { c.block += fx.block; floater(15, 34, `+${fx.block} Block`, 'block'); sfx.block(); }
  if (fx.kindle) c.kindle += fx.kindle;
  if (fx.energy) c.energy += fx.energy;
  if (fx.draw) drawCards(fx.draw);
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    floater(15, 27, `+${fx.heal} HP`, 'heal');
  }
  if (fx.power) c.powers.push({ name: def.name, ...fx.power });
  if (fx.exhaust || def.type === 'power') c.exhaust.push(card);
  else c.discard.push(card);
  c.log = `${def.name} played. ${c.energy} Energy left — `
    + (c.foes.every((f) => f.hp <= 0) ? 'the room is yours!' : 'keep going or end the turn.');
  render();
  checkCombatEnd();
}

function checkCombatEnd() {
  const c = run.combat;
  if (run.hp <= 0) { screen = 'over'; sfx.lose(); render(); return true; }
  if (c && c.foes.every((f) => f.hp <= 0)) {
    if (relicSum('healAfter')) {
      run.hp = Math.min(run.maxHp, run.hp + relicSum('healAfter'));
    }
    if (c.kind === 'boss') { screen = 'win'; sfx.win(); render(); return true; }
    makeReward(c.kind);
    sfx.coin();
    render();
    return true;
  }
  return false;
}

async function endTurn() {
  const c = run.combat;
  if (!c || c.busy) return;
  c.busy = true; c.selectedUid = null;
  c.discard.push(...c.hand); c.hand = [];
  sfx.turn();
  // Scorch burns before foes act — set it up, then guard while it works.
  for (const foe of c.foes) {
    if (foe.hp > 0 && foe.scorch > 0) {
      c.log = `Scorch burns ${foeById[foe.id].name} for ${foe.scorch}.`;
      damageFoe(foe, foe.scorch, true);
      foe.scorch = Math.max(0, foe.scorch - 1);
      render(); await sleep(520);
    }
  }
  if (checkCombatEnd()) return;
  for (const foe of c.foes) {
    if (foe.hp <= 0) continue;
    const def = foeById[foe.id];
    const intent = foe.intent;
    if (intent.kind === 'attack') {
      let dmg = intent.amount;
      if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
      c.log = `${def.name} attacks for ${dmg}${foe.weak > 0 ? ' (dimmed!)' : ''}.`;
      const dealt = damageHero(dmg);
      if (dealt >= 0 && relicSum('thorns') && foe.hp > 0) {
        damageFoe(foe, relicSum('thorns'), true);
      }
    } else if (intent.kind === 'guard') {
      foe.block += intent.amount;
      c.log = `${def.name} guards itself (+${intent.amount} Block).`;
      sfx.block();
    } else if (intent.kind === 'buff') {
      foe.kindle += intent.amount;
      c.log = `${def.name} kindles itself — its hits now hurt more.`;
    } else {
      c.dim += intent.amount;
      c.log = `${def.name} dims your lantern — your attacks weaken.`;
    }
    if (foe.vuln > 0) foe.vuln -= 1;
    if (foe.weak > 0) foe.weak -= 1;
    rollIntent(foe);
    render();
    if (checkCombatEnd()) return;
    await sleep(620);
  }
  c.busy = false;
  c.log = `Turn ${c.turn + 1}. New intents above their heads — plan around them.`;
  startPlayerTurn();
}

function usePotion(slot) {
  const c = run.combat;
  const id = run.potions[slot];
  if (!id || !c || c.busy) return;
  const p = potionById[id];
  run.potions.splice(slot, 1);
  if (p.heal) {
    const amount = p.heal + relicSum('potionBoost');
    run.hp = Math.min(run.maxHp, run.hp + amount);
    floater(15, 27, `+${amount} HP`, 'heal');
  }
  if (p.dmgAll) for (const foe of c.foes) if (foe.hp > 0) damageFoe(foe, p.dmgAll);
  if (p.energy) c.energy += p.energy;
  if (p.draw) drawCards(p.draw);
  if (p.block) c.block += p.block;
  c.log = `${p.name} used.`;
  sfx.coin();
  render();
  checkCombatEnd();
}

/* ---------------- rewards & rooms ---------------- */
function rollCardChoices(n = 3) {
  const out = [];
  const seen = new Set();
  while (out.length < n) {
    const roll = run.rng.next();
    const rarity = roll < 0.08 ? 'rare' : roll < 0.38 ? 'uncommon' : 'common';
    const def = run.rng.pick(rewardPool(rarity));
    if (seen.has(def.id)) continue;
    seen.add(def.id);
    out.push(makeCard(def.id));
  }
  return out;
}
function makeReward(kind) {
  const base = kind === 'elite' ? run.rng.int(38, 55) : run.rng.int(14, 26);
  const gold = Math.round(base * (1 + relicSum('goldBonus')));
  run.gold += gold;
  const relic = kind === 'elite' ? gainRelic(randomRelic()) : null;
  let potion = null;
  if (run.potions.length < 3 && run.rng.chance(kind === 'elite' ? 0.5 : 0.28)) {
    potion = run.rng.pick(POTIONS).id;
    run.potions.push(potion);
  }
  run.reward = { gold, cards: rollCardChoices(), relic: relic ? relic.id : null, potion };
  screen = 'reward';
}

function enterNode(nodeId) {
  const node = run.map.byId[nodeId];
  if (!node) return;
  run.currentId = nodeId;
  run.floor = node.floor;
  node.done = true;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type);
  } else if (node.type === 'rest') screen = 'rest';
  else if (node.type === 'shop') { makeShop(); screen = 'shop'; }
  else if (node.type === 'treasure') {
    const relic = gainRelic(randomRelic());
    run.message = relic
      ? `🎁 In the cache: <b>${relic.icon} ${view.esc(relic.name)}</b> — ${view.esc(relic.text)}`
      : '🎁 The cache holds 60 gold.';
    if (!relic) run.gold += 60;
    screen = 'message';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS);
    screen = 'event';
  }
  render();
}

function makeShop() {
  run.shop = {
    cards: rollCardChoices().map((card) => ({
      card, sold: false,
      price: { common: 45, uncommon: 70, rare: 110 }[cardById[card.id].rarity] + run.rng.int(-5, 10),
    })),
    relic: randomRelic() ? { id: randomRelic(), price: 150, sold: false } : null,
    potion: { id: run.rng.pick(POTIONS).id, price: 40, sold: false },
    removePrice: 75,
  };
  if (run.shop.relic && hasRelic(run.shop.relic.id)) run.shop.relic = null;
}

function applyEventFx(fx) {
  const notes = [];
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`Healed ${fx.heal} HP.`); }
  if (fx.hurt) { run.hp -= fx.hurt; notes.push(`Lost ${fx.hurt} HP.`); }
  if (fx.gold) {
    run.gold = Math.max(0, run.gold + fx.gold);
    notes.push(fx.gold > 0 ? `Gained ${fx.gold} gold.` : `Paid ${-fx.gold} gold.`);
  }
  if (fx.card) {
    const def = run.rng.pick(rewardPool(fx.card));
    run.deck.push(makeCard(def.id));
    notes.push(`Added <b>${view.esc(def.name)}</b> to your deck.`);
  }
  if (fx.relic) {
    const relic = gainRelic(randomRelic());
    notes.push(relic ? `Gained relic <b>${relic.icon} ${view.esc(relic.name)}</b>.` : 'Gained 50 gold instead.');
    if (!relic) run.gold += 50;
  }
  if (fx.upgradeRandom) {
    const plain = run.deck.filter((c) => !c.upgraded);
    if (plain.length) {
      const card = run.rng.pick(plain);
      card.upgraded = true;
      notes.push(`Upgraded <b>${view.esc(cardById[card.id].name)}</b>.`);
    }
  }
  return notes;
}

/* ---------------- rendering ---------------- */
function render() {
  let html = '';
  if (screen === 'title') html = view.titleHtml(run ? run.seed : params.get('seed') || 'ember');
  else if (screen === 'map') html = view.mapHtml(run);
  else if (screen === 'combat') html = view.combatHtml(run);
  else if (screen === 'reward') html = view.rewardHtml(run);
  else if (screen === 'shop') html = view.shopHtml(run);
  else if (screen === 'rest') html = view.restHtml(run);
  else if (screen === 'event') html = view.eventHtml(run);
  else if (screen === 'deck') html = view.deckHtml(run);
  else if (screen === 'pick') {
    html = view.pickCardHtml(run, run.pick.title, run.pick.lead, run.pick.action);
  } else if (screen === 'message') {
    html = view.panelHtml(run, `<h2>✦</h2><p class="lead">${run.message}</p>
      <button class="bigbtn" data-action="leave">Back to the road</button>`);
  } else if (screen === 'win') html = view.endHtml(run, true);
  else if (screen === 'over') html = view.endHtml(run, false);
  if (pileView && screen === 'combat') html += view.pileHtml(run, pileView);
  app.innerHTML = html;
  status.textContent = run && run.combat && screen === 'combat'
    ? run.combat.log : `Emberwick, ${screen} screen`;
}

/* ---------------- input ---------------- */
app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  const uid = Number(el.dataset.uid);
  if (action === 'begin' || action === 'begin-hard') { newRun(action === 'begin-hard'); sfx.card(); }
  else if (action === 'again') { newRun(run.hard); }
  else if (action === 'mute') { run.muted = toggleMute(); }
  else if (action === 'view-deck') { returnScreen = screen; screen = 'deck'; }
  else if (action === 'close-deck') { screen = returnScreen; }
  else if (action === 'view-pile') {
    if (['draw', 'discard', 'exhaust'].includes(el.dataset.pile)) {
      pileView = el.dataset.pile;
      sfx.card();
    }
  }
  else if (action === 'close-pile') {
    // Only the backdrop itself or the Back button closes the inspector;
    // clicks on the cards inside it must not dismiss it.
    if (el.tagName !== 'BUTTON' && event.target !== el) return;
    pileView = null;
  }
  else if (action === 'enter') { enterNode(el.dataset.node); return; }
  else if (action === 'play') { tryPlay(uid); return; }
  else if (action === 'target') {
    const c = run.combat;
    const card = c.hand.find((h) => h.uid === c.selectedUid);
    const foe = c.foes.find((f) => f.uid === Number(el.dataset.foe));
    if (card && foe) playCard(card, foe);
    return;
  }
  else if (action === 'end-turn') { endTurn(); return; }
  else if (action === 'potion') { usePotion(Number(el.dataset.slot)); return; }
  else if (action === 'take-card') {
    const card = run.reward.cards.find((c) => c.uid === uid);
    if (card) run.deck.push(card);
    screen = 'map'; sfx.card();
  }
  else if (action === 'skip-card' || action === 'leave') screen = 'map';
  else if (action === 'buy-card') {
    const slot = run.shop.cards[Number(el.dataset.slot)];
    if (slot && !slot.sold && run.gold >= slot.price) {
      run.gold -= slot.price; slot.sold = true; run.deck.push(slot.card); sfx.coin();
    }
  }
  else if (action === 'buy-relic') {
    const s = run.shop.relic;
    if (s && !s.sold && run.gold >= s.price) {
      run.gold -= s.price; s.sold = true; gainRelic(s.id); sfx.coin();
    }
  }
  else if (action === 'buy-potion') {
    const s = run.shop.potion;
    if (s && !s.sold && run.gold >= s.price && run.potions.length < 3) {
      run.gold -= s.price; s.sold = true; run.potions.push(s.id); sfx.coin();
    }
  }
  else if (action === 'shop-remove') {
    run.pick = {
      title: '🗑 Remove a card', action: 'pick-remove-shop', back: 'shop',
      lead: `The trader will take one card off your hands for 🪙 ${run.shop.removePrice}. A leaner deck draws its best cards more often.`,
    };
    screen = 'pick';
  }
  else if (action === 'rest-heal') {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    screen = 'map'; sfx.coin();
  }
  else if (action === 'rest-upgrade') {
    run.pick = {
      title: '🔨 Forge a card', action: 'pick-upgrade', back: 'rest',
      lead: 'Choose a card to upgrade permanently. Upgraded cards show a green + and hit harder for the rest of the run.',
    };
    screen = 'pick';
  }
  else if (action === 'rest-remove') {
    run.pick = {
      title: '🧭 Remove a card', action: 'pick-remove-free', back: 'rest',
      lead: 'The Tide Compass points at one card too many. Choose which to leave behind.',
    };
    screen = 'pick';
  }
  else if (action === 'pick-upgrade') {
    const card = run.deck.find((c) => c.uid === uid);
    if (card && !card.upgraded) { card.upgraded = true; sfx.coin(); screen = 'map'; }
    else if (card) { run.pick.lead = 'That card is already upgraded — pick another.'; }
  }
  else if (action === 'pick-remove-shop') {
    if (run.gold >= run.shop.removePrice) {
      run.gold -= run.shop.removePrice;
      run.deck = run.deck.filter((c) => c.uid !== uid);
      run.shop.removePrice += 25;
      sfx.coin();
    }
    screen = 'shop';
  }
  else if (action === 'pick-remove-free' || action === 'pick-remove-event') {
    run.deck = run.deck.filter((c) => c.uid !== uid);
    sfx.card();
    screen = 'map';
  }
  else if (action === 'cancel-pick') screen = run.pick ? run.pick.back : 'map';
  else if (action === 'event-choice') {
    const option = run.event.options[Number(el.dataset.slot)];
    const notes = applyEventFx(option.fx);
    if (run.hp <= 0) { screen = 'over'; sfx.lose(); }
    else if (option.fx.remove) {
      run.pick = {
        title: '🗑 Remove a card', action: 'pick-remove-event', back: 'map',
        lead: `${notes.join(' ')} Now choose a card to leave behind.`,
      };
      screen = 'pick';
    } else {
      run.message = notes.length ? notes.join(' ') : 'You walk on, lantern high.';
      screen = 'message';
    }
  }
  render();
});

document.addEventListener('keydown', (event) => {
  if (screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    newRun(false); render(); return;
  }
  if (screen !== 'combat' || !run.combat) return;
  if (pileView) {
    // The pile inspector is modal: Esc closes it, other combat keys wait.
    if (event.key === 'Escape') { pileView = null; render(); }
    return;
  }
  if (event.key >= '1' && event.key <= '9') {
    const card = run.combat.hand[Number(event.key) - 1];
    if (card) tryPlay(card.uid);
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault(); endTurn();
  } else if (event.key === 'Escape') {
    run.combat.selectedUid = null; render();
  }
});

/* ---------------- screenshot / demo states ----------------
   ?shot=combat|map|reward|boss&seed=N renders a rich mid-run moment of the
   real game, so screenshots show exactly what a player sees. */
function shotState(kind) {
  newRun(false);
  run.floor = 4;
  run.hp = 54; run.maxHp = 84; run.gold = 137;
  run.deck.push(...['flare', 'tar', 'twin', 'brace', 'kindle', 'read', 'mirror', 'bell']
    .map((id) => makeCard(id)));
  run.deck[3].upgraded = true;
  ['brass', 'coal', 'kettle'].forEach((id) => gainRelic(id));
  run.potions = ['flash', 'tonic'];
  const here = run.map.nodes.find((n) => n.floor === 4);
  let cursor = here;
  while (cursor) {
    cursor.done = true;
    cursor = run.map.nodes.find((n) => n.floor === cursor.floor - 1
      && n.next.includes(cursor.id));
  }
  run.currentId = here.id;
  if (kind === 'map') { screen = 'map'; return; }
  if (kind === 'reward') {
    run.reward = {
      gold: 48, relic: 'lens', potion: null,
      cards: [makeCard('nova'), makeCard('mantle'), makeCard('read', true)],
    };
    screen = 'reward'; return;
  }
  startCombat(kind === 'boss' ? 'boss' : 'combat');
  const c = run.combat;
  if (kind === 'boss') {
    run.floor = 11; c.turn = 5; c.energy = 3; c.block = 9; c.kindle = 3;
    c.foes[0].hp = 96; c.foes[0].vuln = 2; c.foes[0].scorch = 6;
    c.foes[0].intent = { kind: 'attack', amount: 22 };
    c.hand = ['nova', 'tar', 'flood', 'storm', 'guard'].map((id) => makeCard(id));
    c.draw = c.draw.slice(0, 8); c.discard = run.deck.slice(0, 5);
    c.log = 'Turn 5 — she winds up for 22. Exposed is on her: burn bright, or guard deep.';
  } else {
    c.turn = 3; c.energy = 2; c.block = 6; c.kindle = 2;
    c.foes = c.foes.slice(0, 2);
    while (c.foes.length < 2) c.foes.push({ ...c.foes[0], uid: foeUid++ });
    c.foes[0].id = 'mimic'; c.foes[0].hp = 21; c.foes[0].maxHp = 44;
    c.foes[0].vuln = 2; c.foes[0].scorch = 3;
    c.foes[0].intent = { kind: 'attack', amount: 14 };
    c.foes[1].id = 'eel'; c.foes[1].hp = 26; c.foes[1].maxHp = 36;
    c.foes[1].weak = 1; c.foes[1].intent = { kind: 'buff', amount: 2 };
    c.hand = ['flare', 'tar', 'brace', 'twin', 'kindle'].map((id) => makeCard(id));
    c.draw = c.draw.slice(0, 7); c.discard = run.deck.slice(0, 4);
    c.exhaust = [makeCard('oil')];
    c.log = 'Turn 3 — the False Lantern strikes for 14 and is Exposed (+50% damage). Flare Burst finishes it!';
  }
  screen = 'combat';
}

const shot = params.get('shot');
if (shot) shotState(shot);
else if (params.get('seed')) { /* title first; seed applies on begin */ }
render();
