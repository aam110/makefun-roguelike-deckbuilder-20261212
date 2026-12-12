# ♨ CINDERWAKE — 3 Acts, 36 Cards, 18 Relics, 15 Foes

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/aam110/makefun-roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/aam110/makefun-roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser: Wren the Ash-Warden climbs
three named acts — the Ashen Stair, the Glass Furnace, the Crown of Coals —
through a branching map of named rooms that ends in a boss fight.

## The run

- **Deck & hand** — a 10-card starter deck grows by drafting 1 of 3 reward
  cards after every victory; draw, discard and exhaust piles are counted live.
- **Energy counter** — 3 energy a turn; every card shows its cost orb, rarity
  frame (Starter/Common/Uncommon/Rare/Curse) and rules text.
- **Enemies with intents** — 15 named foes telegraph their next move
  (⚔ damage, 🛡 block, ↑ strength, ✦ sap) so every turn is a plan.
- **Map of rooms** — 8 floors per act of Fight / ELITE / Shop / Rest / Event
  rooms branching to a BOSS room that ends the run; win and the next act opens.
- **18 named relics**, gold, shops with prices, rest-or-forge choices, a deck
  viewer, run timer, floor counter, and a results screen with final score.

## Play

Open `game/index.html` in desktop Chrome (any static server works; no network
requests, no build step). Click a card, then a foe. Keys: `1-5` select/play,
`E` end turn, `D` deck viewer, `M` leave shop, `R` new seeded run.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into `$MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json` with
`buildDossier` from the vendored `vendor/makefun-game.ts`.

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
