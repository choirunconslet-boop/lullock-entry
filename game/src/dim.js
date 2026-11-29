// Dimming: a smooth curve from the opening light to the settled dark.
// The veil deepens slowly with progress, and the stars and moon lose a
// little of their brightness with it — no sudden jump, ever.
import { DIM_MAX_ALPHA } from './config.js';

// Ease the raw progress so the first turns dim almost nothing and the
// last turns dim the most: the night closes in as the piece settles.
export function dimCurve(progress) {
  const p = Math.min(1, Math.max(0, progress));
  return p * p * (3 - 2 * p);
}

export function veilAlpha(progress) {
  return DIM_MAX_ALPHA * dimCurve(progress);
}

// How bright the stars and moon stay: 1 at the start, about half at settle.
export function lightLevel(progress) {
  return 1 - 0.45 * dimCurve(progress);
}

// The breathing cue sits in the deepest dark.
export function sleepAlpha() {
  return DIM_MAX_ALPHA;
}
