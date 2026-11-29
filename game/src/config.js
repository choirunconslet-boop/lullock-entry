// Lullock — one place for every number that shapes the session's pace.
// Nothing here is a score, a timer or a fail state: these are slowness knobs.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// The moon the puzzle turns around, and the crescent piece that rides it.
export const MOON_X = 640;
export const MOON_Y = 370;
export const MOON_RADIUS = 185;
export const PIECE_RADIUS = 238; // centre-line of the crescent's arc
export const PIECE_ARC = Math.PI * 0.62; // how long the crescent is, in radians
export const TARGET_ANGLE = Math.PI * 0.5; // straight down: where the crescent settles
export const START_ANGLE = TARGET_ANGLE - 2.45; // about 140 degrees away at the start
export const SETTLE_TOLERANCE = 0.09; // radians: close enough to count as settled

// How fast the piece is allowed to turn. Dragging harder than this is damped
// away, so the session can never spin, rush or startle.
export const MAX_TURN_PER_SECOND = 0.55; // radians per second, gentle
export const KEY_TURN_PER_SECOND = 0.35;

// Dimming and quieting follow the same progress, 0 at the start to 1 settled.
export const DIM_MAX_ALPHA = 0.58; // the dark veil at full settle
export const HUM_START_GAIN = 0.12;
export const HUM_END_GAIN = 0.02;

// The closing breathing cue: four slow breaths, in for 4 s, out for 6 s.
export const BREATHS = 4;
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_CIRCLE_MIN = 62;
export const BREATH_CIRCLE_MAX = 148;

// Palette: low contrast, warm moon against deep indigo night.
export const SKY_TOP = '#1b2447';
export const SKY_BOTTOM = '#0b0f22';
export const MOON_FILL = '#f2e7c8';
export const MOON_GLOW = 'rgba(242, 231, 200, 0.20)';
export const PIECE_FILL = '#e9d9a8';
export const TARGET_DOTS = 'rgba(233, 217, 168, 0.35)';
export const TEXT_SOFT = '#c9cede';
