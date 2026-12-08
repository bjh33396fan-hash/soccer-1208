// ROLE: the crowd — terraced stands of little supporters (shirt, head,
// raised arms) under corner floodlights, who leap in a wave when a goal
// goes in. Supporters are placed once from a seed, never at random.
import { VIEW, STAND, PITCH } from './config.js';
import { mulberry32 } from './state.js';

const PALETTE = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#e2e8f0', '#a78bfa'];
const SKIN = ['#f1c27d', '#8d5524', '#ffdbac', '#c68642', '#e0ac69'];
const HAIR = ['#1c1917', '#713f12', '#d6d3d1', '#92400e', '#44403c'];

export function buildCrowd(seed) {
  const rng = mulberry32(seed ^ 0x5f3759df);
  const fans = [];
  for (const stand of ['top', 'bottom']) {
    const y0 = stand === 'top' ? 8 : VIEW.h - STAND.bottom + 8;
    for (let row = 0; row < 3; row++) {
      for (let x = 14; x < VIEW.w - 10; x += 12) {
        if (rng() < 0.12) continue; // gaps: stairs and empty seats
        fans.push({
          x: x + (rng() - 0.5) * 4,
          y: y0 + row * 12,
          c: PALETTE[Math.floor(rng() * PALETTE.length)],
          skin: SKIN[Math.floor(rng() * SKIN.length)],
          hair: HAIR[Math.floor(rng() * HAIR.length)],
          umbrella: rng() < 0.3,
          cheer: rng() < 0.55,
          ph: rng() * Math.PI * 2,
        });
      }
    }
  }
  return fans;
}

function drawFan(ctx, d, time, energy) {
  // Idle sway, then a real leap when the crowd erupts: cheerers jump
  // highest with both arms up, umbrella holders bounce in place.
  const leap = energy > 0
    ? Math.abs(Math.sin(time * 6 + d.ph)) * 10 * energy * (d.umbrella ? 0.3 : 1)
    : Math.sin(time * 1.5 + d.ph) * 0.7;
  const y = d.y - leap;
  const armsUp = energy > 0.45 && d.cheer && !d.umbrella;
  if (armsUp) {
    ctx.strokeStyle = d.skin;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(d.x - 3, y + 3);
    ctx.lineTo(d.x - 6, y - 3);
    ctx.moveTo(d.x + 3, y + 3);
    ctx.lineTo(d.x + 6, y - 3);
    ctx.stroke();
  }
  // Body: the shirt, a small rounded torso under the head.
  ctx.fillStyle = d.c;
  ctx.beginPath();
  ctx.ellipse(d.x, y + 5, 4.3, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head: skin, with a hair cap on top.
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(d.x, y - 2, 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.hair;
  ctx.beginPath();
  ctx.arc(d.x, y - 2.6, 3.1, Math.PI, 0);
  ctx.fill();
  // Umbrellas stay up in the rain — except in the arms-up celebration.
  if (d.umbrella && !armsUp) {
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(d.x, y - 5);
    ctx.lineTo(d.x, y - 1);
    ctx.stroke();
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, y - 5, 6.4, Math.PI, 0);
    ctx.fill();
  }
}

export function drawCrowd(ctx, fans, time, energy) {
  ctx.save();
  // Terraces: three stepped bands per stand, a lit fascia at the front.
  for (const stand of ['top', 'bottom']) {
    const y0 = stand === 'top' ? 0 : VIEW.h - STAND.bottom;
    const bandH = (stand === 'top' ? STAND.top : STAND.bottom) / 3;
    for (let row = 0; row < 3; row++) {
      ctx.fillStyle = row % 2 ? '#0d1626' : '#111c30';
      ctx.fillRect(0, y0 + row * bandH, VIEW.w, bandH + 1);
    }
    ctx.fillStyle = '#26354d';
    if (stand === 'top') ctx.fillRect(0, STAND.top - 4, VIEW.w, 4);
    else ctx.fillRect(0, VIEW.h - STAND.bottom, VIEW.w, 4);
  }
  // Corner floodlights: a warm halo over each stand end, a bright lamp.
  for (const [lx, ly] of [[26, 28], [VIEW.w - 26, 28], [26, VIEW.h - 28], [VIEW.w - 26, VIEW.h - 28]]) {
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 120);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.20)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 120, ly - 120, 240, 240);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(lx - 7, ly - 3, 14, 6);
  }
  for (const d of fans) drawFan(ctx, d, time, energy);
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
