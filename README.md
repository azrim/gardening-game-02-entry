# Sunny Acres: Four Seasons

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/azrim/gardening-game-02-entry/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/azrim/gardening-game-02-entry/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A timed four-season garden game, made for the make.fun "Make the best gardening game" bounty. Everything is drawn in code on one canvas and every sound is synthesized with WebAudio: no image, audio or font files, no network requests.

## The game

You have twenty days, five per season, twenty seconds a day. Plant, water, harvest, and earn **1,200 coins** before winter ends to win the Harvest Festival.

- **24 plots** in four beds. Four crops, each with seasons it loves: Carrot grows anywhere, Tomato loves Spring and Summer, Pumpkin loves Summer and Autumn, Kale loves Autumn and Winter. Planting out of season still works, at half speed.
- **Water is the binding constraint.** One watering feeds a plot for three growth ticks, the can holds six waterings, and the pond refills it at one unit a second. You cannot tend everything: choose.
- **Aphids** land from day two. Click them to squash them before they stall a crop.
- **Withered crops** must be dug out with the spade.
- **Combos:** harvests chained within three seconds pay up to double.

## How to play

| Input | Action |
| --- | --- |
| Keys 1-4 or click a seed packet | Select a crop to plant |
| Click an empty plot | Plant the selected crop |
| Key 5 / click the can | Watering can |
| Click a plot | Water it (or harvest it when ripe) |
| Key 6 / click the spade | Dig out a withered crop |
| R or click the pond | Refill the can |
| P | Pause |
| M | Mute |
| Enter | Start / restart |

## Run it

Serve `game/` with any static server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
```

Screenshot scenes are scripted in `game/src/shots.js` and play the real rules forward from a fresh world: open `index.html?shot=cover&seed=7`, `?shot=mid&seed=11`, `?shot=late&seed=23` or `?shot=winter&seed=5`.

## Layout

- `game/index.html` — page shell
- `game/src/config.js` — tuning, crops, layout, palettes
- `game/src/random.js` — seeded RNG (the game's only randomness)
- `game/src/world.js` — state, growth, pests, scoring
- `game/src/input.js` — keyboard and mouse
- `game/src/render.js` — canvas drawing, HUD, title and game-over screens
- `game/src/shots.js` — scripted screenshot scenes with a fixed-step autopilot
- `game/src/sound.js` — WebAudio synth effects
- `game/src/main.js` — boot and game loop
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT. See [LICENSE](LICENSE).
