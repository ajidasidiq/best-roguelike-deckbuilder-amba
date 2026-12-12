// All HTML building: screens are pure functions of game state, main.js wires
// the clicks. Keeping markup here means the rules never hide inside templates.
import { cardById, cardText, costOf } from './cards.js';
import { foeById, intentLabel, intentHint } from './foes.js';
import { relicById, potionById } from './relics.js';
import { NODE_META, reachableIds } from './map.js';
import { keeperSvg, foeSvg, towerBackdrop } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"]/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(card, opts = {}) {
  const def = cardById[card.id];
  const cls = ['card', def.type,
    opts.playable ? 'playable' : '',
    opts.unaffordable ? 'unaffordable' : '',
    opts.selected ? 'selected' : ''].join(' ');
  const tag = opts.action ? `data-action="${opts.action}" data-uid="${card.uid}"` : '';
  return `<button class="${cls}" ${tag} ${opts.disabled ? 'disabled' : ''}
      title="${esc(def.name)} — ${esc(cardText(card))}">
    <span class="cost">${costOf(card)}</span>
    <span class="cname">${esc(def.name)}${card.upgraded ? ' <span class="uptag">+</span>' : ''}</span>
    <span class="cicon">${def.icon}</span>
    <span class="ctype">${def.type} · ${def.rarity}</span>
    <span class="ctext">${esc(cardText(card))}</span>
    <span class="cflavor">${esc(def.flavor)}</span>
    ${opts.hotkey ? `<span class="hotkey">${opts.hotkey}</span>` : ''}
  </button>`;
}

export function topbarHtml(run, extra = '') {
  const relics = run.relics.map((id) => {
    const r = relicById[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  return `<div class="topbar">
    <span class="logo">🏮 EMBERWICK</span>
    <span class="pill hp">❤ ${run.hp} / ${run.maxHp} HP</span>
    <span class="pill gold">🪙 ${run.gold} gold</span>
    <span class="pill">🂡 Deck: ${run.deck.length} cards</span>
    <span class="pill">🌊 Floor ${Math.min(run.floor + 1, 12)} of 12</span>
    ${extra}
    <span class="relics">${relics}</span>
    <button class="iconbtn" data-action="view-deck">View deck</button>
    <button class="iconbtn" data-action="mute" title="Toggle sound">${run.muted ? '🔇' : '🔊'}</button>
  </div>`;
}

export function titleHtml(seed) {
  return `${towerBackdrop()}<div class="stage"><div class="title-wrap">
    <div>${keeperSvg(210)}</div>
    <div class="title-card">
      <h1>EMBERWICK</h1>
      <div class="sub">a roguelike deckbuilder in a drowned tower</div>
      <p>The tide took the tower, and something at the top is hoarding its light.
      You are <b>Wick</b>, the last lantern-keeper. Climb 12 floors of branching
      rooms — fights, hearths, traders, strange doors — building your deck card
      by card, until you face the <b>Mother of the Hollow Tide</b>.</p>
      <p>Every foe shows its <b>intent</b> before it strikes. Spend your
      <b>3 Energy</b> wisely: block the big hit, dim the attacker, or finish it
      before it moves. Combos win runs — Exposed + heavy attacks, Scorch that
      burns while you guard, Kindle that makes every spark a blaze.</p>
      <div class="btnrow">
        <button class="bigbtn" data-action="begin">🕯 Begin the climb</button>
        <button class="ghostbtn" data-action="begin-hard">🌊 Hard tide</button>
      </div>
      <p class="keys" style="margin-top:14px">Mouse: click a card, then a foe if it needs a target ·
      Keys: 1–9 play cards, Enter ends turn, Esc cancels · Run seed ${seed}</p>
    </div>
  </div></div>`;
}

export function mapHtml(run) {
  const open = new Set(reachableIds(run.map, run.currentId));
  const edges = [];
  for (const node of run.map.nodes) {
    for (const nextId of node.next) {
      const up = run.map.byId[nextId];
      const walked = node.done && up.done;
      const ahead = open.has(nextId) && (node.id === run.currentId || !run.currentId);
      edges.push(`<line x1="${node.x}%" y1="${node.y}%" x2="${up.x}%" y2="${up.y}%"
        stroke="${walked ? '#ffd97a' : ahead ? '#ffb347' : '#2e6f7388'}"
        stroke-width="${walked || ahead ? 4 : 2.5}" stroke-dasharray="${walked ? '0' : '7 6'}"/>`);
    }
  }
  const nodes = run.map.nodes.map((node) => {
    const meta = NODE_META[node.type];
    const state = node.id === run.currentId ? 'here'
      : open.has(node.id) ? 'open' : node.done ? 'done' : 'locked';
    const label = node.type === 'boss' || state === 'open' || state === 'here'
      ? `<small>${meta.label}</small>` : '';
    return `<button class="node ${node.type} ${state}" style="left:${node.x}%;top:${node.y}%"
      ${state === 'open' ? `data-action="enter" data-node="${node.id}"` : 'disabled'}
      title="${meta.label} — ${meta.hint}">${meta.icon}${label}</button>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([, m]) =>
    `<span><b>${m.icon}</b> ${m.label} — ${m.hint}</span>`).join('');
  return `${towerBackdrop()}<div class="stage">${topbarHtml(run)}
    <div class="map-wrap">
      <div class="map-side">
        <h2>The Drowned Tower</h2>
        <p>${run.currentId
          ? 'The lit rooms are within reach. Choose your road — elites pay relics, hearths mend you, and every road ends at the Mother.'
          : 'Pick a door in the shallows. Every road climbs to the Mother of the Hollow Tide at the top.'}</p>
        <div class="legend">${legend}</div>
        <p style="margin-top:auto">🂡 Your deck grows after every fight.
        A lean deck of strong cards beats a fat deck of maybes — traders will
        remove cards for gold.</p>
      </div>
      <div class="map-field"><svg class="edges">${edges.join('')}</svg>${nodes}</div>
    </div></div>`;
}

function chipsHtml(list) {
  return `<div class="chips">${list.filter(Boolean).map(([cls, text, title]) =>
    `<span class="chip ${cls}" title="${esc(title || text)}">${text}</span>`).join('')}</div>`;
}

export function combatHtml(run) {
  const c = run.combat;
  const alive = c.foes.filter((f) => f.hp > 0);
  const spots = { 1: [70], 2: [60, 83], 3: [52, 70, 88] }[c.foes.length] || [70];
  const foeHtml = c.foes.map((foe, i) => {
    const def = foeById[foe.id];
    const targetable = c.selectedUid && foe.hp > 0;
    const intent = foe.hp > 0
      ? `<div class="intent ${foe.intent.kind === 'attack' ? '' : 'calm'}"
           title="${esc(intentHint(foe.intent))}">${intentLabel(foe.intent)}
           <small>${foe.intent.kind === 'attack' ? 'incoming — block or kill it'
             : foe.intent.kind === 'guard' ? 'it will guard itself'
             : foe.intent.kind === 'buff' ? 'its hits will grow' : 'it will dim your attacks'}</small></div>`
      : '<div class="intent calm">✦ snuffed</div>';
    return `<div class="fighter foe ${foe.hp <= 0 ? 'dead' : ''} ${foe.flash ? 'hit' : ''}
        ${targetable ? 'targetable' : ''}" style="left:calc(${spots[i]}% - 105px)"
        ${targetable ? `data-action="target" data-foe="${foe.uid}"` : ''}>
      ${intent}
      <div class="art">${foeSvg(def, def.id === 'tide' ? 168 : 128)}</div>
      <div class="nameplate"><div class="nm">${def.icon} ${esc(def.name)}</div>
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, 100 * foe.hp / foe.maxHp)}%"></div>
        <span>${Math.max(0, foe.hp)} / ${foe.maxHp} HP</span></div>
      ${chipsHtml([
        foe.block > 0 && ['block', `🛡 ${foe.block} Block`],
        foe.vuln > 0 && ['bad', `🎯 Exposed ${foe.vuln}`, 'Takes +50% attack damage'],
        foe.weak > 0 && ['bad', `🌫 Dimmed ${foe.weak}`, 'Deals −25% damage'],
        foe.scorch > 0 && ['bad', `🔥 Scorch ${foe.scorch}`, 'Burns at the end of your turn'],
        foe.kindle > 0 && ['good', `♨ Kindle ${foe.kindle}`, 'Its attacks hit harder'],
      ])}</div></div>`;
  }).join('');
  const heroChips = chipsHtml([
    c.block > 0 && ['block', `🛡 ${c.block} Block`],
    c.kindle > 0 && ['good', `♨ Kindle ${c.kindle}`, 'Your attacks deal +Kindle damage'],
    c.dim > 0 && ['bad', `🌫 Dimmed ${c.dim}`, 'Your attacks deal −25% damage'],
    ...c.powers.map((p) => ['good', `✦ ${esc(p.name)}`, 'A lasting power']),
  ]);
  const hand = c.hand.map((card, i) => cardHtml(card, {
    action: 'play', hotkey: i + 1,
    playable: !c.busy && costOf(card) <= c.energy,
    unaffordable: costOf(card) > c.energy,
    selected: c.selectedUid === card.uid,
    disabled: c.busy,
  })).join('');
  const potions = [0, 1, 2].map((i) => {
    const id = run.potions[i];
    if (!id) return '<span class="potion empty" title="Empty potion slot"></span>';
    const p = potionById[id];
    return `<button class="potion" data-action="potion" data-slot="${i}"
      title="${esc(p.name)} — ${esc(p.text)}">${p.icon}</button>`;
  }).join('');
  const floaters = run.floaters.map((f) =>
    `<span class="floater ${f.cls}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</span>`).join('');
  const roomName = c.kind === 'boss' ? '🌊 The Mother of the Hollow Tide'
    : c.kind === 'elite' ? '💀 Elite — win a relic' : `⚔ Floor ${run.floor + 1} fight`;
  return `${towerBackdrop()}<div class="stage">${topbarHtml(run)}
    <div class="arena">
      <div class="floor-line"></div>
      <div class="combat-banner"><div class="room">${roomName}</div>
        <div class="log">${esc(c.log)}</div></div>
      <div class="turnbadge">Turn ${c.turn}</div>
      <div class="fighter hero ${c.heroFlash ? 'hit' : ''}">
        <div class="art">${keeperSvg(138)}</div>
        <div class="nameplate"><div class="nm">🏮 Wick, Lantern-Keeper</div>
        <div class="hpbar hero"><div class="fill" style="width:${100 * run.hp / run.maxHp}%"></div>
          <span>${run.hp} / ${run.maxHp} HP</span></div>${heroChips}</div>
      </div>
      ${foeHtml}
      <div class="floaters">${floaters}</div>
    </div>
    <div class="handbar">
      <div class="energy" title="Energy: spend it to play cards, refills each turn">
        <div><b>${c.energy}/${c.maxEnergy}</b><small>ENERGY</small></div></div>
      <div class="piles">
        <button class="pile" data-action="view-pile" data-pile="draw" title="Draw pile: cards still to draw — click to view them"><div><b>${c.draw.length}</b>🂡 DRAW</div></button>
        <button class="pile discard" data-action="view-pile" data-pile="discard" title="Discard pile: reshuffles when draw runs out — click to view it"><div><b>${c.discard.length}</b>DISCARD</div></button>
        <button class="pile exhaust" data-action="view-pile" data-pile="exhaust" title="Exhausted: gone for this fight — click to view it"><div><b>${c.exhaust.length}</b>EXHAUST</div></button>
      </div>
      <div class="hand">${hand || '<p style="font-size:19px;padding-bottom:70px">No cards in hand — end the turn.</p>'}</div>
      <div class="hintbar">${c.selectedUid
        ? '🎯 Choose a foe to strike (Esc to cancel)'
        : 'Click a card to play it.<br>Keys 1–9 play, Enter ends turn.'}</div>
      <button class="endturn" data-action="end-turn" ${c.busy ? 'disabled' : ''}>End Turn ⏭</button>
      <div class="potions">${potions}</div>
    </div></div>`;
}

const PILE_META = {
  draw: ['🂡 Draw Pile',
    'Shown sorted by name — the draw order itself stays hidden, keeper. '
    + 'When this pile runs out, your discard pile shuffles back into it.'],
  discard: ['🗑 Discard Pile',
    'Played cards rest here, then shuffle back into the draw pile when it '
    + 'runs empty. Count what is here to know what is still coming.'],
  exhaust: ['✦ Exhausted',
    'Gone for the rest of this fight. Powers and one-shot flames rest here '
    + 'once they have done their work.'],
};

// Mid-combat pile inspector: click a pile to see exactly which cards are in
// it, so a keeper can count outs before committing Energy. Read-only; the
// draw pile is sorted so viewing it never leaks the upcoming draw order.
export function pileHtml(run, which) {
  const c = run.combat;
  const meta = PILE_META[which];
  if (!c || !meta) return '';
  const cards = c[which].slice()
    .sort((a, b) => cardById[a.id].name.localeCompare(cardById[b.id].name)
      || Number(b.upgraded) - Number(a.upgraded))
    .map((card) => cardHtml(card)).join('');
  return `<div class="overlay" data-action="close-pile">
    <div class="panel pile-panel">
      <h2>${meta[0]} — ${c[which].length} card${c[which].length === 1 ? '' : 's'}</h2>
      <p class="lead">${meta[1]}</p>
      <div class="deckgrid">${cards
        || '<p class="lead">Nothing here yet — the lantern shows only bare stone.</p>'}</div>
      <div class="btnrow" style="justify-content:center">
        <button class="bigbtn" data-action="close-pile">Back to the fight</button>
      </div>
    </div></div>`;
}

export function panelHtml(run, inner) {
  return `${towerBackdrop()}<div class="stage">${topbarHtml(run)}
    <div class="panel-wrap"><div class="panel">${inner}</div></div></div>`;
}

export function rewardHtml(run) {
  const r = run.reward;
  const cards = r.cards.map((card) => cardHtml(card, { action: 'take-card' })).join('');
  const relic = r.relic ? `<p class="lead">✦ Relic won: <b>${relicById[r.relic].icon}
    ${esc(relicById[r.relic].name)}</b> — ${esc(relicById[r.relic].text)}</p>` : '';
  const potion = r.potion ? `<p class="lead">${potionById[r.potion].icon} Potion found:
    <b>${esc(potionById[r.potion].name)}</b> — ${esc(potionById[r.potion].text)}</p>` : '';
  return panelHtml(run, `<h2>✦ Victory!</h2>
    <p class="lead">The room is quiet, the lantern burns steadier.
    You found <b>🪙 ${r.gold} gold</b>. Choose one card to add to your deck
    (${run.deck.length} cards) — or skip to keep it lean.</p>
    ${relic}${potion}
    <div class="choices">${cards}</div>
    <div class="btnrow" style="justify-content:center">
      <button class="ghostbtn" data-action="skip-card">Skip — keep the deck lean</button>
    </div>`);
}

export function shopHtml(run) {
  const s = run.shop;
  const cardSlots = s.cards.map((slot, i) => slot.sold
    ? '<div class="choice" style="opacity:.4"><span class="big">✦</span>Sold</div>'
    : `<div>${cardHtml(slot.card)}<button class="iconbtn" style="margin-top:8px;font-size:17px"
        data-action="buy-card" data-slot="${i}" ${run.gold < slot.price ? 'disabled' : ''}>
        Buy for 🪙 ${slot.price}</button></div>`).join('');
  const relic = s.relic && !s.relic.sold
    ? `<button class="choice" data-action="buy-relic" ${run.gold < s.relic.price ? 'disabled' : ''}>
        <span class="big">${relicById[s.relic.id].icon}</span>
        <b>${esc(relicById[s.relic.id].name)}</b><br>${esc(relicById[s.relic.id].text)}
        <br><span class="price">🪙 ${s.relic.price}</span></button>` : '';
  const potion = s.potion && !s.potion.sold
    ? `<button class="choice" data-action="buy-potion" ${run.gold < s.potion.price ? 'disabled' : ''}>
        <span class="big">${potionById[s.potion.id].icon}</span>
        <b>${esc(potionById[s.potion.id].name)}</b><br>${esc(potionById[s.potion.id].text)}
        <br><span class="price">🪙 ${s.potion.price}</span></button>` : '';
  return panelHtml(run, `<h2>🛒 The Tide Trader</h2>
    <p class="lead">“Gold for light, keeper?” You carry <b>🪙 ${run.gold}</b>.
    Removing a weak card is often the strongest buy in the tower.</p>
    <div class="choices">${cardSlots}${relic}${potion}</div>
    <div class="btnrow" style="justify-content:center">
      <button class="ghostbtn" data-action="shop-remove" ${run.gold < s.removePrice ? 'disabled' : ''}>
        🗑 Remove a card from my deck — 🪙 ${s.removePrice}</button>
      <button class="bigbtn" data-action="leave">Leave the trader</button>
    </div>`);
}

export function restHtml(run) {
  const heal = Math.round(run.maxHp * 0.3);
  const canRemove = run.relics.includes('compass');
  return panelHtml(run, `<h2>🔥 A Dry Hearth</h2>
    <p class="lead">For once, the floor is dry and the flame sits still.
    Rest, or tend your deck by lantern-light? HP ${run.hp}/${run.maxHp}.</p>
    <div class="choices">
      <button class="choice" data-action="rest-heal"><span class="big">🛏</span>
        <b>Rest</b><br>Heal ${heal} HP (30% of max).</button>
      <button class="choice" data-action="rest-upgrade"><span class="big">🔨</span>
        <b>Forge</b><br>Upgrade a card in your deck — stronger numbers, forever.</button>
      ${canRemove ? `<button class="choice" data-action="rest-remove"><span class="big">🧭</span>
        <b>Tide Compass</b><br>Remove a card from your deck.</button>` : ''}
    </div>`);
}

export function pickCardHtml(run, title, lead, action) {
  const cards = run.deck.map((card) => cardHtml(card, { action })).join('');
  return panelHtml(run, `<h2>${title}</h2><p class="lead">${lead}</p>
    <div class="deckgrid">${cards}</div>
    <div class="btnrow" style="justify-content:center">
      <button class="ghostbtn" data-action="cancel-pick">← Back</button></div>`);
}

export function deckHtml(run) {
  const cards = run.deck.slice()
    .sort((a, b) => cardById[a.id].name.localeCompare(cardById[b.id].name))
    .map((card) => cardHtml(card)).join('');
  return panelHtml(run, `<h2>🂡 Your Deck — ${run.deck.length} cards</h2>
    <p class="lead">Relics: ${run.relics.length
      ? run.relics.map((id) => `${relicById[id].icon} ${esc(relicById[id].name)}`).join(' · ')
      : 'none yet — elites and caches carry them.'}</p>
    <div class="deckgrid">${cards}</div>
    <div class="btnrow" style="justify-content:center">
      <button class="bigbtn" data-action="close-deck">Back to the climb</button></div>`);
}

export function eventHtml(run) {
  const ev = run.event;
  const opts = ev.options.map((o, i) =>
    `<button class="choice" data-action="event-choice" data-slot="${i}">
      <span class="big">${o.icon}</span><b>${esc(o.label)}</b><br>${esc(o.text)}</button>`).join('');
  return panelHtml(run, `<h2>${ev.icon} ${esc(ev.title)}</h2>
    <p class="lead">${esc(ev.text)}</p><div class="choices">${opts}</div>`);
}

export function endHtml(run, won) {
  const story = won
    ? `<h2>☀ The Light Is Yours</h2>
       <p class="lead">The Mother folds back into the tide, and the tower lamp
       catches — one clean, enormous flame. Ships you will never see turn
       toward it. Wick hangs the lantern, and for the first time in years,
       sleeps in the dry.</p>`
    : `<h2>🌊 The Tide Keeps You</h2>
       <p class="lead">The lantern gutters on floor ${run.floor + 1}. Somewhere
       above, the Mother hums. But a keeper's deck is never truly lost —
       shuffle, and climb again.</p>`;
  const stats = `<div class="stats">
      <span><b>${run.floor + 1}</b>floors climbed</span>
      <span><b>${run.kills}</b>foes snuffed</span>
      <span><b>${run.deck.length}</b>cards in deck</span>
      <span><b>${run.relics.length}</b>relics carried</span>
      <span><b>${run.gold}</b>gold</span></div>
    <div class="btnrow" style="justify-content:center">
      <button class="bigbtn" data-action="again">🕯 ${won ? 'Climb again' : 'Shuffle and climb again'}</button>
    </div>`;
  return panelHtml(run, story + stats);
}
