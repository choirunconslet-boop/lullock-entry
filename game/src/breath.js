// The closing breathing cue: four slow breaths, in for four seconds and
// out for six, shown as a circle that grows as you breathe in and shrinks
// as you breathe out. No counting, no score — just the words and the circle.
import {
  BREATHS,
  BREATH_CIRCLE_MAX,
  BREATH_CIRCLE_MIN,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
} from './config.js';

export function createBreath() {
  const state = {
    active: false,
    breath: 0, // which breath, 0-based
    phase: 'in', // 'in' | 'out'
    phaseTime: 0, // seconds into the current phase
    finished: false,
  };

  function phaseLength() {
    return state.phase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  return {
    state,
    begin() {
      state.active = true;
      state.breath = 0;
      state.phase = 'in';
      state.phaseTime = 0;
      state.finished = false;
    },
    update(dt) {
      if (!state.active || state.finished) return;
      state.phaseTime += dt;
      if (state.phaseTime >= phaseLength()) {
        state.phaseTime = 0;
        if (state.phase === 'in') {
          state.phase = 'out';
        } else {
          state.breath += 1;
          if (state.breath >= BREATHS) {
            state.finished = true;
            state.active = false;
          } else {
            state.phase = 'in';
          }
        }
      }
    },
    // 0..1 through the current phase, eased, for the circle's size.
    circleProgress() {
      const t = Math.min(1, state.phaseTime / phaseLength());
      const eased = ease(t);
      return state.phase === 'in' ? eased : 1 - eased;
    },
    circleRadius() {
      return BREATH_CIRCLE_MIN + (BREATH_CIRCLE_MAX - BREATH_CIRCLE_MIN) * this.circleProgress();
    },
    words() {
      if (state.finished) return 'goodnight.';
      return state.phase === 'in' ? 'breathe in…' : 'breathe out…';
    },
    // 0..1 through the whole cue, for fading the cue in at its start.
    overall() {
      const total = BREATHS * (BREATH_IN_SECONDS + BREATH_OUT_SECONDS);
      const done = state.breath * (BREATH_IN_SECONDS + BREATH_OUT_SECONDS)
        + state.phaseTime
        + (state.phase === 'out' ? BREATH_IN_SECONDS : 0);
      return Math.min(1, done / total);
    },
  };
}
