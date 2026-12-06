# STARFALL CARTOGRAPHER

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/spasysol/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/spasysol/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**7 systems · 18 planets · 20 named sites — chart the Reach, or run out of fuel trying.**

A complete original 2D space exploration game, built on the VOIDCHART ENGINE.
You are a cartographer-pilot mapping the Reach, a cluster of seven star systems
nobody has fully charted. Fly between systems on the galaxy chart, scan planets,
mine ore, trade at stations, dodge asteroid belts and solar flares, outrun
pirates, and fill in the map — one discovery at a time.

## How to play

- **Fly:** W A S D or arrow keys to thrust and steer; SPACE brakes. Your ship
  drifts, so burn early and coast.
- **Plot a route:** press G for the galaxy chart, click a system, then ENTER or
  TRAVEL. Every light-year costs fuel — a route is a decision.
- **Explore a system:** click a planet or site to autopilot there. Fly close and
  press S to scan it; hold M near a planet or asteroid belt to mine ore.
- **Trade:** press T near a station (or anywhere) to sell ore, buy fuel and
  install upgrades: Engine Mk II, Cargo Hold, Scanner Array, Shield Plating.
- **Survive:** asteroid belts dent hulls, solar flares in Tharros and Kestrel
  burn it, and pirate skiffs demand 80 credits — pay them off (P) or outrun them.
- **Win the run:** chart 12 planets and discover 12 sites to complete the Reach.
  Six missions pay credits as you go; your rank climbs from ROOKIE to
  STARFALL MASTER, with medals for surveying, wayfaring and anomaly hunting.

The sidebar always shows your ship's resources, the star map, the captain's
log of everything found, and your missions — the whole run at a glance.

## Screenshot states

Open `game/index.html` with a query to jump into a rich mid-game state:

- `?demo=map` — galaxy chart, mid-route to Kestrel Reach
- `?demo=orbit` — holding orbit near Veyl III, scan array warm
- `?demo=surface` — closing on volcanic Tharros Prime, scan in progress

Without a query the game starts fresh in Solara with a full tutorial log.

## Tech

Static files only — no build step, no network requests. Open `game/index.html`
in desktop Chrome and play. Sound is synthesised WebAudio (no files).

- `game/src/data.js` — the Reach: systems, planets, sites, upgrades, missions
- `game/src/state.js` — game state and demo presets
- `game/src/engine.js` — canvas core: starfields, asteroids, ship and planet art
- `game/src/game.js` — rules: flight, routing, scanning, mining, trade, hazards
- `game/src/render.js` — system view, galaxy chart, minimap and HUD
- `game/src/missions.js` — mission summaries, ranks and medals
- `game/src/audio.js` — synthesised sound effects and ambient drone
- `game/src/main.js` — entry point: input, loop and wiring
