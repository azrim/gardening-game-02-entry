# AGENT.md — Sunny Acres: Four Seasons

Notes for the next agent working on this entry.

## What this is

A make.fun bounty entry: "Make the best gardening game"
(`best-gardening-game-20261201-2200`). A timed four-season garden on a
1280x720 canvas, all art drawn in code, all sound synthesized with WebAudio,
no assets, no network.

## How it is built

- `makefun init` was run first in this repo (anchor round 34453212), before
  any game code was written. Do not rewrite history before that root commit.
- The game is plain classic `<script>` tags in load order; every reference
  resolves inside `game/`.
- The only randomness is the seeded RNG in `game/src/random.js`. The game
  never calls `Math.random` for logic (one exception: the noise buffer in
  `sound.js`, which affects no game state).
- `game/src/shots.js` drives the four screenshots through the real rules
  with a fixed-step autopilot. If a scene looks wrong, fix the game or the
  autopilot, never fake the pixels.

## Balance targets

- Perfect play reaches the 1,200-coin goal around day 8.
- A human at about one action a second reaches it around day 16-18.
- Water is the binding constraint: can holds 6, refill is 1/s at the pond,
  one watering is 3 water units, a plot drinks 1 unit per 3 seconds.

## Verifying

- `MAKEFUN_OUTPUT_DIR=out <node26> main.ts` writes `out/game`,
  `out/screenshots`, `out/dossier.json`.
- Determinism: run it twice into two dirs and compare the trees.
- Grader-like reproduction: run as uid 65534 with a writable output dir.
- Screenshots: serve `game/` locally, headless Chrome
  `--screenshot --window-size=1280,780`, then crop to 1280x720 and convert
  to JPEG (each at most 256 KiB). Headless Chrome trims the bottom of the
  frame, which is why the window is 60 px taller than the crop.

## Rules that must not be broken

- Never read, copy or diff anything in the sibling reference repo
  `~/workspace/makefun/gardening-game-repo`. Everything here was composed
  fresh from the prose brief.
- Never copy the kit's `starter/` code. `vendor/makefun-game.ts` is the one
  file copied unchanged from the kit, as allowed.
- `main.ts` must only clear entries inside `out/game` and `out/screenshots`,
  never remove the output directory itself.
- Never run `makefun register`. This bounty is free; never pay anything.
