# AGENT.md — Lullock

Entry for the make.fun bounty "Lullock: the bedtime puzzle that dims you
to sleep" (`u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95`).

## What this is

A complete, original, playable web app (desktop Chrome, offline, static
files under `game/`). One slow rotating puzzle: a crescent piece turns
around a moon until it settles on three guide stars; the scene dims and
the hum quiets as it goes; the session closes on four slow breaths. No
score, no timer, no fail state, no fast action.

## Layout

- `main.ts` — hand-in program (Node 22, stdlib only). Copies `game/` and
  `screenshots/` to `$MAKEFUN_OUTPUT_DIR` (default `/output`) and writes
  `dossier.json` via `vendor/makefun-game.ts` (the kit's copy, unchanged).
- `game/index.html`, `game/style.css` — page and palette.
- `game/src/` — one file per job: `main.js` (boot/loop/screens),
  `puzzle.js` (rotation + progress), `dim.js` (dimming curve),
  `audio.js` (WebAudio hum, generated), `breath.js` (breathing cue),
  `render.js` (canvas painting), `shots.js` (screenshot staging),
  `config.js` (pace constants), `random.js` (seeded random).
- `screenshots/` — `1-start.jpg`, `2-play.jpg`, `3-end.jpg`: real headless
  Chrome renders of the app's own code at `?shot=start|play|end&seed=1`,
  1280×800 JPEGs.

## Verify locally

```sh
python3 -m http.server 8080 --directory game   # open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## Notes

- All art and sound are generated in code; the app loads nothing over
  the network and ships no image or audio files.
- Turning speed is capped (`MAX_TURN_PER_SECOND` in `config.js`), so the
  session stays slow no matter how the player drags.
- `settleAt` resets on "Begin again", and `puzzle.refresh()` assigns
  `settled` (never only sets it) so a replay can turn the piece again.
