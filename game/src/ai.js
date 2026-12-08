// ROLE: the brains off the ball — teammates holding shape, opponents pressing
// the carrier, the keeper guarding his line — and the demo driver that plays
// both sides when nobody is at the keyboard.
import { PITCH, PLAYER, STAMINA } from './config.js';
import { anchorOf } from './teams.js';
import { dist, passBall, shootBall } from './physics.js';

function moveToward(p, tx, ty, dt, mul) {
  const dx = tx - p.x; const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) return;
  const tired = p.stamina < STAMINA.tiredBelow ? PLAYER.tiredMul : 1;
  const sp = (p.speed ?? PLAYER.baseSpeed) * tired * (mul ?? 1);
  const step = Math.min(d, sp * dt);
  p.vx = (dx / d) * sp; p.vy = (dy / d) * sp;
  p.x += (dx / d) * step; p.y += (dy / d) * step;
  p.face = Math.atan2(dy, dx);
}

function clampPitch(p) {
  p.x = Math.max(PITCH.x0 + 8, Math.min(PITCH.x1 - 8, p.x));
  p.y = Math.max(PITCH.y0 + 8, Math.min(PITCH.y1 - 8, p.y));
}

function bestPassTarget(state, from) {
  let best = null; let bestScore = -Infinity;
  for (const m of state.players) {
    if (m.team !== from.team || m === from) continue;
    const d = dist(from.x, from.y, m.x, m.y);
    if (d < 60) continue;
    let openness = 0;
    for (const o of state.players) {
      if (o.team === from.team) continue;
      openness += dist(m.x, m.y, o.x, o.y);
    }
    const forward = from.team === 0 ? (m.x - from.x) : (from.x - m.x);
    const score = openness + forward * 1.2 - d * 0.25;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

export function decidePassOrShoot(state, carrier) {
  const goalX = carrier.team === 0 ? PITCH.x1 : PITCH.x0;
  const goalD = dist(carrier.x, carrier.y, goalX, (PITCH.y0 + PITCH.y1) / 2);
  // Shoot when FLOW has charged the strike, or from close range regardless:
  // a forward through on goal does not wait for the chain to build.
  if ((goalD < 430 && state.flow[carrier.team] > 25) || goalD < 300) {
    shootBall(state, carrier);
    return;
  }
  const target = bestPassTarget(state, carrier);
  if (target) passBall(state, carrier, target);
}

export function stepAI(state, dt, input) {
  const ball = state.ball;
  const carrier = ball.heldBy;
  for (const p of state.players) {
    if (p.team === 0 && p === state.controlled && !state.demo && state.phase === 'play') continue;
    const row = p.idx;
    if (row === 0) {
      // Keeper: stay on the line between the ball and his goal's centre,
      // a step out; dive across when a shot is flying at him.
      const gx = p.team === 0 ? PITCH.x0 + 14 : PITCH.x1 - 14;
      const cy = (PITCH.y0 + PITCH.y1) / 2;
      let ty = cy + (ball.y - cy) * 0.45;
      let mul = 0.9;
      if (ball.flyingKind === 'shot' && ball.shotTeam !== p.team) {
        ty = ball.y; mul = 1.4; p.diveT = 0.5;
      }
      moveToward(p, gx, ty, dt, mul);
      p.x = gx;
      continue;
    }
    if (carrier && carrier.team === p.team && carrier !== p) {
      // Teammate of the carrier: hold shape, drift into space ahead.
      const a = anchorOf(p.team, p.idx, PITCH, ball.x);
      const ahead = p.team === 0 ? 40 : -40;
      moveToward(p, a.x + ahead * 0.4, a.y, dt, 0.85);
    } else if (carrier && carrier.team !== p.team) {
      // Opponent: the two nearest press the carrier, the rest mark space.
      const d = dist(p.x, p.y, carrier.x, carrier.y);
      const pressers = state.players
        .filter((q) => q.team === p.team && q.idx !== 0)
        .sort((a, b) => dist(a.x, a.y, carrier.x, carrier.y) - dist(b.x, b.y, carrier.x, carrier.y))
        .slice(0, 2);
      if (pressers.includes(p)) moveToward(p, carrier.x, carrier.y, dt, 0.98);
      else {
        const a = anchorOf(p.team, p.idx, PITCH, ball.x);
        moveToward(p, a.x, a.y, dt, 0.8);
      }
    } else {
      const a = anchorOf(p.team, p.idx, PITCH, ball.x);
      moveToward(p, a.x, a.y, dt, 0.85);
    }
    clampPitch(p);
    if (p.diveT > 0) p.diveT -= dt;
  }
  // Demo driver: the home carrier picks a pass or a shot on his own.
  if (state.demo && carrier && carrier.team === 0 && state.phase === 'play') {
    state.demoT = (state.demoT ?? 0) + dt;
    if (state.demoT > 0.55) {
      state.demoT = 0;
      decidePassOrShoot(state, carrier);
    }
  }
  // The away carrier does the same, a beat slower and a shade less sharp.
  if (carrier && carrier.team === 1 && state.phase === 'play') {
    state.awayT = (state.awayT ?? 0) + dt;
    if (state.awayT > 0.95) {
      state.awayT = 0;
      if (state.rng() < 0.8) decidePassOrShoot(state, carrier);
    }
  }
}

// The human's controlled player: run toward the movement keys, sprint on Shift.
export function stepControlled(state, dt, move, sprinting) {
  const p = state.controlled;
  if (!p || state.phase !== 'play') return;
  const len = Math.hypot(move.x, move.y);
  if (len < 0.05) { p.vx = 0; p.vy = 0; return; }
  const tired = p.stamina < STAMINA.tiredBelow ? PLAYER.tiredMul : 1;
  const sprint = sprinting && p.stamina > 0;
  const sp = (p.speed ?? PLAYER.baseSpeed) * tired * (sprint ? PLAYER.sprintMul : 1);
  p.vx = (move.x / len) * sp; p.vy = (move.y / len) * sp;
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.face = Math.atan2(move.y, move.x);
  clampPitch(p);
}
