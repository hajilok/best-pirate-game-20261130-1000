[![make.fun · best-pirate-game-20261130-1000](https://make.fun/badge/best-pirate-game-20261130-1000.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?ref=41fw6r6c)
[![rank](https://make.fun/badge/best-pirate-game-20261130-1000/hajilok/best-pirate-game-20261130-1000/rank.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/best-pirate-game-20261130-1000/hajilok/best-pirate-game-20261130-1000/reward.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?ref=41fw6r6c)

# Saltwind Corsairs — a pirate brig that trades rum for spice and answers every broadside with a louder one

A complete 2D pirate game in plain JavaScript, no libraries, no network. Steer the brig **Saltwind Corsair** across a charted sea of five islands and five trade ports, where the wind decides how fast you sail, every crate of cargo you load slows the ship, and every hand you hire reloads the guns faster.

## Play

- **WASD / Arrow keys** — steer the helm, raise and lower sail (W/S trim canvas)
- **Mouse** — aims the cannons; the firing arc is drawn on the water
- **SPACE** — fire a broadside (5 balls fanning across the arc)
- **E** — trade at a port: sell your manifest, or buy the local good cheap and sell it dear two ports over
- **H** — hire crew at a port (faster reloads, more mouths to feed)
- **P** — pause (becalmed); **R** — refloat after your hull hits zero
- **Treasure barrels** — sail over a floating barrel to fish up its gold

Enemy sails patrol the horizon and engage when you come close — sink one and take her prize gold. Run aground on an island and your hull pays for it. Deliver cargo, grow rich, stay afloat.

## Why the sea works the way it does

- **Wind** veers slowly and gusts in cycles; running before it is fast, beating into it is slow — the wind compass (top right) shows direction and strength.
- **Cargo vs speed vs guns**: each crate costs ~2.4 px/s of speed; each crew hand shaves ~0.055s off the broadside reload. A heavy spice hold is slow but rich.
- **The charted sea**: grid, compass rose, named islands and ports — the same chart the screenshots are taken from.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

```sh
python3 -m http.server 8321 --directory game
# open http://localhost:8321/
```

Scripted demo states for screenshots live in `game/src/shots.js` (`?shot=cover`, `?shot=sail`, `?shot=battle`).

## Layout

- `game/index.html` — page shell, canvas only
- `game/src/config.js` — tuning numbers and palette
- `game/src/random.js` — deterministic seeded random (mulberry32)
- `game/src/input.js` — keyboard and mouse
- `game/src/wind.js` — wind model and point-of-sail speed
- `game/src/world.js` — islands, ports, chart furniture
- `game/src/ship.js` — player brig physics
- `game/src/enemy.js` — enemy sail AI (patrol / engage)
- `game/src/cannons.js` — broadsides, firing arc, cannonballs
- `game/src/cargo.js` — crew, hold, and the port market
- `game/src/render.js` — sea, ships, HUD (crew & cargo panel, wind compass)
- `game/src/main.js` — game loop (fixed 1/60s steps) and title / pause / game-over screens
- `game/src/shots.js` — deterministic demo states for screenshots
- `main.ts` — hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
