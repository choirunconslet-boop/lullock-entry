[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/choirunconslet-boop/lullock-entry/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/choirunconslet-boop/lullock-entry/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

An original, playable web app for desktop Chrome. No install, no network,
no score, no timer, no fail state — one slow session that winds an adult
down for sleep.

## How to open it

Serve `game/` with any static server and open `index.html`, for example:

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome.

## How a session goes

1. **Title** — the crescent drifts slowly behind the title. Press
   **Begin** (this starts the soft hum; browsers only allow sound after
   a gesture).
2. **Play** — one crescent piece turns around a moon. Drag it in a slow
   circle, or nudge it with the ← → keys, until it meets the three guide
   stars at the bottom. The piece can only turn at a gentle pace: dragging
   harder is damped away, so the session can never spin or rush.
3. **Dimming and quieting** — as the piece travels toward its target, the
   night darkens (a veil deepens to 58%) and the hum fades from a soft
   level to a whisper. Both follow the same smooth curve, so there is
   never a sudden jump in light or volume.
4. **Breathing cue** — when the crescent settles, it glows softly, and
   after a short pause the session closes on four slow breaths (in 4 s,
   out 6 s), shown as a circle that grows as you breathe in and shrinks
   as you breathe out, with the words "breathe in…" / "breathe out…".
5. **Goodnight** — "Goodnight." and a **Begin again** button. That is the
   whole session.

## What I built

- `game/index.html` + `game/style.css` — the page and its dim palette.
- `game/src/main.js` — boot and the one loop; screens title → play →
  breath → done.
- `game/src/puzzle.js` — the rotating crescent: drag / arrow-key turning,
  capped speed, progress from the distance left to the target.
- `game/src/dim.js` — the smooth dimming curve shared by light and sound.
- `game/src/audio.js` — the hum: three low sine tones through a low-pass
  filter, made by the browser itself. No audio files.
- `game/src/breath.js` — the four-breath closing cue.
- `game/src/render.js` — all canvas painting: sky, stars, moon, crescent,
  target arc, breathing circle. No images.
- `game/src/shots.js` + `game/src/config.js` + `game/src/random.js` —
  screenshot staging, the session's pace constants, and a seeded random
  so the stars never jump between screenshots.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `screenshots/` — three real renders of the app's own code: the puzzle
  near its start (bright), mid-session (half dimmed), and the closing
  breathing cue (dimmest).

## Screenshots

- `1-start.jpg` — start: crescent far from its target, scene bright.
- `2-play.jpg` — mid-session: crescent halfway round, scene half dimmed.
- `3-end.jpg` — end: the breathing cue, scene at its dimmest.

## License

MIT — see `LICENSE`.
