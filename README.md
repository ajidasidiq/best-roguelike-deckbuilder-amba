# Emberwick — a lantern deckbuilder

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ajidasidiq/best-roguelike-deckbuilder-amba/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ajidasidiq/best-roguelike-deckbuilder-amba/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

The tide took the tower, and something at the top is hoarding its light. You are
Wick, the last lantern-keeper, climbing 12 floors of branching rooms in a
complete roguelike deckbuilder: a deck you build card by card, a hand and a
3-Energy counter every turn, enemies that telegraph their intents before they
strike, and a map of fights, elites, hearths, traders, strange rooms and
caches that ends at the Mother of the Hollow Tide.

Combos win runs: apply Exposed, then land the heavy attack; stack Scorch and
guard while it burns; Kindle yourself until every spark is a blaze. Relics,
potions, card upgrades and removals shape each climb, and a run seed makes
every road reproducible.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Mouse: click a card, then a foe if it needs a target. Click the draw,
discard or exhaust pile mid-fight to inspect its cards (the draw pile is
shown sorted by name, so its order stays hidden). Keys: 1–9 play cards,
Enter ends the turn, Esc cancels or closes the pile view. No build step, no
network requests, no external assets — the art is SVG drawn in code and the
sound is synthesized.

## Layout

- `game/src/cards.js` — every card and its effect data
- `game/src/foes.js` — creatures, elites, the boss, and their intents
- `game/src/map.js` — the branching tower of rooms
- `game/src/relics.js` — relics and potions
- `game/src/events.js` — strange-room choices
- `game/src/art.js` — code-drawn SVG art
- `game/src/render.js` — all screens as pure functions of state
- `game/src/main.js` — run state, combat rules, input
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
