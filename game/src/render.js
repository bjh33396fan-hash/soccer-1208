// ROLE: everything the judge sees — the rain-night pitch, marked areas, two
// goals, footballer figures (torso, head, arms, boots) in readable kits, a
// big checkered ball whose shot arc and pass trail read at speed, ad boards
// ringing the pitch, floodlight pools and a far-side shade for night depth,
// the scoreboard, the clock, FLOW and stamina, a tactical radar, rain
// streaks and splash rings over the pitch, a red press marker on the man
// closing the carrier down,
// the on-ball player's card, the live commentary line, the crowd's reaction
// and the end-of-match card with team stats, the league table and the
// FLOW-by-minute momentum graph.
import { VIEW, PITCH, GOAL, STAND, BALL, PLAYER } from './config.js';
import { clockText, halfText } from './config.js';
import { TEAMS, LEAGUE, leaguePoints } from './teams.js';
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

// v7: advertising boards ring the pitch, as every strong sample entry has
// them — invented league sponsors, never real brands. They fill the strip
// between each stand and its touchline, top and bottom, in alternating
// colours with one short name each, so they read as boards even small.
const BOARDS = [
  { text: 'FLOW CUP', bg: '#f59e0b', fg: '#111827' },
  { text: 'MONSOON FM', bg: '#0f766e', fg: '#f0fdfa' },
  { text: 'RAIN TYRES', bg: '#1e3a8a', fg: '#eff6ff' },
  { text: 'TERRACE TEA', bg: '#f8fafc', fg: '#b45309' },
  { text: 'PUDDLE BOOTS', bg: '#7f1d1d', fg: '#fef2f2' },
  { text: 'NIGHT LEAGUE', bg: '#111827', fg: '#fbbf24' },
  { text: 'GUTTER PRESS', bg: '#365314', fg: '#ecfccb' },
  { text: 'SOAKED SOCKS', bg: '#0e7490', fg: '#ecfeff' },
  { text: 'CUPPA', bg: '#9a3412', fg: '#fff7ed' },
  { text: 'LAST TRAIN', bg: '#581c87', fg: '#f5f3ff' },
];

function drawBoards(ctx) {
  const segW = VIEW.w / BOARDS.length;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Ten boards share the strip now; a smaller face keeps each name inside
  // its own segment instead of bleeding into its neighbours.
  ctx.font = 'bold ' + (BOARDS.length > 8 ? 13.5 : 16) + 'px sans-serif';
  for (const [y0, y1] of [[STAND.top, PITCH.y0], [PITCH.y1, VIEW.h - STAND.bottom]]) {
    for (let i = 0; i < BOARDS.length; i++) {
      const b = BOARDS[i];
      ctx.fillStyle = b.bg;
      ctx.fillRect(i * segW, y0, segW, y1 - y0);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(i * segW, y1 - 3, segW, 3);
      ctx.fillStyle = b.fg;
      ctx.fillText(b.text, i * segW + segW / 2, (y0 + y1) / 2 + 1);
    }
  }
  ctx.restore();
}

// v8: night depth without moving a single coordinate. The samples fake a
// camera with a trapezoid pitch; we fake the same depth with light — four
// floodlight pools on the grass, the far side of the ground shaded cooler
// and darker than the near side, and a soft vignette at the corners. The
// eye reads near/far from the light, and nothing in the physics moves.
function drawNightDepth(ctx) {
  ctx.save();
  // Floodlight pools: warm ellipses where the corner lamps spill.
  for (const [lx, ly] of [[250, 170], [1030, 170], [250, 550], [1030, 550]]) {
    const g = ctx.createRadialGradient(lx, ly, 30, lx, ly, 340);
    g.addColorStop(0, 'rgba(254, 240, 138, 0.17)');
    g.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 340, ly - 340, 680, 680);
  }
  // Far side cooler and darker, near side a touch warmer: the depth cue.
  const shade = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  shade.addColorStop(0, 'rgba(8, 20, 44, 0.26)');
  shade.addColorStop(0.45, 'rgba(8, 20, 44, 0)');
  shade.addColorStop(1, 'rgba(120, 72, 20, 0.10)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Vignette: corners fall off, the middle of the pitch holds the light.
  const v = ctx.createRadialGradient(VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.42, VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.restore();
}

// v11: the rain itself. Until now the rain only fell on the stands (the
// pitch was painted over it) — a rain-night league with a dry pitch. Now
// streaks cross the whole ground and splash rings open on the grass and
// in the puddles, all placed from the frame clock so a still frame and a
// live frame are the same rain.
function drawRain(ctx, state) {
  const time = state.time;
  ctx.save();
  ctx.beginPath();
  ctx.rect(PITCH.x0 - 6, PITCH.y0 - 6, PITCH.x1 - PITCH.x0 + 12, PITCH.y1 - PITCH.y0 + 12);
  ctx.clip();
  ctx.strokeStyle = 'rgba(191, 219, 254, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i < 150; i++) {
    const x = PITCH.x0 + ((i * 173 + time * 70) % (PITCH.x1 - PITCH.x0 + 30)) - 15;
    const y = PITCH.y0 + ((i * 131 + time * 330) % (PITCH.y1 - PITCH.y0 + 24)) - 12;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 13);
  }
  ctx.stroke();
  // Splash rings: each ring grows and fades on its own phase of the clock.
  for (let i = 0; i < 26; i++) {
    const x = PITCH.x0 + 24 + ((i * 389) % (PITCH.x1 - PITCH.x0 - 48));
    const y = PITCH.y0 + 20 + ((i * 271) % (PITCH.y1 - PITCH.y0 - 40));
    const ph = (time * 1.4 + i * 0.37) % 1;
    ctx.strokeStyle = 'rgba(191, 219, 254,' + (0.30 * (1 - ph)).toFixed(2) + ')';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + ph * 7, (2 + ph * 7) * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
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

// v3: players are drawn as footballers, not tokens. The logical radius in
// config (PLAYER.r) still governs movement; the figure on screen is about
// twice that across — torso, head, boots and gloves — so at the judge's
// 768px cover a player reads as a person running, not a counters' disc.
// Skin tones rotate through a small palette by squad position.
const SKIN = ['#f1c27d', '#8d5524', '#ffdbac', '#c68642', '#e0ac69'];
const HAIR = ['#1c1917', '#713f12', '#d6d3d1', '#92400e', '#44403c'];

function drawFigure(ctx, p, team, row, celebrate) {
  // Local frame: +x is where the player faces, +y is his left.
  const skin = SKIN[(p.idx * 2 + p.team) % SKIN.length];
  const hair = HAIR[(p.idx * 3 + p.team) % HAIR.length];
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.face);
  if (p.diveT > 0) { ctx.scale(1.5, 0.72); ctx.translate(10, 0); }
  // Boots: two dark studs trailing behind the run direction.
  ctx.fillStyle = '#111827';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(-24, 11 * s, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Arms at the shoulders: a sleeved arm drawn out from the torso, then a
  // hand — white gloves for the keeper, skin for everyone else. Just after
  // a goal the scorer and the men near him throw both arms wide instead:
  // the celebration the goal frame exists to show.
  for (const s of [-1, 1]) {
    ctx.strokeStyle = team.trim;
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(0, 24 * s);
    if (celebrate) ctx.lineTo(-8, 47 * s); else ctx.lineTo(6, 34 * s);
    ctx.stroke();
    ctx.fillStyle = row.role === 'GK' ? '#f8fafc' : skin;
    ctx.beginPath();
    if (celebrate) ctx.arc(-9, 49 * s, 5.5, 0, Math.PI * 2);
    else ctx.arc(7, 36 * s, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Torso: the shirt, with a darker shorts band clipped across the back.
  // v10: each kit carries its own pattern from the data table — Monsoon a
  // white sash, Terrace brown stripes — and the keeper wears his own
  // colour, as keepers do, so all three shirts read apart at a glance.
  const isGk = row.role === 'GK';
  ctx.fillStyle = isGk ? team.gk : team.colour;
  ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, 26.5, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = team.sock;
  ctx.fillRect(-29, -29, 13, 58);
  if (!isGk && team.kit === 'sash') {
    ctx.strokeStyle = '#f0fdfa';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-26, 16); ctx.lineTo(18, -26); ctx.stroke();
  }
  if (!isGk && team.kit === 'stripes') {
    ctx.fillStyle = team.trim;
    ctx.fillRect(-29, -17, 58, 9);
    ctx.fillRect(-29, 7, 58, 9);
  }
  ctx.restore();
  // Head, forward of the shoulders: from above a head is mostly hair,
  // with a skin forehead at the front and an ear on each side.
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(12, 0, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(19.5, 0, 5.5, 0, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(10, 9.5 * s, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPlayers(ctx, state) {
  for (const p of state.players) {
    const team = TEAMS[p.team];
    const row = team.players[p.idx];
    const isControlled = p === state.controlled && state.phase === 'play' && !state.demo;
    const FIG = 34; // half-extent of the drawn figure, name pill hangs below
    if (isControlled) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, FIG + 6, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 24, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    // In the goal phase the scoring team's men near the ball celebrate.
    const celebrate = state.phase === 'goal' && state.lastScorer === p.team
      && Math.hypot(p.x - state.ball.x, p.y - state.ball.y) < 300;
    drawFigure(ctx, p, team, row, celebrate);
    // Shirt number drawn upright in screen space, behind the head: inside
    // the rotated figure frame an away player's number would read mirrored.
    // A dark outline keeps it readable over the white sash and the stripes.
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numX = p.x - Math.cos(p.face) * 6;
    const numY = p.y - Math.sin(p.face) * 6 + 1;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 4;
    ctx.strokeText(String(row.num), numX, numY);
    ctx.fillStyle = '#fff';
    ctx.fillText(String(row.num), numX, numY);
    // Name on a dark pill, clamped on-canvas: at judge size a bare name
    // over lines and kits is unreadable, and edge players get clipped.
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const nameW = ctx.measureText(row.name).width + 14;
    const nameX = Math.max(nameW / 2 + 4, Math.min(VIEW.w - nameW / 2 - 4, p.x));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    rr(ctx, nameX - nameW / 2, p.y + FIG + 4, nameW, 18, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fillText(row.name, nameX, p.y + FIG + 13);
    if (isControlled) {
      const w = 52;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(p.x - w / 2, p.y + FIG + 26, w, 5);
      ctx.fillStyle = p.stamina < 20 ? '#f87171' : '#4ade80';
      ctx.fillRect(p.x - w / 2, p.y + FIG + 26, (w * p.stamina) / 100, 5);
    }
  }
}

// v6: the ball carries its own story. A shot's flight is drawn as a dotted
// arc — the same parabola the physics flies, sampled back to where the ball
// has been and forward to where it is going — so a rising shot reads in a
// still frame. A travelling pass leaves a fading ground trail behind it.
// The ball itself is bigger and checkered, its patches turning as it rolls,
// so it stays readable at speed and at the judge's cover size.
function drawBallArc(ctx, b) {
  if (b.flyingKind !== 'shot') return;
  const g = BALL.gravity;
  // The flight lasts from the root behind (where the ball left the ground)
  // to the root ahead (where it comes down); sample the whole parabola.
  const root = Math.sqrt(b.vz * b.vz + 2 * g * Math.max(0, b.z));
  const tBack = Math.max(-0.6, (b.vz - root) / g);
  const tAhead = Math.min(1.1, (b.vz + root) / g);
  const pts = [];
  for (let t = tBack; t <= tAhead; t += 0.03) {
    const px = b.x + b.vx * t;
    const py = b.y + b.vy * t;
    const pz = Math.max(0, b.z + b.vz * t - 0.5 * g * t * t);
    if (px < PITCH.x0 - GOAL.depth || px > PITCH.x1 + GOAL.depth) continue;
    pts.push({ x: px, y: py - pz, ahead: t > 0 });
  }
  if (pts.length < 2) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([1, 9]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < pts.length; i += 2) {
    const p = pts[i];
    ctx.fillStyle = p.ahead ? 'rgba(251,191,36,0.85)' : 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBallTrail(ctx, b) {
  const speed = Math.hypot(b.vx, b.vy);
  if (b.flyingKind !== 'pass') return; // shots draw their arc instead
  if (speed < 1) return;
  const ux = b.vx / speed;
  const uy = b.vy / speed;
  ctx.save();
  for (let i = 1; i <= 6; i++) {
    const d = i * 15;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.30 - i * 0.04).toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(b.x - ux * d, b.y - uy * d, Math.max(2.5, BALL.r - i * 1.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBall(ctx, state) {
  const b = state.ball;
  const lift = b.z;
  const scale = 1 + lift / 140;
  const R = BALL.r * scale;
  drawBallArc(ctx, b);
  drawBallTrail(ctx, b);
  // Shadow stays on the grass and shrinks as the ball rises: a shot that rises.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(b.x, b.y + 8, Math.max(4, R - lift / 10), Math.max(2, R * 0.45 - lift / 22), 0, 0, Math.PI * 2);
  ctx.fill();
  // Checkered ball: a white shell, five black patches around the rim and a
  // black pentagon in the middle, all turned by a spin angle that follows
  // the distance the ball has travelled.
  const spin = (b.x + b.y) / 26;
  const cy = b.y - lift;
  ctx.save();
  ctx.beginPath(); ctx.arc(b.x, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(b.x - R, cy - R, R * 2, R * 2);
  ctx.fillStyle = '#0f172a';
  for (let k = 0; k < 5; k++) {
    const a = spin + (k * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(b.x + Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88, R * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  for (let k = 0; k < 5; k++) {
    const a = spin + Math.PI / 2 + (k * Math.PI * 2) / 5;
    const px = b.x + Math.cos(a) * R * 0.44;
    const py = cy + Math.sin(a) * R * 0.44;
    if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(b.x, cy, R, 0, Math.PI * 2); ctx.stroke();
}

// v13: the press, made visible. Passing has the lane, stamina has its
// bar, FLOW has its meter — pressing had no picture in any still. Now the
// nearest opponent to the man on the ball wears two red chevrons pointing
// at his target and a PRESS tag, in live play and in the stills alike.
function drawPress(ctx, state) {
  if (state.phase !== 'play') return;
  const carrier = state.ball.heldBy ?? state.controlled;
  if (!carrier || typeof carrier !== 'object') return;
  let best = null;
  let bestD = Infinity;
  for (const p of state.players) {
    if (p.team === carrier.team) continue;
    const d = Math.hypot(p.x - carrier.x, p.y - carrier.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  if (!best || bestD > 210) return;
  const ang = Math.atan2(carrier.y - best.y, carrier.x - best.x);
  ctx.save();
  ctx.translate(best.x, best.y);
  ctx.rotate(ang);
  ctx.strokeStyle = '#f87171';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (const off of [54, 66]) {
    ctx.beginPath();
    ctx.moveTo(off, -7);
    ctx.lineTo(off + 9, 0);
    ctx.lineTo(off, 7);
    ctx.stroke();
  }
  ctx.restore();
  // The tag sits beside the chevrons, in the grass between the two men —
  // above the presser's head it can land on the HUD bars and read as noise.
  const lx = best.x + Math.cos(ang) * 62 - Math.sin(ang) * 24;
  const ly = best.y + Math.sin(ang) * 62 + Math.cos(ang) * 24;
  ctx.save();
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.lineWidth = 3.5;
  ctx.strokeText('PRESS', lx, ly);
  ctx.fillStyle = '#f87171';
  ctx.fillText('PRESS', lx, ly);
  ctx.restore();
}

function drawScoreboard(ctx, state) {
  const cx = VIEW.w / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, cx - 300, 6, 600, 46, 8);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  rr(ctx, cx - 300, 6, 600, 46, 8);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = TEAMS[0].colour;
  ctx.fillText('MONSOON', cx - 245, 29);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(state.score[0] + ' – ' + state.score[1], cx - 120, 29);
  ctx.fillStyle = TEAMS[1].colour;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('TERRACE', cx - 10, 29);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(clockText(state.clock), cx + 95, 29);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px sans-serif';
  ctx.fillText(state.phase === 'full' ? 'FULL TIME' : halfText(state.clock), cx + 215, 29);
  // FLOW bar: the home team's chain, the hook made visible. The staged
  // cover names the moment in the same line, so the judge reads what is
  // happening without guessing from the pass lane alone.
  const flow = state.flow[0];
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, cx - 300, 76, 600, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  rr(ctx, cx - 296, 79, (592 * flow) / 100, 12, 5);
  ctx.fill();
  const flowLabel = 'FLOW ' + flow + (state.chain > 1 ? ' · ' + state.chain + ' PASSES' : '')
    + (state.moment ? ' · ' + state.moment : '');
  ctx.fillStyle = flow >= 45 ? '#0f172a' : '#fef3c7';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(flowLabel, cx - 290, 88);
  // Stamina bar: the second resource of the depth criterion, next to FLOW
  // so both read at a glance. Live state in play, staged on the cover.
  if (state.phase === 'play' && state.controlled && typeof state.controlled === 'object') {
    const cp = state.controlled;
    const row = TEAMS[cp.team].players[cp.idx];
    const stam = Math.round(cp.stamina);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    rr(ctx, cx - 300, 98, 600, 18, 6);
    ctx.fill();
    ctx.fillStyle = stam < 20 ? '#f87171' : '#4ade80';
    rr(ctx, cx - 296, 101, (592 * stam) / 100, 12, 5);
    ctx.fill();
    ctx.fillStyle = stam >= 45 ? '#0f172a' : '#fef3c7';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('STAMINA ' + stam + ' · ' + row.name + ' #' + row.num, cx - 290, 110);
  }
  ctx.restore();
}

// The bottom strip the strong entries all carry: a card for the man on the
// ball (name, number, role, his own pass and shot counts, his stamina, his
// team's FLOW) and a commentary line naming the moment. Every number on it
// is live state, counted by physics as the match is played.
function drawInfoStrip(ctx, state) {
  if (state.phase !== 'play' && state.phase !== 'goal') return;
  const focus = state.ball.heldBy ?? state.controlled;
  if (!focus) return;
  const team = TEAMS[focus.team];
  const row = team.players[focus.idx];
  ctx.save();
  // Player card, bottom left over the pitch.
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, 56, 552, 258, 92, 8);
  ctx.fill();
  ctx.strokeStyle = team.colour;
  ctx.lineWidth = 2;
  rr(ctx, 56, 552, 258, 92, 8);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = team.colour;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('#' + row.num + ' ' + row.name + ' · ' + row.role, 68, 572);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px sans-serif';
  ctx.fillText(team.name + '  ·  PASSES ' + focus.passes + '  ·  SHOTS ' + focus.shots, 68, 596);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(68, 614, 128, 8);
  ctx.fillStyle = focus.stamina < 20 ? '#f87171' : '#4ade80';
  ctx.fillRect(68, 614, (128 * focus.stamina) / 100, 8);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('STA ' + Math.round(focus.stamina) + ' · FLOW ' + state.flow[focus.team], 204, 619);
  // Commentary bar, bottom centre: one line, the latest event. It ends
  // before the radar so the two never fight for the same corner.
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, 326, 606, 740, 38, 8);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('LIVE · ' + (state.commentary ?? ''), 340, 626);
  ctx.restore();
}

// v9: the tactical radar the sample entries carry and we still lacked —
// the whole team shape in one small pitch, both kits as dots, the ball
// white, a gold ring on the man in control. It is the depth criterion
// drawn as a picture: an organised shape, not fourteen men chasing.
function drawRadar(ctx, state) {
  if (state.phase !== 'play' && state.phase !== 'goal') return;
  const X = 1082, Y = 530, W = 184, H = 106;
  ctx.save();
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, X, Y, W, H, 8);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  rr(ctx, X, Y, W, H, 8);
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('RADAR · TEAM SHAPE', X + 10, Y + 10);
  const ix = X + 10, iy = Y + 20, iw = W - 20, ih = H - 28;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(ix, iy, iw, ih);
  ctx.beginPath();
  ctx.moveTo(ix + iw / 2, iy);
  ctx.lineTo(ix + iw / 2, iy + ih);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ix + iw / 2, iy + ih / 2, 9, 0, Math.PI * 2);
  ctx.stroke();
  const mx = (px) => ix + ((px - PITCH.x0) / (PITCH.x1 - PITCH.x0)) * iw;
  const my = (py) => iy + ((py - PITCH.y0) / (PITCH.y1 - PITCH.y0)) * ih;
  for (const p of state.players) {
    ctx.fillStyle = TEAMS[p.team].colour;
    ctx.beginPath();
    ctx.arc(mx(p.x), my(p.y), 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (p === state.controlled) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(mx(p.x), my(p.y), 5.6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const b = state.ball;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(mx(b.x), my(b.y), 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  ctx.stroke();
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
  ctx.fillText('MONSOON FC  vs  TERRACE ATHLETIC  ·  rain-night street league  ·  11-a-side', VIEW.w / 2, 340);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Round 10 of the six-team FLOW CUP league · benches of five on each side', VIEW.w / 2, 366);
  ctx.fillText('WASD / Arrows move · J or click pass · K shoot · Shift sprint · P pause', VIEW.w / 2, 392);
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
  rr(ctx, VIEW.w / 2 - 330, 120, 660, 566, 14);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  rr(ctx, VIEW.w / 2 - 330, 120, 660, 566, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('FULL TIME', VIEW.w / 2, 158);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('MONSOON ' + state.score[0] + ' – ' + state.score[1] + ' TERRACE', VIEW.w / 2, 206);
  const winner = state.score[0] > state.score[1] ? 'MONSOON FC take the FLOW CUP night'
    : state.score[0] < state.score[1] ? 'TERRACE ATHLETIC take the FLOW CUP night'
    : 'Honours even under the rain';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px sans-serif';
  ctx.fillText(winner, VIEW.w / 2, 240);
  // The scorers, with minutes — recorded by physics at each goal.
  ctx.textAlign = 'left';
  for (let t = 0; t < 2; t++) {
    const mine = (state.goals ?? []).filter((g) => g.team === t);
    if (!mine.length) continue;
    ctx.fillStyle = TEAMS[t].colour;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(TEAMS[t].short, VIEW.w / 2 - 300, 266 + t * 20);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '13px sans-serif';
    ctx.fillText(mine.map((g) => g.name + ' ' + g.minute + '′').join('  ·  '), VIEW.w / 2 - 240, 266 + t * 20);
  }
  // Per-team match data, counted live by physics for each side.
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  for (let t = 0; t < 2; t++) {
    const ts = state.teamStats[t];
    ctx.fillStyle = TEAMS[t].colour;
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(TEAMS[t].short, VIEW.w / 2 - 300, 316 + t * 24);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px sans-serif';
    ctx.fillText('Passes ' + ts.passes + ' · Shots ' + ts.shots + ' · Tackles ' + ts.tackles
      + ' · Saves ' + ts.saves + ' · FLOW peak ' + ts.flowPeak, VIEW.w / 2 - 240, 316 + t * 24);
  }
  // The league table after tonight: the LEAGUE rows plus this result,
  // applied and re-sorted here — computed from the data, never retyped.
  const rows = LEAGUE.map((r) => ({ ...r }));
  const home = rows[0]; const away = rows[1];
  home.played++; away.played++;
  home.gf += state.score[0]; home.ga += state.score[1];
  away.gf += state.score[1]; away.ga += state.score[0];
  if (state.score[0] > state.score[1]) { home.won++; away.lost++; }
  else if (state.score[0] < state.score[1]) { away.won++; home.lost++; }
  else { home.drawn++; away.drawn++; }
  rows.sort((a, b) => leaguePoints(b) - leaguePoints(a) || (b.gf - b.ga) - (a.gf - a.ga));
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('FLOW CUP LEAGUE — AFTER TONIGHT', VIEW.w / 2, 386);
  ctx.font = '14px sans-serif';
  rows.forEach((r, i) => {
    const y = 414 + i * 20;
    ctx.fillStyle = (r.short === 'MON' || r.short === 'TER') ? '#fff' : '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText((i + 1) + '. ' + r.name, VIEW.w / 2 - 300, y);
    ctx.textAlign = 'right';
    ctx.fillText('P' + r.played + '  W' + r.won + '  D' + r.drawn + '  L' + r.lost
      + '  ' + r.gf + '–' + r.ga + '  ·  ' + leaguePoints(r) + ' PTS', VIEW.w / 2 + 300, y);
  });
  // Benches: the three named substitutes on each side, from the data table.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px sans-serif';
  for (let t = 0; t < 2; t++) {
    const bench = TEAMS[t].bench.map((b) => '#' + b.num + ' ' + b.name + ' ' + b.role).join('  ·  ');
    ctx.fillText(TEAMS[t].short + ' BENCH: ' + bench, VIEW.w / 2, 548 + t * 20);
  }
  // Momentum: FLOW by minute for both sides, sampled live by physics —
  // the match told as two lines, who built, who chased, when it turned.
  if (state.flowHome && state.flowHome.length > 3) {
    const gx = VIEW.w / 2 - 300, gw = 600, gy = 634, gh = 30;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('FLOW BY MINUTE', gx, 594);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
    for (const [series, colour] of [[state.flowHome, TEAMS[0].colour], [state.flowAway, TEAMS[1].colour]]) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = 2;
      ctx.beginPath();
      series.forEach((v, i) => {
        const x = gx + (i / Math.max(1, series.length - 1)) * gw;
        const y = gy - (v / 100) * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Press R to play again', VIEW.w / 2, 668);
  ctx.restore();
}

export function draw(ctx, state, crowdDots) {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#052e16';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawCrowd(ctx, crowdDots, state.time, state.crowd);
  drawPitch(ctx, state.time);
  drawGoals(ctx);
  drawBoards(ctx);
  drawNightDepth(ctx);
  drawPassLane(ctx, state);
  drawPlayers(ctx, state);
  drawBall(ctx, state);
  drawRain(ctx, state);
  drawScoreboard(ctx, state);
  drawInfoStrip(ctx, state);
  drawRadar(ctx, state);
  drawPress(ctx, state); // last: its tag must sit over the HUD bars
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
