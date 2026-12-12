// The things that live in the drowned tower. Each foe telegraphs an intent:
// attack (with the number), guard, buff, or hex — so every turn is a plan.
// moves: [kind, amount, weight]; kindle on a foe raises its attack damage.
const F = (id, name, hp, icon, hue, blurb, moves) => ({ id, name, hp, icon, hue, blurb, moves });

export const FOES = [
  F('moth', 'Gloom Moth', 26, '🦋', 265, 'It eats light, politely.', [['attack', 6, 3], ['attack', 4, 2], ['hex', 1, 1]]),
  F('crab', 'Silt Crab', 34, '🦀', 18, 'Armour first, questions never.', [['attack', 7, 2], ['guard', 8, 2], ['attack', 10, 1]]),
  F('eel', 'Lantern Eel', 30, '🐍', 150, 'It stole a light once. It wants yours.', [['attack', 5, 2], ['buff', 2, 1], ['attack', 8, 2]]),
  F('wisp', 'Drowned Wisp', 22, '👻', 200, 'A keeper who stayed too long.', [['hex', 1, 2], ['attack', 7, 3], ['guard', 6, 1]]),
  F('urchin', 'Bell Urchin', 40, '🦔', 320, 'It rings when it is angry.', [['guard', 10, 2], ['attack', 9, 3]]),
  F('heron', 'Pale Heron', 36, '🦩', 330, 'Patient. Precise. Hungry.', [['attack', 11, 2], ['attack', 6, 2], ['buff', 1, 1]]),
  F('slug', 'Tar Slug', 48, '🐌', 40, 'Slow, sticky, flammable.', [['attack', 8, 3], ['hex', 2, 1], ['guard', 7, 1]]),
  F('mimic', 'False Lantern', 38, '🏮', 45, 'That glow is not friendly.', [['attack', 9, 3], ['buff', 2, 1], ['attack', 13, 1]]),
];
export const ELITES = [
  F('keeper', 'The Hollow Keeper', 86, '🎭', 280, 'It wears a keeper like a coat.', [['attack', 14, 3], ['hex', 2, 1], ['guard', 14, 1], ['buff', 2, 1]]),
  F('levi', 'Stair Leviathan', 98, '🐙', 175, 'The stairs themselves object.', [['attack', 12, 2], ['attack', 7, 2], ['guard', 16, 1]]),
];
export const BOSS = F('tide', 'Mother of the Hollow Tide', 150, '🌊', 210,
  'She drowned the tower to keep its light. Take it back.',
  [['attack', 16, 3], ['hex', 2, 1], ['buff', 2, 1], ['guard', 18, 1], ['attack', 22, 1]]);

export const foeById = Object.fromEntries([...FOES, ...ELITES, BOSS].map((f) => [f.id, f]));

// Which foes wait on which floor: gentle shallows first, teeth later.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return [BOSS.id];
  if (kind === 'elite') return [rng.pick(ELITES).id];
  const early = ['moth', 'crab', 'wisp'];
  const mid = ['eel', 'urchin', 'heron', 'slug'];
  const late = ['mimic', 'heron', 'slug', 'eel', 'urchin'];
  const pool = floor <= 2 ? early : floor <= 6 ? [...early, ...mid] : [...mid, ...late];
  const count = floor <= 1 ? 1 : rng.chance(0.45) ? 2 : rng.chance(0.25) ? 3 : 1;
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(rng.pick(pool));
  return ids;
}

export function intentLabel(intent) {
  if (!intent) return '…';
  if (intent.kind === 'attack') return `⚔ ${intent.amount}`;
  if (intent.kind === 'guard') return `🛡 ${intent.amount}`;
  if (intent.kind === 'buff') return `🔥 +${intent.amount} Kindle`;
  return `🌫 Dim ${intent.amount}`;
}
export function intentHint(intent) {
  if (!intent) return '';
  if (intent.kind === 'attack') return `Will attack for ${intent.amount}. Block or finish it!`;
  if (intent.kind === 'guard') return `Will gain ${intent.amount} Block. Hit it now, or set up.`;
  if (intent.kind === 'buff') return 'Will Kindle itself: its hits grow stronger.';
  return 'Will Dim you: your attacks weaken next turn.';
}
