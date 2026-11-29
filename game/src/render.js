// Lullock's painting: one night sky, one moon, one turning crescent.
// Everything is drawn from code — no images, no fonts to fetch — so the
// app opens offline and looks the same on every machine.
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MOON_GLOW,
  MOON_RADIUS,
  MOON_X,
  MOON_Y,
  PIECE_ARC,
  PIECE_FILL,
  PIECE_RADIUS,
  SKY_BOTTOM,
  SKY_TOP,
  TARGET_ANGLE,
  TARGET_DOTS,
  TEXT_SOFT,
} from './config.js';
import { createRandom } from './random.js';
import { lightLevel, veilAlpha } from './dim.js';

function makeStars(seed, count) {
  const random = createRandom(seed);
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: random() * CANVAS_WIDTH,
      y: random() * CANVAS_HEIGHT * 0.85,
      radius: 0.6 + random() * 1.7,
      twinkle: random() * Math.PI * 2,
      speed: 0.25 + random() * 0.5,
    });
  }
  return stars;
}

function makeCraters(seed) {
  const random = createRandom(seed);
  const craters = [];
  for (let i = 0; i < 7; i += 1) {
    const angle = random() * Math.PI * 2;
    const distance = random() * MOON_RADIUS * 0.55;
    craters.push({
      x: MOON_X + Math.cos(angle) * distance,
      y: MOON_Y + Math.sin(angle) * distance,
      radius: 12 + random() * 26,
    });
  }
  return craters;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = makeStars(20261129, 110);
  const craters = makeCraters(7);
  // A small constellation the crescent settles onto: three stars that
  // sit just past the target arc, so the goal reads without any words.
  const guideStars = [
    { angle: TARGET_ANGLE - 0.16, radius: PIECE_RADIUS + 52 },
    { angle: TARGET_ANGLE, radius: PIECE_RADIUS + 66 },
    { angle: TARGET_ANGLE + 0.16, radius: PIECE_RADIUS + 52 },
  ];

  function drawSky(time, light) {
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, SKY_TOP);
    gradient.addColorStop(1, SKY_BOTTOM);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    for (const star of stars) {
      const glow = 0.45 + 0.55 * Math.abs(Math.sin(time * star.speed + star.twinkle));
      ctx.globalAlpha = light * glow * 0.9;
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(light) {
    ctx.save();
    ctx.globalAlpha = light;
    const glow = ctx.createRadialGradient(MOON_X, MOON_Y, MOON_RADIUS * 0.7, MOON_X, MOON_Y, MOON_RADIUS * 2.1);
    glow.addColorStop(0, MOON_GLOW);
    glow.addColorStop(1, 'rgba(242, 231, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#f2e7c8';
    ctx.beginPath();
    ctx.arc(MOON_X, MOON_Y, MOON_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 175, 130, 0.35)';
    for (const crater of craters) {
      ctx.beginPath();
      ctx.arc(crater.x, crater.y, crater.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTarget(light) {
    ctx.save();
    ctx.strokeStyle = TARGET_DOTS;
    ctx.globalAlpha = light * 0.9;
    ctx.lineWidth = 3;
    ctx.setLineDash([2, 14]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(MOON_X, MOON_Y, PIECE_RADIUS, TARGET_ANGLE - PIECE_ARC / 2, TARGET_ANGLE + PIECE_ARC / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f5ead0';
    for (const star of guideStars) {
      const x = MOON_X + Math.cos(star.angle) * star.radius;
      const y = MOON_Y + Math.sin(star.angle) * star.radius;
      ctx.globalAlpha = light * 0.95;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPiece(angle, light, settled) {
    ctx.save();
    ctx.globalAlpha = light;
    ctx.translate(MOON_X, MOON_Y);
    ctx.rotate(angle);
    // The crescent: a thick arc with soft round ends, warm as lamplight.
    ctx.strokeStyle = PIECE_FILL;
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(233, 217, 168, 0.55)';
    ctx.shadowBlur = settled ? 34 : 16;
    ctx.beginPath();
    ctx.arc(0, 0, PIECE_RADIUS, -PIECE_ARC / 2, PIECE_ARC / 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // A small star rides the crescent's leading tip.
    const tipX = Math.cos(PIECE_ARC / 2) * PIECE_RADIUS;
    const tipY = Math.sin(PIECE_ARC / 2) * PIECE_RADIUS;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCaption(text, alpha) {
    if (!text) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = TEXT_SOFT;
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 46);
    ctx.restore();
  }

  function drawBreathCircle(radius, words, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(245, 234, 208, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(MOON_X, MOON_Y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 234, 208, 0.10)';
    ctx.beginPath();
    ctx.arc(MOON_X, MOON_Y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5ead0';
    ctx.font = '28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(words, MOON_X, MOON_Y + 10);
    ctx.restore();
  }

  function drawVeil(alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.fillStyle = `rgba(4, 6, 16, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
  }

  return {
    // state: { screen, time, progress, angle, settled, breath }
    // screen: 'title' | 'play' | 'breath' | 'done'
    draw(state) {
      const light = state.screen === 'breath' || state.screen === 'done'
        ? lightLevel(1)
        : lightLevel(state.progress);
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      drawSky(state.time, light);
      drawMoon(light);
      if (state.screen === 'play') {
        drawTarget(light);
        drawPiece(state.angle, light, state.settled);
      } else if (state.screen === 'title') {
        // On the title screen the crescent drifts on its own, very slowly,
        // so the first thing the player sees is already turning.
        drawTarget(light);
        drawPiece(state.angle, light, false);
      } else {
        // Settled: the piece rests on its target, dim and quiet.
        drawTarget(light * 0.4);
        drawPiece(TARGET_ANGLE, light, true);
      }
      if (state.screen === 'breath' || state.screen === 'done') {
        drawVeil(0.58);
        if (state.screen === 'breath' && state.breath) {
          drawBreathCircle(state.breath.circleRadius(), state.breath.words(), 0.95);
        }
      } else {
        drawVeil(veilAlpha(state.progress));
      }
      if (state.screen === 'play') {
        const remaining = 1 - state.progress;
        const caption = state.settled
          ? 'settled. the night is dim now…'
          : remaining > 0.6
            ? 'turn the crescent slowly, until it meets the three stars'
            : remaining > 0.25
              ? 'nearly there — softer now'
              : 'almost settled — the night is dimming';
        drawCaption(caption, Math.max(0.25, 1 - state.progress * 0.7));
      }
    },
  };
}
