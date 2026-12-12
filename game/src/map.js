// The drowned tower as a branching road of rooms, ending at the boss.
// Floors run bottom (the shallows) to top (the Mother of the Hollow Tide).
export const NODE_META = {
  combat: { icon: '⚔', label: 'Fight', hint: 'Win a card and gold' },
  elite: { icon: '💀', label: 'Elite', hint: 'Hard fight, wins a relic' },
  rest: { icon: '🔥', label: 'Hearth', hint: 'Heal, or upgrade a card' },
  shop: { icon: '🛒', label: 'Tide Trader', hint: 'Spend gold on cards & relics' },
  event: { icon: '❓', label: 'Strange Room', hint: 'A choice, for better or worse' },
  treasure: { icon: '🎁', label: 'Cache', hint: 'A free relic, no fight' },
  boss: { icon: '🌊', label: 'THE MOTHER', hint: 'End the run — or be ended' },
};

const FLOORS = 11; // 0..10, then the boss crown

function typeFor(rng, floor) {
  if (floor === 0) return 'combat';
  if (floor === 5) return rng.chance(0.6) ? 'treasure' : 'rest';
  if (floor === 10) return 'rest';
  const roll = rng.next();
  if (floor >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'shop';
  if (roll < 0.54) return 'rest';
  return 'combat';
}

export function buildMap(rng) {
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const width = floor === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let col = 0; col < width; col++) {
      row.push({
        id: `f${floor}c${col}`, floor, col, width,
        type: typeFor(rng, floor),
        x: width === 1 ? 50 : 15 + (70 * col) / (width - 1) + rng.int(-3, 3),
        y: 93 - (79 * floor) / FLOORS,
        next: [], done: false,
      });
    }
    rows.push(row);
  }
  const boss = {
    id: 'boss', floor: FLOORS, col: 0, width: 1, type: 'boss',
    x: 50, y: 6, next: [], done: false,
  };
  // Link each room upward to the nearest rooms on the next floor, so the road
  // always branches but never strands the player.
  for (let floor = 0; floor < FLOORS; floor++) {
    const above = floor + 1 < FLOORS ? rows[floor + 1] : [boss];
    for (const node of rows[floor]) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = sorted.slice(0, rng.chance(0.55) ? 2 : 1).map((n) => n.id);
    }
    // Guarantee every room above can be reached from somewhere below.
    for (const up of above) {
      if (!rows[floor].some((n) => n.next.includes(up.id))) {
        const nearest = rows[floor].slice()
          .sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  const nodes = [...rows.flat(), boss];
  return { nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])), floors: FLOORS };
}

// Rooms the player may enter now: the first floor at the start, then whatever
// the room they stand in points to.
export function reachableIds(map, currentId) {
  if (!currentId) return map.nodes.filter((n) => n.floor === 0).map((n) => n.id);
  const cur = map.byId[currentId];
  return cur ? cur.next.slice() : [];
}
