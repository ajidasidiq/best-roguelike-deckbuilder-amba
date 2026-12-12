// Relics and potions: the run-shaping treasures between fights.
export const RELICS = [
  { id: 'brass', name: 'Brass Wick-Trimmer', icon: '✂', text: 'Start each fight with 6 Block.', startBlock: 6 },
  { id: 'mothjar', name: 'Jar of Moths', icon: '🫙', text: 'Draw +1 card on turn 1 of each fight.', firstDraw: 1 },
  { id: 'coal', name: 'Pocket Coal', icon: '⬛', text: 'Start each fight with 1 Kindle.', startKindle: 1 },
  { id: 'kettle', name: 'Keeper’s Kettle', icon: '🫖', text: 'Heal 4 HP after every fight.', healAfter: 4 },
  { id: 'lens', name: 'Storm Lens', icon: '🔭', text: '+1 Energy on turn 1 of each fight.', firstEnergy: 1 },
  { id: 'purse', name: 'Salt Purse', icon: '👛', text: 'Fights pay +40% gold.', goldBonus: 0.4 },
  { id: 'thorn', name: 'Thorn Wick', icon: '🌹', text: 'Attackers take 3 damage back.', thorns: 3 },
  { id: 'heartstone', name: 'Heartstone', icon: '❤', text: '+12 Max HP, and heal 12 now.', maxHp: 12 },
  { id: 'compass', name: 'Tide Compass', icon: '🧭', text: 'Rest sites also let you remove a card.', restRemove: true },
  { id: 'secondflask', name: 'Second Flask', icon: '🧪', text: 'Gain a free potion now; potions heal +6.', potionBoost: 6 },
];
export const relicById = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'tonic', name: 'Ember Tonic', icon: '🧪', text: 'Heal 14 HP.', heal: 14 },
  { id: 'flash', name: 'Flash Powder', icon: '✨', text: 'Deal 12 damage to ALL foes.', dmgAll: 12 },
  { id: 'gust', name: 'Bottled Gust', icon: '🌬', text: 'Gain 2 Energy and draw 2.', energy: 2, draw: 2 },
  { id: 'shell', name: 'Shell Draught', icon: '🐚', text: 'Gain 14 Block.', block: 14 },
];
export const potionById = Object.fromEntries(POTIONS.map((p) => [p.id, p]));
