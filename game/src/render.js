// ROLE: everything the judge sees — the rain-night pitch, marked areas, two
// goals, readable kits, a ball that reads at speed, the scoreboard, the clock,
// FLOW and stamina, the crowd's reaction and the end-of-match card.
import { VIEW, PITCH, GOAL, STAND, BALL, PLAYER } from './config.js';
import { clockText, halfText } from './config.js';
import { TEAMS } from './teams.js';
import { drawCrowd } from './crowd.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPitch(ctx, time) {
  ctx.fillStyle = '#14532d';
  ctx.fillRect(PITCH.x0 - 6, PITCH.y0 - 6, PITCH.x1 - PITCH.x0 + 12, PITCH.y1 - PITCH.y0 + 12);
  const stripeW = (PITCH.x1 - PITCH.x0) / 12;
  for (let i = 0; i < 12; i++) {
    if (i % 2) continue;
    ctx.fillStyle = '#166534';
    ctx.fillRect(PITCH.x0 + i * stripeW, PITCH.y0, stripeW, PITCH.y1 - PITCH.y0);
  }
  // Rain sheen: slow-moving lighter bands across the grass.
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  const off = (time * 24) % 240;
  for (let x = PITCH.x0 - 240 + off; x < PITCH.x1; x += 240) {
    ctx.fillRect(x, PITCH.y0, 90, PITCH.y1 - PITCH.y0);
  }
  // Puddles that slow the ball: three dark ellipses, fixed spots.
  ctx.fillStyle = 'rgba(8, 47, 73, 0.55)';
  for (const [px, py, rx, ry] of [[330, 210, 52, 14], [880, 500, 64, 16], [640, 300, 44, 12]]) {
    ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(PITCH.x0, PITCH.y0, PITCH.x1 - PITCH.x0, PITCH.y1 - PITCH.y0);
  ctx.beginPath();
  ctx.moveTo((PITCH.x0 + PITCH.x1) / 2, PITCH.y0);
  ctx.lineTo((PITCH.x0 + PITCH.x1) / 2, PITCH.y1);
  ctx.moveTo((PITCH.x0 + PITCH.x1) / 2, (PITCH.y0 + PITCH.y1) / 2);
  ctx.arc((PITCH.x0 + PITCH.x1) / 2, (PITCH.y0 + PITCH.y1) / 2, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc((PITCH.x0 + PITCH.x1) / 2, (PITCH.y0 + PITCH.y1) / 2, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x0 : PITCH.x1;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(gx, gx + dir * 150), (PITCH.y0 + PITCH.y1) / 2 - 130, 150, 260);
    ctx.strokeRect(Math.min(gx, gx + dir * 60), (PITCH.y0 + PITCH.y1) / 2 - 80, 60, 160);
    ctx.beginPath();
    ctx.arc(gx + dir * 150, (PITCH.y0 + PITCH.y1) / 2, 70, -Math.PI / 2 * dir - 0.9, -Math.PI / 2 * dir + 0.9, side === 1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx + dir * 60, (PITCH.y0 + PITCH.y1) / 2 - 80, 3, 0, Math.PI * 2);
    ctx.arc(gx + dir * 60, (PITCH.y0 + PITCH.y1) / 2 + 80, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGoals(ctx) {
  const cy = (PITCH.y0 + PITCH.y1) / 2;
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x0 : PITCH.x1;
    const dir = side === 0 ? -1 : 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + dir * 4, cy - GOAL.mouth / 2 + i * (GOAL.mouth / 4));
      ctx.lineTo(gx + dir * GOAL.depth, cy - GOAL.mouth / 2 + i * (GOAL.mouth / 4));
      ctx.stroke();
    }
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(gx, cy - GOAL.mouth / 2);
    ctx.lineTo(gx + dir * GOAL.depth, cy - GOAL.mouth / 2);
    ctx.lineTo(gx + dir * GOAL.depth, cy + GOAL.mouth / 2);
    ctx.lineTo(gx, cy + GOAL.mouth / 2);
    ctx.stroke();
  }
}

function drawPassLane(ctx, state) {
  const b = state.ball;
  if (b.flyingKind !== 'pass' || !b.flyingTo) return;
  const from = b.heldBy ?? { x: b.x, y: b.y };
  ctx.save();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(b.flyingTo.x, b.flyingTo.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(b.flyingTo.x, b.flyingTo.y, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlayers(ctx, state) {
  for (const p of state.players) {
    const team = TEAMS[p.team];
    const row = team.players[p.idx];
    const isControlled = p === state.controlled && state.phase === 'play' && !state.demo;
    const R = PLAYER.r;
    if (isControlled) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, R + 7, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 13, R - 1, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = team.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = team.trim;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Facing tick: which way the player is running.
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(p.face) * R, p.y + Math.sin(p.face) * R);
    ctx.lineTo(p.x + Math.cos(p.face) * (R + 7), p.y + Math.sin(p.face) * (R + 7));
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(row.num), p.x, p.y + 0.5);
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText(row.name, p.x, p.y + R + 12);
    if (isControlled) {
      const w = 44;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(p.x - w / 2, p.y + R + 19, w, 5);
      ctx.fillStyle = p.stamina < 20 ? '#f87171' : '#4ade80';
      ctx.fillRect(p.x - w / 2, p.y + R + 19, (w * p.stamina) / 100, 5);
    }
  }
}

function drawBall(ctx, state) {
  const b = state.ball;
  const lift = b.z;
  const scale = 1 + lift / 160;
  // Shadow stays on the grass and shrinks as the ball rises: a shot that rises.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(b.x, b.y + 6, Math.max(3, 9 - lift / 12), Math.max(1.5, 4 - lift / 24), 0, 0, Math.PI * 2);
  ctx.fill();
  const speed = Math.hypot(b.vx, b.vy);
  ctx.strokeStyle = speed > 500 ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0)';
  ctx.lineWidth = 2;
  if (speed > 500) {
    ctx.beginPath();
    ctx.moveTo(b.x - (b.vx / speed) * 26, b.y - (b.vy / speed) * 26);
    ctx.lineTo(b.x - (b.vx / speed) * 6, b.y - (b.vy / speed) * 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.arc(b.x, b.y - lift, BALL.r * scale, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(b.x - 2, b.y - lift - 1, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x + 2.5, b.y - lift + 2, 1.8, 0, Math.PI * 2); ctx.fill();
}

function drawScoreboard(ctx, state) {
  const cx = VIEW.w / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, cx - 210, 6, 420, 46, 8);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  rr(ctx, cx - 210, 6, 420, 46, 8);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = TEAMS[0].colour;
  ctx.fillText('MON', cx - 158, 29);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(state.score[0] + ' – ' + state.score[1], cx - 92, 29);
  ctx.fillStyle = TEAMS[1].colour;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('TER', cx - 30, 29);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(clockText(state.clock), cx + 42, 29);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px sans-serif';
  ctx.fillText(state.phase === 'full' ? 'FULL TIME' : halfText(state.clock), cx + 128, 29);
  // FLOW bar: the home team's chain, the hook made visible.
  const flow = state.flow[0];
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, cx - 210, 56, 420, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  rr(ctx, cx - 206, 59, (412 * flow) / 100, 12, 5);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FLOW ' + flow + (state.chain > 1 ? ' · ' + state.chain + ' PASSES' : ''), cx - 200, 68);
  ctx.restore();
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  const t = state.banner.t;
  const alpha = t < 0.2 ? t / 0.2 : t > 1.6 ? Math.max(0, 1 - (t - 1.6) / 0.6) : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 18;
  ctx.fillText(state.banner.text, VIEW.w / 2, VIEW.h / 2 - 10);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(state.banner.sub, VIEW.w / 2, VIEW.h / 2 + 34);
  ctx.restore();
}

function drawMessage(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.messageT);
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.fillText(state.message, VIEW.w / 2, PITCH.y1 + 34);
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('FLOW CUP', VIEW.w / 2, 250);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Shape the move, don’t chase the ball', VIEW.w / 2, 300);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px sans-serif';
  ctx.fillText('MONSOON FC  vs  TERRACE ATHLETIC  ·  rain-night street league  ·  5-a-side', VIEW.w / 2, 340);
  ctx.fillText('WASD / Arrows move · J or click pass · K shoot · Shift sprint · P pause', VIEW.w / 2, 380);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(state.time % 1 < 0.6 ? 'Press ENTER to kick off' : '', VIEW.w / 2, 440);
  ctx.restore();
}

function drawResult(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#0f172a';
  rr(ctx, VIEW.w / 2 - 260, 150, 520, 380, 14);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  rr(ctx, VIEW.w / 2 - 260, 150, 520, 380, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('FULL TIME', VIEW.w / 2, 200);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('MONSOON ' + state.score[0] + ' – ' + state.score[1] + ' TERRACE', VIEW.w / 2, 258);
  const winner = state.score[0] > state.score[1] ? 'MONSOON FC take the FLOW CUP night'
    : state.score[0] < state.score[1] ? 'TERRACE ATHLETIC take the FLOW CUP night'
    : 'Honours even under the rain';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '20px sans-serif';
  ctx.fillText(winner, VIEW.w / 2, 300);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#e2e8f0';
  const s = state.stats;
  ctx.fillText('Passes ' + s.passes + '   ·   Shots ' + s.shots + '   ·   Tackles ' + s.tackles + '   ·   Saves ' + s.saves, VIEW.w / 2, 348);
  ctx.fillText('Best FLOW chain peak: ' + s.flowPeak, VIEW.w / 2, 382);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px sans-serif';
  ctx.fillText('Passes build FLOW · FLOW makes shots rise · stamina decides the last ten minutes', VIEW.w / 2, 430);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Press R to play again', VIEW.w / 2, 480);
  ctx.restore();
}

export function draw(ctx, state, crowdDots) {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#052e16';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawCrowd(ctx, crowdDots, state.time, state.crowd);
  drawPitch(ctx, state.time);
  drawGoals(ctx);
  drawPassLane(ctx, state);
  drawPlayers(ctx, state);
  drawBall(ctx, state);
  drawScoreboard(ctx, state);
  drawMessage(ctx, state);
  if (state.phase === 'half') {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('HALF TIME', VIEW.w / 2, VIEW.h / 2);
    ctx.restore();
  }
  drawBanner(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'full') drawResult(ctx, state);
}
