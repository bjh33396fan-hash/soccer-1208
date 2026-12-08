// ROLE: ball physics and the rules of the pitch — passes that travel, shots
// that rise, goals, saves, tackles and restarts. No drawing here.
import { BALL, FLOW, GOAL, PITCH, STAMINA } from './config.js';
import { switchControl } from './state.js';
import { TEAMS } from './teams.js';

export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

function playerName(p) {
  return TEAMS[p.team].players[p.idx].name;
}

function say(state, text) {
  state.commentary = text;
}

function goalScored(state, team) {
  state.score[team]++;
  state.lastScorer = team;
  // The scorer and the minute, kept for the result card's scorers line —
  // two clock seconds are one game minute, the clock runs to 180.
  if (state.lastShooter && state.lastShooter.row) {
    state.goals.push({
      team,
      name: state.lastShooter.row.name,
      minute: Math.min(90, Math.floor(state.clock / 2) + 1),
    });
  }
  state.phase = 'goal';
  state.phaseT = 0;
  state.crowd = 1;
  state.banner = { text: 'GOAL!', sub: (team === 0 ? 'MONSOON FC' : 'TERRACE ATHLETIC') + ' scores', t: 0 };
  state.flow[team] = Math.min(FLOW.max, state.flow[team] + 10);
  say(state, TEAMS[team].name + ' score — the move was built, not chased. ' + state.score[0] + '–' + state.score[1] + '.');
  state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
  state.ball.heldBy = null; state.ball.flyingTo = null; state.ball.flyingKind = null;
}

function restartThrowIn(state, x, y, team) {
  state.ball.x = Math.max(PITCH.x0 + 20, Math.min(PITCH.x1 - 20, x));
  state.ball.y = Math.max(PITCH.y0 + 20, Math.min(PITCH.y1 - 20, y));
  state.ball.z = 0; state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
  const taker = nearestPlayer(state, team, state.ball.x, state.ball.y);
  state.ball.heldBy = taker; state.ball.flyingTo = null;
  state.ball.lastTouch = team;
  state.message = 'THROW-IN · ' + (team === 0 ? 'MONSOON' : 'TERRACE');
  state.messageT = 1.6;
  switchControl(state);
}

function nearestPlayer(state, team, x, y) {
  let best = null; let bestD = Infinity;
  for (const p of state.players) {
    if (p.team !== team || p.idx === 0) continue;
    const d = dist(p.x, p.y, x, y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best ?? state.players.find((p) => p.team === team);
}

export function passBall(state, from, to) {
  const b = state.ball;
  const d = dist(from.x, from.y, to.x, to.y);
  const t = Math.max(0.18, d / BALL.passSpeed);
  b.vx = (to.x - from.x) / t;
  b.vy = (to.y - from.y) / t;
  b.vz = 0;
  b.heldBy = null;
  b.flyingTo = to;
  b.flyingKind = 'pass';
  b.flyT = 0;
  b.flyDur = t;
  state.stats.passes++;
  state.teamStats[from.team].passes++;
  from.passes++;
}

export function shootBall(state, from) {
  const b = state.ball;
  const goalX = from.team === 0 ? PITCH.x1 : PITCH.x0;
  const targetY = (PITCH.y0 + PITCH.y1) / 2 + (state.rng() < 0.5 ? -1 : 1) * (28 + state.rng() * 42);
  const d = dist(from.x, from.y, goalX, targetY);
  const power = BALL.shotSpeed + state.flow[from.team] * (FLOW.shotBonus / FLOW.max);
  const t = d / power;
  b.vx = (goalX - from.x) / t;
  b.vy = (targetY - from.y) / t;
  b.vz = 130 + state.flow[from.team] * 0.9; // lifts the ball so a shot visibly
  // rises, but stays under the bar by the time it reaches the goal line
  b.heldBy = null;
  b.flyingTo = null;
  b.flyingKind = 'shot';
  b.shotTeam = from.team;
  state.stats.shots++;
  state.teamStats[from.team].shots++;
  from.shots++;
  say(state, playerName(from) + ' shoots! FLOW ' + state.flow[from.team] + ' behind the strike.');
  state.flow[from.team] = Math.max(0, state.flow[from.team] - 25);
  state.chain = 0;
}

export function stepBall(state, dt) {
  const b = state.ball;
  // Sample FLOW once a game minute (two clock seconds): the result card
  // draws the match's momentum from these two lines, so they are recorded
  // here, where FLOW actually changes hands.
  if (state.clock - state.flowClock >= 2) {
    state.flowClock = state.clock;
    state.flowHome.push(state.flow[0]);
    state.flowAway.push(state.flow[1]);
  }
  if (b.heldBy) {
    const c = b.heldBy;
    b.x = c.x + Math.cos(c.face) * 20;
    b.y = c.y + Math.sin(c.face) * 20;
    b.z = 0;
    return;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  const damp = Math.exp(-BALL.friction * dt);
  b.vx *= damp; b.vy *= damp;
  if (b.z > 0 || b.vz !== 0) {
    b.z += b.vz * dt;
    b.vz -= BALL.gravity * dt;
    if (b.z <= 0) { b.z = 0; b.vz = 0; }
  }
  const cy = (PITCH.y0 + PITCH.y1) / 2;
  const inMouth = Math.abs(b.y - cy) < GOAL.mouth / 2;

  // A ball crossing the goal line inside the mouth, under the bar, is a goal
  // for the team attacking that end: right line is MONSOON's target, left
  // line is TERRACE's. A pass that wanders in counts just like a shot.
  if ((b.flyingKind === 'shot' || b.flyingKind === 'pass') && b.z < GOAL.crossbar) {
    if (b.x >= PITCH.x1 && inMouth) { goalScored(state, 0); return; }
    if (b.x <= PITCH.x0 && inMouth) { goalScored(state, 1); return; }
  }
  // Goalkeeper save: the keeper smothers a slow ball near the line.
  const gk = state.players.find((p) => p.team === 1 - b.shotTeam && p.idx === 0);
  if (b.flyingKind === 'shot' && gk && dist(b.x, b.y, gk.x, gk.y) < 20 && b.z < GOAL.crossbar + 14) {
    state.stats.saves++;
    state.teamStats[gk.team].saves++;
    say(state, playerName(gk) + ' gets down to it — a save at full stretch.');
    b.vx = -b.vx * 0.25; b.vy = (state.rng() - 0.5) * 260; b.vz = 120;
    b.flyingKind = 'loose';
    state.message = 'SAVED! · ' + (gk.team === 0 ? 'RAIN' : 'STONE');
    state.messageT = 1.4;
  }
  // Pass arrives: the receiver takes it, FLOW grows, the chain continues.
  if (b.flyingKind === 'pass' && b.flyingTo) {
    b.flyT += dt;
    if (dist(b.x, b.y, b.flyingTo.x, b.flyingTo.y) < 20 || b.flyT >= b.flyDur) {
      const recv = b.flyingTo;
      b.heldBy = recv; b.flyingTo = null; b.flyingKind = null;
      b.lastTouch = recv.team;
      state.flow[recv.team] = Math.min(FLOW.max, state.flow[recv.team] + FLOW.perPass);
      state.chain++;
      state.stats.flowPeak = Math.max(state.stats.flowPeak, state.flow[recv.team]);
      state.teamStats[recv.team].flowPeak = Math.max(state.teamStats[recv.team].flowPeak, state.flow[recv.team]);
      if (state.chain >= 2) {
        say(state, TEAMS[recv.team].short + ' keep it moving — ' + state.chain + ' passes strung together, FLOW ' + state.flow[recv.team] + '.');
      }
      switchControl(state);
    }
  }
  // Interception: a defender steps into a travelling pass.
  if (b.flyingKind === 'pass') {
    for (const p of state.players) {
      if (p.team === b.lastTouch) continue;
      if (dist(p.x, p.y, b.x, b.y) < 16) {
        b.heldBy = p; b.flyingTo = null; b.flyingKind = null;
        b.lastTouch = p.team;
        state.flow[p.team] = 0; state.chain = 0;
        state.stats.tackles++;
        state.teamStats[p.team].tackles++;
        say(state, playerName(p) + ' steps in and picks the pass off — the chain is broken.');
        state.message = 'INTERCEPTED · ' + (p.team === 0 ? 'MONSOON' : 'TERRACE');
        state.messageT = 1.2;
        switchControl(state);
        break;
      }
    }
  }
  // Loose ball: anyone close picks it up.
  if (!b.heldBy && b.flyingKind !== 'pass' && b.flyingKind !== 'shot') {
    const speed = Math.hypot(b.vx, b.vy);
    if (speed < 240) {
      for (const p of state.players) {
        if (dist(p.x, p.y, b.x, b.y) < 20) {
          b.heldBy = p; b.flyingKind = null; b.lastTouch = p.team;
          b.vx = 0; b.vy = 0;
          switchControl(state);
          break;
        }
      }
    }
  }
  // Touchline: throw-in to the other team. Goal line outside the mouth:
  // goal kick to the defending team.
  if (b.y < PITCH.y0 || b.y > PITCH.y1) {
    restartThrowIn(state, b.x, b.y < PITCH.y0 ? PITCH.y0 : PITCH.y1, 1 - b.lastTouch);
  } else if (b.x < PITCH.x0 - 4 || b.x > PITCH.x1 + 4) {
    if (inMouth && b.z < GOAL.crossbar) return; // handled as a goal above
    const defending = b.x < PITCH.x0 ? 0 : 1;
    const gx = b.x < PITCH.x0 ? PITCH.x0 + 90 : PITCH.x1 - 90;
    state.ball.x = gx; state.ball.y = cy; state.ball.z = 0;
    state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
    const taker = nearestPlayer(state, defending, gx, cy);
    state.ball.heldBy = taker; state.ball.flyingTo = null; state.ball.flyingKind = null;
    state.ball.lastTouch = defending;
    state.message = 'GOAL KICK · ' + (defending === 0 ? 'MONSOON' : 'TERRACE');
    state.messageT = 1.4;
    switchControl(state);
  }
  // Keep the ball inside the bowl behind each goal.
  if (b.x < PITCH.x0 - GOAL.depth) { b.x = PITCH.x0 - GOAL.depth; b.vx = Math.abs(b.vx) * 0.3; }
  if (b.x > PITCH.x1 + GOAL.depth) { b.x = PITCH.x1 + GOAL.depth; b.vx = -Math.abs(b.vx) * 0.3; }
}

export function stepTackles(state, dt) {
  const b = state.ball;
  if (!b.heldBy) return;
  const carrier = b.heldBy;
  for (const p of state.players) {
    if (p.team === carrier.team) continue;
    const d = dist(p.x, p.y, carrier.x, carrier.y);
    if (d < 20) {
      p.tackleT += dt;
      if (p.tackleT > 0.75) {
        p.tackleT = 0;
        b.heldBy = p; b.lastTouch = p.team;
        state.flow[p.team] = 0; state.chain = 0;
        state.stats.tackles++;
        state.teamStats[p.team].tackles++;
        say(state, playerName(p) + ' wins it with a clean tackle — FLOW wiped out.');
        state.message = 'TACKLE · ' + (p.team === 0 ? 'MONSOON' : 'TERRACE') + ' WINS IT';
        state.messageT = 1.2;
        switchControl(state);
        return;
      }
    } else {
      p.tackleT = Math.max(0, p.tackleT - dt);
    }
  }
}

export function stepStamina(state, dt, sprinting) {
  for (const p of state.players) {
    const sprint = sprinting && p === state.controlled && state.ball.heldBy === p;
    if (sprint && p.stamina > 0) p.stamina = Math.max(0, p.stamina - STAMINA.sprintDrain * dt);
    else p.stamina = Math.min(STAMINA.max, p.stamina + STAMINA.regen * dt);
  }
}

export function concedingTeam(state) {
  return state.lastScorer === undefined ? 1 : 1 - state.lastScorer;
}
