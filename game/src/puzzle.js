// The puzzle: one crescent piece turning slowly around the moon.
// The player drags it in a circle, or nudges it with the arrow keys.
// Progress is simply how much of the way from the start angle to the
// target angle the piece has travelled — there is no score and no timer,
// only the distance left to settle.
import {
  KEY_TURN_PER_SECOND,
  MAX_TURN_PER_SECOND,
  MOON_X,
  MOON_Y,
  SETTLE_TOLERANCE,
  START_ANGLE,
  TARGET_ANGLE,
} from './config.js';

function angleDistance(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export function createPuzzle() {
  const startDistance = angleDistance(START_ANGLE, TARGET_ANGLE);
  const state = {
    angle: START_ANGLE,
    progress: 0,
    settled: false,
    dragging: false,
    lastPointerAngle: 0,
    keysHeld: new Set(),
  };

  function refresh() {
    const remaining = angleDistance(state.angle, TARGET_ANGLE);
    state.progress = Math.min(1, Math.max(0, 1 - remaining / startDistance));
    // Assigned, not only ever set: turning the piece away from the target
    // after a settle (Begin again) must un-settle it, or it could never move.
    state.settled = remaining <= SETTLE_TOLERANCE;
  }

  function turnBy(delta, dt) {
    if (state.settled) return;
    // Whatever the input, the piece may only turn so fast per second.
    const cap = MAX_TURN_PER_SECOND * dt;
    const clamped = Math.max(-cap, Math.min(cap, delta));
    state.angle += clamped;
    refresh();
  }

  function pointerAngle(event, canvas) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return Math.atan2(y - MOON_Y, x - MOON_X);
  }

  return {
    state,
    refresh,
    // Keyboard: holding an arrow turns the piece at a fixed gentle pace.
    update(dt) {
      if (state.settled) return;
      let direction = 0;
      if (state.keysHeld.has('ArrowLeft')) direction -= 1;
      if (state.keysHeld.has('ArrowRight')) direction += 1;
      if (direction !== 0) turnBy(direction * KEY_TURN_PER_SECOND * dt, dt);
    },
    pointerDown(event, canvas) {
      state.dragging = true;
      state.lastPointerAngle = pointerAngle(event, canvas);
    },
    pointerMove(event, canvas) {
      if (!state.dragging) return;
      const now = pointerAngle(event, canvas);
      let delta = now - state.lastPointerAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      state.lastPointerAngle = now;
      turnBy(delta, 1 / 60);
    },
    pointerUp() {
      state.dragging = false;
    },
    keyDown(key) {
      if (key === 'ArrowLeft' || key === 'ArrowRight') state.keysHeld.add(key);
    },
    keyUp(key) {
      state.keysHeld.delete(key);
    },
    // For screenshots and tests: place the piece at an exact progress.
    setProgress(progress) {
      const p = Math.min(1, Math.max(0, progress));
      const sign = TARGET_ANGLE >= START_ANGLE ? 1 : -1;
      state.angle = TARGET_ANGLE - sign * startDistance * (1 - p);
      refresh();
    },
  };
}
