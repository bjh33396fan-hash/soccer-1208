// ROLE: the crowd — two terraced stands of umbrella dots that ripple in a
// wave when a goal goes in. Dots are placed once from a seed, never at random.
import { VIEW, STAND, PITCH } from './config.js';
import { mulberry32 } from './state.js';

const PALETTE = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#e2e8f0', '#a78bfa'];

export function buildCrowd(seed) {
  const rng = mulberry32(seed ^ 0x5f3759df);
  const dots = [];
  for (const stand of ['top', 'bottom']) {
    const y0 = stand === 'top' ? 4 : VIEW.h - STAND.bottom + 6;
    for (let row = 0; row < 3; row++) {
      for (let x = 14; x < VIEW.w - 10; x += 13) {
        if (rng() < 0.14) continue; // gaps: stairs and empty seats
        dots.push({
          x: x + (rng() - 0.5) * 5,
          y: y0 + row * 15 + (rng() - 0.5) * 4,
          c: PALETTE[Math.floor(rng() * PALETTE.length)],
          r: 3.4 + rng() * 1.6,
          umbrella: rng() < 0.4,
          ph: rng() * Math.PI * 2,
        });
      }
    }
  }
  return dots;
}

export function drawCrowd(ctx, dots, time, energy) {
  ctx.save();
  ctx.fillStyle = '#0b1526';
  ctx.fillRect(0, 0, VIEW.w, STAND.top);
  ctx.fillRect(0, VIEW.h - STAND.bottom, VIEW.w, STAND.bottom);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, STAND.top - 4, VIEW.w, 4);
  ctx.fillRect(0, VIEW.h - STAND.bottom, VIEW.w, 4);
  for (const d of dots) {
    const wave = energy > 0 ? Math.sin(time * 7 + d.x * 0.03 + d.ph) * 9 * energy : 0;
    const y = d.y + wave;
    if (d.umbrella) {
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(d.x, y - 2, d.r + 2.5, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain over the stands: thin streaks, drawn from the same clock.
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 40; i++) {
    const x = ((i * 173 + time * 60) % (VIEW.w + 40)) - 20;
    const y = (i * 97 + time * 320) % (VIEW.h + 20);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 12);
  }
  ctx.stroke();
  ctx.restore();
}
