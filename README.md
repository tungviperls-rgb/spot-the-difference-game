[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tungviperls-rgb/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tungviperls-rgb/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Twin Gardens — Spot the Difference

A hand-painted (in code!) spot-the-difference game. Two near-identical
pictures sit side by side — an original and its twin — and the twin is hiding
**7 sneaky changes**. Every scene is drawn procedurally on canvas: no images,
no fonts, no libraries, no network.

## The three scenes

1. **The Garden Café** — a sunny terrace with a striped parasol, an apple
   tree, string lights and Miso the cat.
2. **Harbor at Sunset** — sailboats on glittering water, a striped
   lighthouse, harbour houses and a fisherman's dock.
3. **The Cozy Library** — a lamplit bookcase, a crackling fireplace, and a
   cat asleep on the rug.

Each difference is a small story: a sign that now says TEA, a lantern that
went out, a clock that jumped an hour…

## How to play

- **Click** either picture to mark a difference. A green ring with a tick
  appears on **both** panels, with a chime and a score popup.
- Or play by keyboard: **arrow keys** steer the purple ring, **Enter/Space**
  guesses, **H** spends a hint (a pulsing ring around one hiding place),
  **R** restarts, **1/2/3** jump between levels, **Esc** opens the menu.
- The HUD always shows **"X of 7 found · Y remain"** with progress dots,
  plus timer, score and mistakes.
- Wrong guesses shake the panel, flash a red ✕, and add a **+5 second**
  time penalty. Combos of finds in a row earn bonus points.
- Finish a level for a star rating (time, mistakes and hints all count),
  a time bonus, and the next scene.

Sounds are tiny WebAudio synth chimes — no audio files.

## Run it

Serve the `game/` folder with any static server and open it in desktop
Chrome, for example:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

The game is split into ES modules, so serve it over HTTP rather than
opening it as a `file://` page.

Deterministic screenshot states are built in:
`index.html?shot=play|start|level2|win&seed=1`.

## Hand-in

`main.ts` (Node 22) copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json` using
`buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p /tmp/spot-out && MAKEFUN_OUTPUT_DIR=/tmp/spot-out node main.ts
```

## Source layout

- `game/index.html` — page shell, HUD, panels and overlays
- `game/src/main.js` — game state, input, markers, scoring, timer
- `game/src/scene-garden.js` / `scene-harbor.js` / `scene-library.js` —
  the three painted scenes and their 7 differences each
- `game/src/draw-helpers.js` — flat-illustration primitives (clouds, cats…)
- `game/src/audio.js` — WebAudio chimes, thuds and fanfares

MIT licensed — see `LICENSE`.
