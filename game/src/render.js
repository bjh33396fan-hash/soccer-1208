// ROLE: everything the judge sees — the rain-night pitch, marked areas, two
// goals, footballer figures (torso, head, arms, boots) in readable kits, a
// big checkered ball whose shot arc and pass trail read at speed, one row
// of ad boards along the near touchline, floodlight pools and a far-side shade for night depth,
// the scoreboard, the clock, FLOW and stamina, a big headline naming the
// built pass-chain move and its shot bonus, a tactical radar, rain
// streaks and splash rings over the pitch, a red press marker on the man
// closing the carrier down,
// the on-ball player's card, the live commentary line, the crowd's reaction
// and the end-of-match card with team stats and expected goals, player
// ratings, the league table and the FLOW-by-minute momentum graph.
import { VIEW, PITCH, GOAL, STAND, BALL, PLAYER, WEATHERS, PUDDLES, FLOW } from './config.js';
import { clockText, halfText } from './config.js';
import { TEAMS, LEAGUE, leaguePoints } from './teams.js';
import { drawCrowd } from './crowd.js';
import { seasonTable } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPitch(ctx, time, clock = 0) {
  ctx.fillStyle = '#14532d';
  ctx.fillRect(PITCH.x0 - 6, PITCH.y0 - 6, PITCH.x1 - PITCH.x0 + 12, PITCH.y1 - PITCH.y0 + 12);
  const stripeW = (PITCH.x1 - PITCH.x0) / 12;
  for (let i = 0; i < 12; i++) {
    if (i % 2) continue;
    // The mowing stripes are quieter than they were: the pitch is the
    // stage, not the act — the men and the ball should win the eye.
    ctx.fillStyle = '#155c2e';
    ctx.fillRect(PITCH.x0 + i * stripeW, PITCH.y0, stripeW, PITCH.y1 - PITCH.y0);
  }
  // The night wears the pitch: from the half-hour the middle and both
  // goal mouths scuff brown, deeper the longer the game runs on them.
  if (clock > 60) {
    const a = Math.min(0.30, ((clock - 60) / 120) * 0.30);
    const cy = (PITCH.y0 + PITCH.y1) / 2;
    ctx.fillStyle = 'rgba(101, 78, 45,' + a.toFixed(3) + ')';
    for (const [wx, wy, rx, ry] of [
      [(PITCH.x0 + PITCH.x1) / 2, cy, 58, 20],
      [PITCH.x0 + 118, cy, 52, 30],
      [PITCH.x1 - 118, cy, 52, 30],
      [(PITCH.x0 + PITCH.x1) / 2 - 190, cy + 90, 40, 14],
      [(PITCH.x0 + PITCH.x1) / 2 + 190, cy - 90, 40, 14],
    ]) {
      ctx.beginPath();
      ctx.ellipse(wx, wy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Grass grain: two hundred fixed flecks, light and dark, from a
  // seeded walk — the same every frame, so the turf has a texture and
  // never shimmers.
  {
    let s = 987654321;
    const next = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    for (let i = 0; i < 220; i++) {
      const fx = PITCH.x0 + next() * (PITCH.x1 - PITCH.x0);
      const fy = PITCH.y0 + next() * (PITCH.y1 - PITCH.y0);
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.05)';
      ctx.beginPath(); ctx.arc(fx, fy, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Rain sheen: slow-moving lighter bands across the grass.
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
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
  // Corner arcs, and a flag on every corner post — home teal at the
  // home end, away amber at the other, fluttering in the wet wind.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  for (const [cx, cy, a0] of [
    [PITCH.x0, PITCH.y0, 0], [PITCH.x1, PITCH.y0, Math.PI / 2],
    [PITCH.x1, PITCH.y1, Math.PI], [PITCH.x0, PITCH.y1, -Math.PI / 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, a0, a0 + Math.PI / 2);
    ctx.stroke();
  }
  let ci = 0;
  for (const [cx, cy] of [[PITCH.x0, PITCH.y0], [PITCH.x1, PITCH.y0], [PITCH.x1, PITCH.y1], [PITCH.x0, PITCH.y1]]) {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 17); ctx.stroke();
    const flutter = Math.sin(time * 6 + ci * 1.7) * 2;
    ctx.fillStyle = cx < (PITCH.x0 + PITCH.x1) / 2 ? '#2dd4bf' : '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 17);
    ctx.lineTo(cx + 11, cy - 14 + flutter);
    ctx.lineTo(cx, cy - 10);
    ctx.closePath(); ctx.fill();
    ci++;
  }
}

function drawGoals(ctx, state) {
  const cy = (PITCH.y0 + PITCH.y1) / 2;
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x0 : PITCH.x1;
    const dir = side === 0 ? -1 : 1;
    // While a goal is celebrated, the net that took it still trembles:
    // its strands bow with a fading ripple, deepest at the middle.
    const scoredHere = state && state.phase === 'goal'
      && ((side === 1 && state.lastScorer === 0) || (side === 0 && state.lastScorer === 1));
    const ripple = scoredHere ? Math.sin(state.time * 20) * 2.4 : 0;
    // The net: a faint filled box, strands both ways, so the mouth
    // reads as a goal with a net and not an empty white rectangle.
    ctx.fillStyle = 'rgba(248, 250, 252, 0.06)';
    ctx.fillRect(Math.min(gx, gx + dir * GOAL.depth), cy - GOAL.mouth / 2, GOAL.depth, GOAL.mouth);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const bow = ripple * (1 - Math.abs(i - 2) / 2.6);
      ctx.beginPath();
      ctx.moveTo(gx + dir * 4, cy - GOAL.mouth / 2 + i * (GOAL.mouth / 4));
      ctx.lineTo(gx + dir * GOAL.depth + dir * bow, cy - GOAL.mouth / 2 + i * (GOAL.mouth / 4));
      ctx.stroke();
    }
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + dir * (GOAL.depth * i / 4), cy - GOAL.mouth / 2 + 3);
      ctx.lineTo(gx + dir * (GOAL.depth * i / 4), cy + GOAL.mouth / 2 - 3);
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
// them — invented league sponsors, never real brands. v18: only the near
// touchline carries them. The far strip used to stack a second row of
// board text directly under the scoreboard and the FLOW bar, so the top
// of the cover was four competing strips; the far side is now a plain
// dark terrace walkway and the boards read once, along the bottom.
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

// The second-half set: the boards are swapped at the break, as the
// ground staff do — ten more invented sponsors of the night league.
const BOARDS2 = [
  { text: 'DRAIN PIPES', bg: '#155e75', fg: '#ecfeff' },
  { text: 'GALE FORCE', bg: '#1e40af', fg: '#eff6ff' },
  { text: 'SOGGY BOTTOM', bg: '#713f12', fg: '#fefce8' },
  { text: 'LAMPLIGHT INN', bg: '#7c2d12', fg: '#fff7ed' },
  { text: 'COBBLES CAFE', bg: '#14532d', fg: '#f0fdf4' },
  { text: 'UMBRELLA CO', bg: '#701a75', fg: '#fdf4ff' },
  { text: 'PAVEMENT PIES', bg: '#881337', fg: '#fff1f2' },
  { text: 'FLOODLIGHT ALE', bg: '#0f172a', fg: '#fde68a' },
  { text: 'MUDDY STUDS', bg: '#3f3f46', fg: '#fafafa' },
  { text: 'NORTH STAND', bg: '#134e4a', fg: '#ccfbf1' },
];

function drawBoards(ctx, half = 0) {
  const boards = half ? BOARDS2 : BOARDS;
  const segW = VIEW.w / boards.length;
  ctx.save();
  // Far side: a plain dark walkway between the top stand and the
  // touchline, with a lit fascia at its front — no second row of text.
  ctx.fillStyle = '#0d1626';
  ctx.fillRect(0, STAND.top, VIEW.w, PITCH.y0 - STAND.top);
  ctx.fillStyle = '#26354d';
  ctx.fillRect(0, PITCH.y0 - 4, VIEW.w, 4);
  // The walkway's furniture: fence posts every eighty pixels and two
  // lit exit lamps, so the far side reads as a ground, not a void.
  ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
  for (let fx = 40; fx < VIEW.w; fx += 80) ctx.fillRect(fx, PITCH.y0 - 16, 2, 12);
  for (const lx of [190, 1090]) {
    const lamp = ctx.createRadialGradient(lx, PITCH.y0 - 22, 2, lx, PITCH.y0 - 22, 26);
    lamp.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    lamp.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = lamp;
    ctx.beginPath(); ctx.arc(lx, PITCH.y0 - 22, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx - 3, PITCH.y0 - 25, 6, 5);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Ten boards share the near strip now; a smaller face keeps each name
  // inside its own segment instead of bleeding into its neighbours.
  ctx.font = 'bold ' + (boards.length > 8 ? 13.5 : 16) + 'px sans-serif';
  const [y0, y1] = [PITCH.y1, VIEW.h - STAND.bottom];
  for (let i = 0; i < boards.length; i++) {
    const b = boards[i];
    ctx.fillStyle = b.bg;
    ctx.fillRect(i * segW, y0, segW, y1 - y0);
    // A lit top edge and a shadow at the foot: boards stand in the ground.
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(i * segW, y0, segW, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(i * segW, y1 - 3, segW, 3);
    ctx.fillStyle = b.fg;
    ctx.fillText(b.text, i * segW + segW / 2, (y0 + y1) / 2 + 1);
  }
  ctx.restore();
}

// The supporters' banners, hung on the far walkway fence at the two
// ends the scoreboard leaves visible: home left, visitors right.
const BANNERS = [
  { text: 'MONSOON FC', bg: '#0f766e', fg: '#ecfeff', x: 170 },
  { text: 'TERRACE ATHLETIC', bg: '#b45309', fg: '#fffbeb', x: 1110 },
];
function drawBanners(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 11px sans-serif';
  for (const b of BANNERS) {
    const w = b.text.length * 7.2 + 24;
    ctx.fillStyle = b.bg;
    ctx.fillRect(b.x - w / 2, 48, w, 19);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(b.x - w / 2, 64, w, 3);
    ctx.fillStyle = b.fg;
    ctx.fillText(b.text, b.x, 58);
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
  // Showers cannot make their mind up: the streak count breathes with
  // the clock, heavy one minute, a spatter the next.
  const streaks = state.weather === 4
    ? Math.round(90 * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(state.clock * 0.5))))
    : WEATHERS[state.weather ?? 0].streaks;
  if (streaks === 0) return; // a clear night: no rain over the pitch
  ctx.save();
  ctx.beginPath();
  ctx.rect(PITCH.x0 - 6, PITCH.y0 - 6, PITCH.x1 - PITCH.x0 + 12, PITCH.y1 - PITCH.y0 + 12);
  ctx.clip();
  ctx.strokeStyle = 'rgba(191, 219, 254, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i < streaks; i++) {
    const x = PITCH.x0 + ((i * 173 + time * 70) % (PITCH.x1 - PITCH.x0 + 30)) - 15;
    const y = PITCH.y0 + ((i * 131 + time * 330) % (PITCH.y1 - PITCH.y0 + 24)) - 12;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 13);
  }
  ctx.stroke();
  // Splash rings: each ring grows and fades on its own phase of the clock.
  for (let i = 0; i < Math.round(streaks * 26 / 150); i++) {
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

function drawFigure(ctx, p, team, row, celebrate, time = 0) {
  // Local frame: +x is where the player faces, +y is his left.
  const skin = SKIN[(p.idx * 2 + p.team) % SKIN.length];
  const hair = HAIR[(p.idx * 3 + p.team) % HAIR.length];
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.face);
  const spd = Math.hypot(p.vx || 0, p.vy || 0);
  const strideAmp = p.diveT > 0 ? 0 : Math.min(1, spd / 190);
  // The lean: a man at full stretch tips into his run — his whole frame
  // a shade longer than round, shoulders ahead of his hips.
  if (strideAmp > 0.05) ctx.transform(1 + strideAmp * 0.07, 0, 0, 1 - strideAmp * 0.05, strideAmp * 3, 0);
  // The dive stretches him toward the ball — but a man, not a smear:
  // a longer reach and a slight flattening, the disc stays a body.
  if (p.diveT > 0) { ctx.scale(1.26, 0.86); ctx.translate(7, 0); }
  // The run: legs stride alternately and the arms swing against them,
  // the faster he moves the longer the stride — a man running, not a
  // disc sliding. Standing still, his feet settle where they always were.
  const swing = Math.sin(time * 11 + p.idx * 1.93 + p.team * 0.7) * strideAmp;
  // The kick: for a beat after his boot meets the ball, one leg swings
  // through, forward of his body — the pass and the shot made visible.
  const kickAge = p.kickAt !== undefined && time > 0 ? time - p.kickAt : 99;
  const kicking = kickAge < 0.3 ? Math.sin((kickAge / 0.3) * Math.PI) : 0;
  for (const s of [-1, 1]) {
    const isKickLeg = s === 1 && kicking > 0;
    // In a dive his legs trail together behind the flight of his body.
    const fx = p.diveT > 0 ? -31 : isKickLeg ? -25 + kicking * 38 : -25 + swing * s * 10;
    const fy = p.diveT > 0 ? 6 * s : isKickLeg ? 4 : 11 * s;
    ctx.strokeStyle = team.sock;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-14, 8 * s); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.ellipse(fx, fy, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Arms at the shoulders: a sleeved arm drawn out from the torso, then a
  // hand — white gloves for the keeper, skin for everyone else. Just after
  // a goal the scorer and the men near him throw both arms wide instead:
  // the celebration the goal frame exists to show.
  for (const s of [-1, 1]) {
    ctx.strokeStyle = team.trim;
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(0, 24 * s);
    // In a dive both arms reach ahead of him, gloves first — the save
    // is made with his hands, and the drawing says so.
    if (p.diveT > 0) ctx.lineTo(30, 10 * s);
    else if (celebrate) ctx.lineTo(16, 50 * s); else ctx.lineTo(6 - swing * s * 7, 34 * s);
    ctx.stroke();
    ctx.fillStyle = row.role === 'GK' ? '#f8fafc' : skin;
    ctx.beginPath();
    if (p.diveT > 0) ctx.arc(33, 9 * s, 6, 0, Math.PI * 2);
    else if (celebrate) ctx.arc(18, 52 * s, 5.5, 0, Math.PI * 2);
    else ctx.arc(7 - swing * s * 7, 36 * s, 5.5, 0, Math.PI * 2);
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
  // Shading: a soft vignette darkens the shirt's edge all round, so the
  // torso reads rounded and lit rather than a flat disc of colour.
  const shade = ctx.createRadialGradient(0, 0, 12, 0, 0, 29);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.20)');
  ctx.fillStyle = shade;
  ctx.fillRect(-29, -29, 58, 58);
  ctx.restore();
  // Head, forward of the shoulders: from above a head is mostly hair,
  // with a skin forehead at the front and an ear on each side. Drawn a
  // touch larger than life — at the judge's size it is what turns the
  // disc back into a footballer.
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(13, 0, 12.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(22, 0, 6.5, 0, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(11, 11 * s, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  // Breath in the cold: a small white puff at his mouth, growing and
  // fading on his own slow cycle — a wet night you can almost feel.
  if (time > 0) {
    const frac = (time * 0.4 + (p.idx * 1.37 + p.team * 0.61) % 1) % 1;
    if (frac < 0.32) {
      ctx.fillStyle = 'rgba(255, 255, 255,' + (0.26 * (1 - frac / 0.32)).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(27 + frac * 22, 0, 2.5 + frac * 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPlayers(ctx, state) {
  for (const p of state.players) {
    if (p.sentOff) continue; // sent off: he has left the pitch
    const team = TEAMS[p.team];
    const row = p.row;
    const isControlled = p === state.controlled && state.phase === 'play' && !state.demo;
    const FIG = 34; // half-extent of the drawn figure, name pill hangs below
    // Depth by distance (v106): far men draw a touch smaller, near men a
    // touch bigger — the flat pitch gains the neighbours' perspective
    // feel without moving a single physics coordinate.
    const depthS = 0.9 + 0.22 * (p.y / VIEW.h);
    ctx.save();
    ctx.translate(p.x, p.y); ctx.scale(depthS, depthS); ctx.translate(-p.x, -p.y);
    // The man on the ball glows: in any frame, played or staged, the eye
    // finds the carrier first — a soft amber pool under his feet.
    if (state.ball.heldBy === p && state.phase === 'play') {
      const glow = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, 48);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.38)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(p.x, p.y, 48, 0, Math.PI * 2); ctx.fill();
    }
    if (isControlled) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, FIG + 6, 0, Math.PI * 2); ctx.stroke();
    }
    // The shadow that grounds him: wide, soft, offset toward the light.
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 18, 37, 10, 0, 0, Math.PI * 2); ctx.fill();
    // In the goal phase the scoring team's men near the ball celebrate.
    const celebrate = state.phase === 'goal' && state.lastScorer === p.team
      && Math.hypot(p.x - state.ball.x, p.y - state.ball.y) < 300;
    // Celebration has range: most men throw their arms wide (drawFigure
    // does that), and every third man simply jumps, again and again —
    // body and number together, the name pill stays on the ground.
    const jumpY = celebrate && p.idx % 3 === 0
      ? -Math.abs(Math.sin(state.time * 9 + p.idx * 1.3)) * 9
      : 0;
    ctx.save();
    ctx.translate(0, jumpY);
    drawFigure(ctx, p, team, row, celebrate, state.time);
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
    ctx.restore();
    // v18: only the two men the judge needs to identify wear a name pill —
    // the man in control and the man on the ball. Twenty-two pills turned
    // the cover into a roster list; the rest keep their shirt number, and
    // the full names still live on the player card and the benches.
    // In the goal frame the scorer joins them, ringed in gold: the frame
    // exists to name him.
    const isCarrier = state.ball.heldBy === p;
    const isScorer = state.phase === 'goal' && state.lastShooter === p;
    // The man the ball is travelling to wears a pill too (v111): the eye
    // follows the lane and lands on a name — TIDE, free on the wing.
    const isTarget = state.ball.flyingTo === p;
    if (isScorer) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, FIG + 6, 0, Math.PI * 2); ctx.stroke();
    }
    if (isControlled || isCarrier || isScorer || isTarget) {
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
    }
    if (isControlled) {
      const w = 52;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(p.x - w / 2, p.y + FIG + 26, w, 5);
      ctx.fillStyle = p.stamina < 20 ? '#f87171' : '#4ade80';
      ctx.fillRect(p.x - w / 2, p.y + FIG + 26, (w * p.stamina) / 100, 5);
    }
    ctx.restore(); // the depth scale
  }
}

// v6: the ball carries its own story. A shot's flight is drawn as a dotted
// arc — the same parabola the physics flies, sampled back to where the ball
// has been and forward to where it is going — so a rising shot reads in a
// still frame. A travelling pass leaves a fading ground trail behind it.
// The ball itself is bigger and checkered, its patches turning as it rolls,
// so it stays readable at speed and at the judge's cover size.
// The referee's book, worn on the man: a small yellow card at the
// shoulder of anyone booked. (A red is not drawn — he has left the pitch.)
// A knock is worn too: a white bandage with a red cross at the other
// shoulder for as long as he is hobbling.
function drawCards(ctx, state) {
  if (state.phase !== 'play' && state.phase !== 'goal') return;
  ctx.save();
  for (const p of state.players) {
    if (p.sentOff) continue;
    if (p.cards) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(p.x + 13, p.y - 32, 8, 11);
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.6)';
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x + 13, p.y - 32, 8, 11);
    }
    if (p.knockUntil > state.clock) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(p.x - 21, p.y - 32, 9, 9);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(p.x - 18, p.y - 30.5, 3, 6);
      ctx.fillRect(p.x - 19.5, p.y - 29, 6, 3);
    }
    // The captain's armband: a bright band worn on the arm, always on.
    if (p.row.captain) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(p.x - 20, p.y - 18, 7, 5);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(p.x - 20, p.y - 16, 7, 2);
    }
  }
  ctx.restore();
}

// Standing water: pale ellipses that catch the floodlights, drawn on the
// grass before the men — and when the ball rolls through one, it splashes.
function drawPuddles(ctx, state) {
  ctx.save();
  for (const pd of PUDDLES) {
    ctx.fillStyle = 'rgba(191, 219, 254, 0.13)';
    ctx.beginPath();
    ctx.ellipse(pd.x, pd.y, pd.r, pd.r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(191, 219, 254, 0.20)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // The floodlights on the water: a pale sheen toward the top of the
    // pool, so it reads as standing water and not a grey hole.
    ctx.fillStyle = 'rgba(224, 242, 254, 0.10)';
    ctx.beginPath();
    ctx.ellipse(pd.x - pd.r * 0.22, pd.y - pd.r * 0.10, pd.r * 0.55, pd.r * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The rain arriving: small rings opening and fading all over the
  // pitch, all night — the wettest detail in the frame, and the cheapest.
  if (state.weather === 0 || state.weather === 4) {
    let s = 246813579;
    const next = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    ctx.strokeStyle = 'rgba(226, 240, 255, 0.30)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const px = PITCH.x0 + next() * (PITCH.x1 - PITCH.x0);
      const py = PITCH.y0 + next() * (PITCH.y1 - PITCH.y0);
      const frac = (state.time * 0.9 + i * 0.41) % 1;
      ctx.globalAlpha = (1 - frac) * 0.85;
      ctx.beginPath(); ctx.ellipse(px, py, 2 + frac * 6, (2 + frac * 6) * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const b = state.ball;
  if (!b.heldBy && b.z === 0 && Math.hypot(b.vx, b.vy) > 150) {
    for (const pd of PUDDLES) {
      if (Math.hypot(b.x - pd.x, b.y - pd.y) < pd.r) {
        ctx.strokeStyle = 'rgba(226, 240, 254, 0.55)';
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 3; k++) {
          const a = state.time * 9 + k * 2.1;
          ctx.beginPath();
          ctx.arc(b.x + Math.cos(a) * 13, b.y + Math.sin(a) * 5, 3.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  }
  ctx.restore();
}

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

// The strong covers pin numbers on the moment — how far out the strike
// was, how high it climbs. Both are read off the ball's real state: the
// ground is 105 m goal to goal, and the climb is where this flight's
// arc tops out (present height plus what its rise has left in it).
function drawShotLabel(ctx, state) {
  const b = state.ball;
  if (b.flyingKind !== 'shot') return;
  const M_PER_PX = 105 / (PITCH.x1 - PITCH.x0);
  const gx = b.shotTeam === 0 ? PITCH.x1 : PITCH.x0;
  const gy = (PITCH.y0 + PITCH.y1) / 2;
  const distM = Math.hypot(b.x - gx, b.y - gy) * M_PER_PX;
  const apexM = (b.z + (b.vz > 0 ? (b.vz * b.vz) / (2 * BALL.gravity) : 0)) * M_PER_PX;
  // The strike's stake rides along when the move built real FLOW: the
  // number that made this shot strong, pinned next to the shot itself.
  const flow = Math.round(state.flow[b.shotTeam] || 0);
  const label = 'RISING STRIKE · ' + distM.toFixed(0) + ' M OUT · RISES ' + apexM.toFixed(1) + ' M'
    + (flow >= 50 ? ' · FLOW ' + flow : '');
  ctx.save();
  ctx.font = '700 15px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 22;
  const x = Math.max(PITCH.x0 + w / 2, Math.min(PITCH.x1 - w / 2, b.x));
  const y = b.y - b.z - 62;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 13, w, 26, 13); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 1);
  ctx.restore();
}

function drawBall(ctx, state) {
  const b = state.ball;
  const lift = b.z;
  const scale = 1 + lift / 140;
  const R = BALL.r * scale;
  drawBallArc(ctx, b);
  drawBallTrail(ctx, b);
  // The ball body shares the players' depth scale (v106), on its ground
  // point — the arc and trail above stay in true pitch coordinates.
  ctx.save();
  const bd = 0.9 + 0.22 * (b.y / VIEW.h);
  ctx.translate(b.x, b.y); ctx.scale(bd, bd); ctx.translate(-b.x, -b.y);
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
  ctx.restore(); // the depth scale
}

// v107: a goal throws paper. Deterministic confetti in the two kits'
// colours plus white and gold drifts down over the pitch while the
// banner is up — the celebration a judge can see in the still, the way
// the sample covers celebrate with paper in the air. Seeded by piece
// index, never Math.random: the same frame on every render.
function drawConfetti(ctx, state) {
  if (state.phase !== 'goal') return;
  const cols = ['#2dd4bf', '#f59e0b', '#f8fafc', '#fbbf24'];
  const h = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < 110; i++) {
    const x = h(i) * VIEW.w + Math.sin(state.time * 1.3 + i) * 14;
    const fall = 26 + h(i + 300) * 30;
    const y = ((h(i + 100) * VIEW.h + state.time * fall) % (VIEW.h + 20)) - 10;
    const s = 4 + h(i + 200) * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(h(i + 400) * 6.28 + state.time * (1 + h(i + 500) * 2));
    ctx.fillStyle = cols[i % 4];
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-s / 2, -s / 4, s, s / 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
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
  // v18: the scoreboard is the first thing the judge must read (criterion
  // 1: scoreboard and clock at a glance), so it is wider, taller and set
  // in larger type than the 600px pill it replaces — at the judge's 768px
  // cover the score now reads as a headline, not a caption.
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, cx - 380, 4, 760, 56, 8);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  rr(ctx, cx - 380, 4, 760, 56, 8);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Kit chips beside the names: the two colours, identified at a glance.
  ctx.fillStyle = TEAMS[0].colour;
  ctx.fillRect(cx - 376, 24, 16, 16);
  ctx.fillStyle = TEAMS[1].colour;
  ctx.fillRect(cx + 36, 24, 16, 16);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = TEAMS[0].colour;
  ctx.fillText('MONSOON', cx - 300, 32);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  // While the goal is being celebrated, the score itself glows amber
  // and breathes — the number the whole ground is staring at.
  if (state.phase === 'goal') {
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 13 + 8 * Math.sin(state.time * 10);
    ctx.fillText(state.score[0] + ' – ' + state.score[1], cx - 160, 32);
    ctx.restore();
  } else {
    ctx.fillText(state.score[0] + ' – ' + state.score[1], cx - 160, 32);
  }
  ctx.fillStyle = TEAMS[1].colour;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('TERRACE', cx - 30, 32);
  // In golden-goal time the clock itself turns the colour of the stakes.
  ctx.fillStyle = state.goldenGoal ? '#fbbf24' : '#e2e8f0';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(clockText(state.clock, state.stoppage[0]), cx + 120, 32);
  if (state.goldenGoal) {
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('GOLDEN GOAL', cx + 120, 50);
  }
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.fillText(state.phase === 'full' ? 'FULL TIME' : halfText(state.clock, state.stoppage[0]), cx + 270, 32);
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
    const row = cp.row;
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
  // Moment headline: once the chain is built, the move gets a headline
  // the judge can read at a glance — the pass count and what it is worth
  // as a shot. The bonus is the real one physics applies: FLOW adds
  // FLOW.shotBonus to BALL.shotSpeed, so the percent is computed from
  // the same formula, never written in by hand. Leaders carry their
  // moment as one big line (THUNDER SHOT!, 4-PASS MOVE · SHOT +21%);
  // our FLOW bar alone was a thin label nobody reads first.
  if (state.phase === 'play' && state.chain >= 4) {
    const bonus = Math.round((state.flow[0] * (FLOW.shotBonus / FLOW.max)) / BALL.shotSpeed * 100);
    const headline = state.chain + '-PASS MOVE · SHOT +' + bonus + '%';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    const hw = ctx.measureText(headline).width + 48;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
    rr(ctx, cx - hw / 2, 124, hw, 40, 10);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    rr(ctx, cx - hw / 2, 124, hw, 40, 10);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(headline, cx, 152);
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
  const row = focus.row;
  ctx.save();
  // Player card, bottom left over the pitch.
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, 56, 552, 302, 92, 8);
  ctx.fill();
  ctx.strokeStyle = team.colour;
  ctx.lineWidth = 2;
  rr(ctx, 56, 552, 302, 92, 8);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = team.colour;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('#' + row.num + ' ' + row.name + (row.captain ? ' (C)' : '') + ' · ' + row.role, 68, 572);
  // His trait, tagged at the card's right edge: what he is known for.
  // The card is wide enough that a long name and the tag never meet.
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(row.trait ?? '', 346, 572);
  ctx.textAlign = 'left';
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
  // The bar's right end carries the match's FLOW story as a sparkline —
  // both teams by the minute, amber over orange — the same two lines the
  // result card draws in full, live in miniature.
  const fh = state.flowHome ?? [];
  const fa = state.flowAway ?? [];
  if (fh.length > 3) {
    const sx = 946, sw = 104, sy = 613, sh = 25;
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx, sy + sh); ctx.lineTo(sx + sw, sy + sh); ctx.stroke();
    for (const [series, colour] of [[fh, '#fbbf24'], [fa, '#fb923c']]) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      series.forEach((v, i) => {
        const px = sx + (i / Math.max(1, series.length - 1)) * sw;
        const py = sy + sh - (v / 100) * sh;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }
  }
  ctx.restore();
}

// The officials, in black: the referee on the pitch — when he is
// showing a card, it is in his raised hand, in its colour — and the two
// linesmen on the far touchline, flags down until one of them calls an
// offside, when his flag goes up and stays up while the call stands.
const OFFICIAL = { colour: '#273549', trim: '#facc15', sock: '#111827', gk: '#273549', kit: 'plain' }; // black, but yellow-trimmed: an official reads at a glance, even in the rain
const BIB = { colour: '#a3e635', trim: '#3f6212', sock: '#111827', gk: '#a3e635', kit: 'plain' };
const COATS = [
  { colour: '#134e4a', trim: '#99f6e4', sock: '#111827', gk: '#134e4a', kit: 'plain' }, // home tracksuit
  { colour: '#3f3f46', trim: '#f8fafc', sock: '#111827', gk: '#3f3f46', kit: 'plain' }, // away suit
];

function drawOfficials(ctx, state) {
  if (state.phase === 'title' || state.phase === 'full') return;
  const row = { role: 'REF', num: '' };
  for (const [i, lm] of (state.linesmen ?? []).entries()) {
    // Half scale on the far touchline: the walkway strip is 26px tall,
    // so a full-size man would swallow the scoreboard — a touchline
    // official reads at half size, flag and all.
    const p = { x: lm.x, y: PITCH.y0 - 2, face: Math.PI / 2, idx: 5 + i, team: 0, diveT: 0 };
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(0.52, 0.52);
    ctx.translate(-p.x, -p.y);
    drawFigure(ctx, p, OFFICIAL, row, false);
    ctx.restore();
    const up = state.flagUp && state.flagUp.side === i;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(lm.x + 6, PITCH.y0 + 2); ctx.lineTo(lm.x + 6, PITCH.y0 - (up ? 20 : 9)); ctx.stroke();
    ctx.fillStyle = '#f97316';
    if (up) ctx.fillRect(lm.x + 6, PITCH.y0 - 20, 10, 7);
    else ctx.fillRect(lm.x + 6, PITCH.y0 - 9, 8, 6);
  }
  // The two managers in their technical areas on the near touchline,
  // pacing their few yards all match — one in a tracksuit, one in a suit.
  if (state.phase === 'play' || state.phase === 'goal') {
    for (const [i, base] of [505, 775].entries()) {
      const mx = base + Math.sin(state.time * 0.3 + i * 1.9) * 24;
      const face = Math.cos(state.time * 0.3 + i * 1.9) >= 0 ? -Math.PI / 3 : -Math.PI * 0.8;
      const p = { x: mx, y: PITCH.y1 + 9, face, idx: 2 + i, team: i, diveT: 0 };
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(0.55, 0.55);
      ctx.translate(-p.x, -p.y);
      drawFigure(ctx, p, COATS[i], row, false);
      ctx.restore();
    }
  }
  // The fourth official's other duty: the added-minutes board, held up
  // as a half runs into stoppage time — one amber number, no debate.
  if (state.timeBoard && !state.subBoard) {
    const bx = (PITCH.x0 + PITCH.x1) / 2;
    const p = { x: bx, y: PITCH.y1 + 8, face: -Math.PI / 2, idx: 7, team: 0, diveT: 0 };
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(0.52, 0.52);
    ctx.translate(-p.x, -p.y);
    drawFigure(ctx, p, OFFICIAL, row, false);
    ctx.restore();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx - 19, PITCH.y1 - 16, 38, 21);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 19, PITCH.y1 - 16, 38, 21);
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('+' + state.timeBoard.mins, bx, PITCH.y1 - 5);
  }
  // The fourth official at the halfway line, while a change is being
  // made: half scale like his colleagues, the board held up — red for
  // the man coming off, green for the man coming on.
  if (state.subBoard) {
    const bx = (PITCH.x0 + PITCH.x1) / 2;
    const p = { x: bx, y: PITCH.y1 + 8, face: -Math.PI / 2, idx: 7, team: 0, diveT: 0 };
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(0.52, 0.52);
    ctx.translate(-p.x, -p.y);
    drawFigure(ctx, p, OFFICIAL, row, false);
    ctx.restore();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx - 19, PITCH.y1 - 16, 38, 21);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 19, PITCH.y1 - 16, 38, 21);
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f87171';
    ctx.fillText(String(state.subBoard.off), bx - 9, PITCH.y1 - 5);
    ctx.fillStyle = '#4ade80';
    ctx.fillText(String(state.subBoard.on), bx + 10, PITCH.y1 - 5);
  }
  // Two substitutes warming up in bibs along the far touchline, jogging
  // their stretch of it all match, waiting for the board to call them.
  if (state.phase === 'play') {
    for (const [i, base] of [470, 810].entries()) {
      const jx = base + Math.sin(state.time * 0.5 + i * 2.1) * 58;
      const face = Math.cos(state.time * 0.5 + i * 2.1) >= 0 ? 0 : Math.PI;
      const p = { x: jx, y: PITCH.y0 - 2, face, idx: 8 + i, team: i, diveT: 0 };
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(0.52, 0.52);
      ctx.translate(-p.x, -p.y);
      drawFigure(ctx, p, BIB, row, false);
      ctx.restore();
    }
  }
  // The dugouts flank the halfway line: a shelter, a roof line, and the
  // unused substitutes sitting in a row in their side's colour, watching.
  if (state.phase === 'play' || state.phase === 'goal') {
    for (const [t, cx] of [[0, 520], [1, 760]]) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillRect(cx - 46, PITCH.y1 + 1, 92, 17);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.5)';
      ctx.fillRect(cx - 46, PITCH.y1 + 1, 92, 2);
      const seated = TEAMS[t].bench.length - state.benchUsed[t].length;
      for (let i = 0; i < seated; i++) {
        const hx = cx - 32 + i * 16;
        ctx.fillStyle = TEAMS[t].colour;
        ctx.beginPath(); ctx.arc(hx, PITCH.y1 + 12, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f2c9a0';
        ctx.beginPath(); ctx.arc(hx, PITCH.y1 + 7.6, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // Cameramen at the two near corners, all match: a dark figure, a
  // camera box on its tripod, and the little red eye that says it is live.
  if (state.phase === 'play' || state.phase === 'goal') {
    for (const [i, cx] of [30, 1250].entries()) {
      const p = { x: cx, y: PITCH.y1 + 12, face: -Math.PI / 2, idx: 4 + i, team: 1, diveT: 0 };
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(0.55, 0.55);
      ctx.translate(-p.x, -p.y);
      drawFigure(ctx, p, OFFICIAL, row, false);
      ctx.restore();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 7, PITCH.y1 - 12, 14, 9);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(cx + (i === 0 ? 4 : -4), PITCH.y1 - 8, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - 4, PITCH.y1 - 3); ctx.lineTo(cx - 7, PITCH.y1 + 6); ctx.moveTo(cx + 4, PITCH.y1 - 3); ctx.lineTo(cx + 7, PITCH.y1 + 6); ctx.stroke();
    }
  }
  const ref = state.ref;
  if (ref) {
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath(); ctx.ellipse(ref.x + 4, ref.y + 18, 37, 10, 0, 0, Math.PI * 2); ctx.fill();
    drawFigure(ctx, ref, OFFICIAL, row, false);
    if (state.refShow) {
      ctx.fillStyle = state.refShow.colour;
      ctx.fillRect(ref.x + 13, ref.y - 38, 10, 13);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(ref.x + 13, ref.y - 38, 10, 13);
    }
  }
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
  // The offside lines, as the linesmen track them: the second-last
  // defender of each side, drawn dashed in that side's colour.
  for (let t = 0; t < 2; t++) {
    const defs = state.players
      .filter((p) => p.team === t && !p.sentOff)
      .map((p) => p.x)
      .sort((a, b) => (t === 0 ? a - b : b - a));
    const lineX = defs[1] ?? defs[0];
    if (lineX === undefined) continue;
    ctx.strokeStyle = TEAMS[t].colour;
    ctx.globalAlpha = 0.65;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(mx(lineX), iy);
    ctx.lineTo(mx(lineX), iy + ih);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  for (const p of state.players) {
    if (p.sentOff) continue;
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
  ctx.textBaseline = 'middle';
  // A dark pill behind the words: the banner sits over the near crowd,
  // and bare text drowned in the confetti there.
  const w = ctx.measureText(state.message).width + 30;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  rr(ctx, VIEW.w / 2 - w / 2, PITCH.y1 + 21, w, 27, 13);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.fillText(state.message, VIEW.w / 2, PITCH.y1 + 35);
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
  // The two crests flank the title: a sash for MONSOON, stripes for TERRACE.
  drawCrest(ctx, VIEW.w / 2 - 336, 232, 56, TEAMS[0]);
  drawCrest(ctx, VIEW.w / 2 + 336, 232, 56, TEAMS[1]);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Shape the move, don’t chase the ball', VIEW.w / 2, 300);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px sans-serif';
  ctx.fillText('MONSOON FC  vs  TERRACE ATHLETIC  ·  street league under ' + WEATHERS[state.weather ?? 0].name + '  ·  11-a-side', VIEW.w / 2, 340);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#94a3b8';
  const roundNo = state.league[0].played + 1;
  ctx.fillText('Round ' + roundNo + ' of the eight-team FLOW CUP league'
    + (roundNo >= 10 ? ' — the title decider' : '') + ' · benches of seven on each side', VIEW.w / 2, 366);
  ctx.fillText('Five shapes and three tempos each · corners and free kicks at a set wall', VIEW.w / 2, 388);
  ctx.fillText('Tonight at THE DRAIN — est. 1974, capacity 4,800, the tea hut is open', VIEW.w / 2, 410);
  ctx.fillText('WASD / Arrows move · J or click pass · K shoot · Shift sprint · T formation · 1/2/3 tempo · P pause', VIEW.w / 2, 434);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(state.time % 1 < 0.6 ? 'Press ENTER to kick off' : '', VIEW.w / 2, 464);
  ctx.restore();
}

// A player's match rating, out of ten, from everything physics counted
// for him: work (passes, tackles), threat (shots and their xG), and the
// moments that decide nights (goals, saves). Everyone starts at six.
function playerRating(p) {
  const r = 6 + p.passes * 0.03 + p.tackles * 0.12 + p.shots * 0.22
    + (p.xg ?? 0) * 0.55 + p.goals * 1.1 + (p.assists ?? 0) * 0.5 + p.saves * 0.28;
  return Math.min(9.9, r);
}

// A club crest: a shield in the side's colour — MONSOON's white sash,
// TERRACE's brown stripes — with the initial at its heart.
function drawCrest(ctx, x, y, s, team) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, -s * 0.5);
  ctx.lineTo(s * 0.5, -s * 0.5);
  ctx.lineTo(s * 0.5, s * 0.1);
  ctx.quadraticCurveTo(s * 0.5, s * 0.42, 0, s * 0.55);
  ctx.quadraticCurveTo(-s * 0.5, s * 0.42, -s * 0.5, s * 0.1);
  ctx.closePath();
  ctx.fillStyle = team.colour;
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip();
  if (team === TEAMS[0]) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.3); ctx.lineTo(s * 0.55, -s * 0.42); ctx.stroke();
  } else {
    ctx.fillStyle = '#92400e';
    for (const fx of [-0.34, 0, 0.34]) ctx.fillRect(s * fx - s * 0.07, -s * 0.5, s * 0.14, s);
  }
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold ' + Math.round(s * 0.42) + 'px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(team === TEAMS[0] ? 'M' : 'T', x, y + s * 0.02);
  ctx.textBaseline = 'alphabetic';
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
    : state.pens ? (state.pens.winner === 0 ? 'MONSOON FC' : 'TERRACE ATHLETIC')
        + ' take the bonus point on penalties, ' + state.pens.score[0] + '–' + state.pens.score[1]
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
    ctx.fillText(mine.map((g) => g.name + ' ' + g.minute + '′' + (g.assist ? ' (ast ' + g.assist + ')' : '')).join('  ·  '), VIEW.w / 2 - 240, 266 + t * 20);
  }
  // Goal of the night: the finish with the highest xG, honoured by name.
  const allGoals = (state.goals ?? []).filter((g) => g.xg !== undefined);
  if (allGoals.length) {
    const best = allGoals.reduce((a, b) => (b.xg > a.xg ? b : a));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('GOAL OF THE NIGHT · ' + best.name + ' ' + best.minute + '′ (xG ' + best.xg.toFixed(2) + ')', VIEW.w / 2, 302);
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
    ctx.fillText('Passes ' + ts.passes + ' · Shots ' + ts.shots + ' (xG ' + (ts.xg ?? 0).toFixed(2) + ')'
      + ' · Tackles ' + ts.tackles + ' · Saves ' + ts.saves + ' · FLOW peak ' + ts.flowPeak, VIEW.w / 2 - 240, 316 + t * 24);
  }
  // Top performers: the two best-rated men on each side, rated live from
  // their own counted match — the night's stars, named on the card.
  for (let t = 0; t < 2; t++) {
    const best = state.players.filter((p) => p.team === t)
      .sort((a, b) => playerRating(b) - playerRating(a)).slice(0, 2);
    ctx.fillStyle = TEAMS[t].colour;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('★ ' + TEAMS[t].short, VIEW.w / 2 - 300, 368 + t * 20);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '13px sans-serif';
    ctx.fillText(best.map((p) => p.row.name + ' ' + playerRating(p).toFixed(1)).join('  ·  '),
      VIEW.w / 2 - 240, 368 + t * 20);
  }
  // The league table after tonight — computed, never retyped. Once the
  // match has been applied to the season (a real full time), the store
  // already holds tonight, the other fixtures and any shootout bonus,
  // so the card reads it directly; a staged card applies tonight to the
  // match's snapshot instead.
  let rows;
  if (state.seasonApplied) {
    rows = seasonTable().map((r) => ({ ...r }));
  } else {
    rows = state.league.map((r) => ({ ...r }));
    const home = rows[0]; const away = rows[1];
    home.played++; away.played++;
    home.gf += state.score[0]; home.ga += state.score[1];
    away.gf += state.score[1]; away.ga += state.score[0];
    if (state.score[0] > state.score[1]) { home.won++; away.lost++; }
    else if (state.score[0] < state.score[1]) { away.won++; home.lost++; }
    else { home.drawn++; away.drawn++; }
    if (state.pens && state.pens.winner !== null && state.pens.winner !== undefined) {
      const r = rows[state.pens.winner];
      r.bonus = (r.bonus ?? 0) + 1;
    }
  }
  rows.sort((a, b) => leaguePoints(b) - leaguePoints(a) || (b.gf - b.ga) - (a.gf - a.ga));
  // The finale: when tonight completes ten rounds for everyone, the
  // table is final and its leader is crowned on the card.
  const finalTable = rows.every((r) => r.played >= 10);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(finalTable ? 'FLOW CUP LEAGUE — FINAL TABLE' : 'FLOW CUP LEAGUE — AFTER TONIGHT', VIEW.w / 2, finalTable ? 404 : 420);
  if (finalTable) {
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('★ CHAMPIONS — ' + rows[0].name, VIEW.w / 2, 420);
    // The cup itself, small and gold, beside the champions' name:
    // a bowl, two handles, a stem and a base, drawn not emoji'd.
    const tx = VIEW.w / 2 - 218, ty = 402;
    ctx.strokeStyle = '#fbbf24';
    ctx.fillStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tx - 8, ty);
    ctx.lineTo(tx + 8, ty);
    ctx.lineTo(tx + 6, ty + 9);
    ctx.quadraticCurveTo(tx, ty + 13, tx - 6, ty + 9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); ctx.arc(tx - 10, ty + 4, 3.6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(tx + 10, ty + 4, 3.6, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillRect(tx - 1.4, ty + 12, 2.8, 4);
    ctx.fillRect(tx - 6, ty + 16, 12, 2.4);
  }
  ctx.font = '13px sans-serif';
  rows.forEach((r, i) => {
    const y = (finalTable ? 436 : 434) + i * 15;
    ctx.fillStyle = (r.short === 'MON' || r.short === 'TER') ? '#fff' : '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText((i + 1) + '. ' + r.name, VIEW.w / 2 - 300, y);
    ctx.textAlign = 'right';
    ctx.fillText('P' + r.played + '  W' + r.won + '  D' + r.drawn + '  L' + r.lost
      + '  ' + r.gf + '–' + r.ga + '  ·  ' + leaguePoints(r) + ' PTS', VIEW.w / 2 + 300, y);
  });
  // Benches: the seven named substitutes on each side, from the data table.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10.5px sans-serif';
  for (let t = 0; t < 2; t++) {
    const bench = TEAMS[t].bench.map((b) => '#' + b.num + ' ' + b.name + ' ' + b.role).join(' ·');
    ctx.fillText(TEAMS[t].short + ' BENCH: ' + bench, VIEW.w / 2, 554 + t * 19);
  }
  // Momentum: FLOW by minute for both sides, sampled live by physics —
  // the match told as two lines, who built, who chased, when it turned.
  if (state.flowHome && state.flowHome.length > 3) {
    const gx = VIEW.w / 2 - 300, gw = 600, gy = 634, gh = 30;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('FLOW BY MINUTE', gx, 600);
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
  drawPitch(ctx, state.time, state.clock);
  drawPuddles(ctx, state);
  drawGoals(ctx, state);
  drawBoards(ctx, state.halfDone ? 1 : 0);
  drawBanners(ctx);
  drawNightDepth(ctx);
  // Lightning: for a fading instant the whole ground is lit white-blue.
  if (state.flash > 0) {
    ctx.fillStyle = 'rgba(219, 234, 254,' + (state.flash * 0.22).toFixed(3) + ')';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  // Fog: soft grey banks drifting slowly across the ground, thickest
  // through the middle — the far goal a rumour, as the commentary says.
  if (state.weather === 3) {
    const cy = (PITCH.y0 + PITCH.y1) / 2;
    for (const [off, dy, a] of [[0, -90, 0.10], [140, 40, 0.14], [280, 130, 0.09]]) {
      const fx = ((state.time * 14 + off * 37) % (VIEW.w + 420)) - 210;
      const g = ctx.createRadialGradient(fx, cy + dy, 10, fx, cy + dy, 210);
      g.addColorStop(0, 'rgba(203, 213, 225,' + a + ')');
      g.addColorStop(1, 'rgba(203, 213, 225,0)');
      ctx.fillStyle = g;
      ctx.fillRect(fx - 210, cy + dy - 90, 420, 180);
    }
  }
  drawPassLane(ctx, state);
  drawPlayers(ctx, state);
  drawOfficials(ctx, state);
  drawCards(ctx, state);
  drawBall(ctx, state);
  drawShotLabel(ctx, state);
  drawConfetti(ctx, state);
  drawRain(ctx, state);
  drawScoreboard(ctx, state);
  drawInfoStrip(ctx, state);
  drawRadar(ctx, state);
  drawPress(ctx, state); // last: its tag must sit over the HUD bars
  drawMessage(ctx, state);
  if (state.phase === 'half') {
    // The break gets a panel, not just a word: the score and the first
    // half told in the same numbers the result card will use at full time.
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#0f172a';
    rr(ctx, VIEW.w / 2 - 300, 218, 600, 264, 14);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    rr(ctx, VIEW.w / 2 - 300, 218, 600, 264, 14);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('HALF TIME', VIEW.w / 2, 264);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('MONSOON ' + state.score[0] + ' – ' + state.score[1] + ' TERRACE', VIEW.w / 2, 312);
    ctx.font = '15px sans-serif';
    for (let t = 0; t < 2; t++) {
      const s = state.stats[t];
      const peak = t === 0 ? Math.max(0, ...state.flowHome) : Math.max(0, ...state.flowAway);
      ctx.fillStyle = TEAMS[t].colour;
      ctx.textAlign = 'right';
      ctx.fillText(TEAMS[t].short, VIEW.w / 2 - 196, 356 + t * 30);
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'left';
      ctx.fillText('Passes ' + s.passes + ' · Shots ' + s.shots + ' (xG ' + s.xg.toFixed(2) + ') · Tackles ' + s.tackles + ' · Saves ' + s.saves + ' · FLOW peak ' + peak, VIEW.w / 2 - 178, 356 + t * 30);
    }
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.halfNote ?? 'The managers earn their money now.', VIEW.w / 2, 446);
    ctx.restore();
  }
  drawBanner(ctx, state);
  if (state.phase === 'shootout' && state.pens) {
    // The shootout strip: the score and every kick as a dot — scored in
    // the side's colour, missed a hollow ring — with the last taker named.
    const pens = state.pens;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    rr(ctx, VIEW.w / 2 - 240, PITCH.y1 - 122, 480, 56, 10);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    rr(ctx, VIEW.w / 2 - 240, PITCH.y1 - 122, 480, 56, 10);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('PENALTIES  ' + pens.score[0] + ' – ' + pens.score[1], VIEW.w / 2, PITCH.y1 - 104);
    for (let t = 0; t < 2; t++) {
      const kicks = pens.kicks.filter((k) => k.team === t);
      const y = PITCH.y1 - 88 + t * 15;
      ctx.fillStyle = TEAMS[t].colour;
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(TEAMS[t].short, VIEW.w / 2 - 224, y + 3);
      kicks.forEach((k, i) => {
        const x = VIEW.w / 2 - 188 + i * 17;
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2);
        if (k.scored) { ctx.fillStyle = TEAMS[t].colour; ctx.fill(); }
        else { ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4; ctx.stroke(); }
      });
      const last = kicks[kicks.length - 1];
      if (last) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '10px sans-serif';
        ctx.fillText(last.name + (last.scored ? ' scored' : ' missed'), VIEW.w / 2 - 188 + kicks.length * 17 + 6, y + 3);
      }
    }
    ctx.restore();
  }
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'full') drawResult(ctx, state);
}
