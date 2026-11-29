// Lullock — boot and the one loop.
// Screens: title → play → (settled) → breath → done. There is no score,
// no timer and no fail state anywhere in this file: the loop only turns
// the piece, dims the night, quiets the hum, and breathes at the end.
//
// ?shot=start|play|end (with &seed=1) stages one fixed scene instead of
// running the loop, paints it twice and sets window.__shotReady.
import { createHum } from './audio.js';
import { createBreath } from './breath.js';
import { createPuzzle } from './puzzle.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const titleOverlay = document.getElementById('title');
const doneOverlay = document.getElementById('done');
const beginButton = document.getElementById('begin');
const againButton = document.getElementById('again');
const caption = document.getElementById('caption');

const puzzle = createPuzzle();
const breath = createBreath();
const hum = createHum();
const renderer = createRenderer(canvas);

const view = {
  screen: 'title',
  time: 0,
  progress: 0,
  angle: puzzle.state.angle,
  settled: false,
  breath: null,
};

let settleAt = 0; // time the piece settled, for the pause before breathing

function showOverlay(which) {
  titleOverlay.classList.toggle('hidden', which !== 'title');
  doneOverlay.classList.toggle('hidden', which !== 'done');
}

function setCaption(text) {
  caption.textContent = text;
}

function beginSession() {
  hum.start();
  view.screen = 'play';
  showOverlay(null);
  setCaption('');
  canvas.focus();
}

function beginBreathing() {
  view.screen = 'breath';
  view.breath = breath;
  breath.begin();
  hum.settleToSleep();
  setCaption('four slow breaths — in, and out');
}

function finishSession() {
  view.screen = 'done';
  view.breath = null;
  showOverlay('done');
  setCaption('');
}

function resetSession() {
  puzzle.setProgress(0);
  settleAt = 0;
  view.screen = 'play';
  view.progress = 0;
  view.settled = false;
  view.breath = null;
  showOverlay(null);
  hum.start();
  hum.setProgress(0);
}

beginButton.addEventListener('click', beginSession);
againButton.addEventListener('click', resetSession);

canvas.addEventListener('pointerdown', (event) => {
  if (view.screen !== 'play') return;
  canvas.classList.add('dragging');
  canvas.setPointerCapture(event.pointerId);
  puzzle.pointerDown(event, canvas);
});
canvas.addEventListener('pointermove', (event) => {
  if (view.screen !== 'play') return;
  puzzle.pointerMove(event, canvas);
});
function endDrag() {
  canvas.classList.remove('dragging');
  puzzle.pointerUp();
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
window.addEventListener('keydown', (event) => {
  if (view.screen !== 'play') return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    puzzle.keyDown(event.key);
  }
});
window.addEventListener('keyup', (event) => {
  puzzle.keyUp(event.key);
});

let lastTime = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000 || 0);
  lastTime = now;
  view.time = now / 1000;

  if (view.screen === 'title') {
    // The crescent drifts on its own behind the title, one slow turn.
    puzzle.state.angle += dt * 0.05;
    view.angle = puzzle.state.angle;
  } else if (view.screen === 'play') {
    puzzle.update(dt);
    view.progress = puzzle.state.progress;
    view.angle = puzzle.state.angle;
    view.settled = puzzle.state.settled;
    hum.setProgress(view.progress);
    if (view.settled && settleAt === 0) settleAt = view.time;
    if (view.settled && view.time - settleAt > 1.5) beginBreathing();
  } else if (view.screen === 'breath') {
    breath.update(dt);
    view.progress = 1;
    view.angle = puzzle.state.angle;
    if (breath.state.finished) finishSession();
  }

  renderer.draw(view);
  requestAnimationFrame(frame);
}

function runShot(name) {
  const staged = stageShot(name, puzzle, breath);
  if (!staged) return false;
  view.screen = staged.screen;
  view.progress = staged.progress;
  view.angle = puzzle.state.angle;
  view.settled = puzzle.state.settled;
  view.breath = staged.breath;
  if (staged.screen === 'breath') hum.settleToSleep();
  showOverlay(null);
  setCaption('');
  let painted = 0;
  function paint() {
    renderer.draw(view);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
  return true;
}

if (shot) {
  if (!runShot(shot)) setCaption('');
  // A staged shot never starts the loop: the picture stays exactly as set.
} else {
  showOverlay('title');
  requestAnimationFrame(frame);
}
