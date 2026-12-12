// Strange rooms: a short story and a real choice. Effects are data that
// main.js applies: heal, hurt, gold, card (a rarity), relic, upgrade, remove.
export const EVENTS = [
  {
    id: 'shrine', icon: '🕯', title: 'Shrine of Spent Candles',
    text: 'A hundred stub candles, each left by a keeper who did not come back. One still burns. It seems to be waiting for a decision.',
    options: [
      { icon: '🙏', label: 'Light yours from it', text: 'Heal 12 HP. The old keepers approve.', fx: { heal: 12 } },
      { icon: '🪙', label: 'Take the offerings', text: 'Gain 55 gold. The flame leans away from you.', fx: { gold: 55 } },
      { icon: '🔨', label: 'Melt wax onto a card', text: 'Upgrade a random card in your deck.', fx: { upgradeRandom: true } },
    ],
  },
  {
    id: 'flooded', icon: '🌊', title: 'The Flooded Library',
    text: 'Water to your knees, shelves to the ceiling. Something glints under the surface, and something else moves between the stacks.',
    options: [
      { icon: '🤿', label: 'Dive for the glint', text: 'Lose 7 HP to the cold, gain a rare card.', fx: { hurt: 7, card: 'rare' } },
      { icon: '📖', label: 'Read the dry shelf', text: 'Gain an uncommon card, dry and safe.', fx: { card: 'uncommon' } },
      { icon: '🚪', label: 'Wade on by', text: 'Nothing gained, nothing lost. The water sighs.', fx: {} },
    ],
  },
  {
    id: 'moths', icon: '🦋', title: 'A Parliament of Moths',
    text: 'They orbit your lantern in a slow, deliberate ring. The eldest lands on your wrist. They want a trade: warmth for knowledge.',
    options: [
      { icon: '🔥', label: 'Share your flame', text: 'Lose 5 HP, gain a relic from their hoard.', fx: { hurt: 5, relic: true } },
      { icon: '🍯', label: 'Offer lamp oil', text: 'Pay 30 gold, heal 16 HP in their glow.', fx: { gold: -30, heal: 16 } },
      { icon: '🌫', label: 'Dim the lantern', text: 'They scatter. Remove a card from your deck.', fx: { remove: true } },
    ],
  },
  {
    id: 'bell', icon: '🔔', title: 'The Sunken Bell',
    text: 'A ship’s bell, green with age, hanging in a doorway of water. Its rope is dry. That should not be possible.',
    options: [
      { icon: '🔔', label: 'Ring it once', text: 'Gain 40 gold washed up by the note. Lose 4 HP to the echo.', fx: { gold: 40, hurt: 4 } },
      { icon: '🧽', label: 'Polish it silent', text: 'Heal 9 HP in the quiet you made.', fx: { heal: 9 } },
    ],
  },
  {
    id: 'mirror', icon: '🪞', title: 'The Keeper in the Mirror',
    text: 'Your reflection is holding its lantern in the wrong hand, and smiling a half-second too late. It offers to swap one burden for another.',
    options: [
      { icon: '🔄', label: 'Swap burdens', text: 'Remove a card from your deck, gain an uncommon card.', fx: { remove: true, card: 'uncommon' } },
      { icon: '💛', label: 'Ask how it ends', text: 'It shows you. Heal 6 HP, gain 25 gold of courage.', fx: { heal: 6, gold: 25 } },
    ],
  },
];
