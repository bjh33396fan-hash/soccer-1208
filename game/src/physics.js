// ROLE: ball physics and the rules of the pitch — passes that travel (and
// crosses that lift), shots that rise, goals, saves, tackles, and the set
// pieces: corners when a defender puts it behind, free kicks with a wall
// when a tackle in the final third is called a foul. No drawing here.
import { BALL, FLOW, GOAL, PITCH, STAMINA, PUDDLES } from './config.js';
import { switchControl } from './state.js';
import { TEAMS } from './teams.js';
import { line } from './commentary.js';

export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

function playerName(p) {
  return p.row.name;
}

function say(state, text) {
  state.commentary = text;
}

// Stoppage time: the referee's notebook. Goals, cards, penalties and
// substitution rounds add seconds to the half they happen in; both
// whistles wait for them.
export function addStoppage(state, secs) {
  state.stoppage[state.halfDone ? 1 : 0] += secs;
}

function goalScored(state, team) {
  state.score[team]++;
  state.lastScorer = team;
  // The scorer and the minute, kept for the result card's scorers line —
  // two clock seconds are one game minute, the clock runs to 180. Only a
  // shot credits its shooter; a pass that wanders in belongs to no one.
  if (state.ball.flyingKind === 'shot' && state.lastShooter) {
    const goal = {
      team,
      name: playerName(state.lastShooter),
      minute: Math.min(90, Math.floor(state.clock / 2) + 1),
      xg: state.lastShotXg ?? 0,
    };
    // The assist: the man whose pass put the scorer in, if the move
    // stayed in one team's hands from his pass to the shot.
    if (state.lastShooterAssist && state.lastShooterAssist !== state.lastShooter) {
      goal.assist = playerName(state.lastShooterAssist);
      state.lastShooterAssist.assists++;
    }
    state.goals.push(goal);
    state.lastShooter.goals++;
  }
  state.phase = 'goal';
  state.phaseT = 0;
  state.crowd = 1;
  state.atmosphere = 100;
  addStoppage(state, 4); // the celebration and the restart
  state.banner = { text: 'GOAL!', sub: (team === 0 ? 'MONSOON FC' : 'TERRACE ATHLETIC') + ' scores', t: 0 };
  state.flow[team] = Math.min(FLOW.max, state.flow[team] + 10);
  say(state, line(state, 'goal', { team: TEAMS[team].name, score: state.score[0] + '–' + state.score[1] }));
  state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
  state.ball.heldBy = null; state.ball.flyingTo = null; state.ball.flyingKind = null;
}

// Corner: the defending side put it behind, so the attackers restart
// from the nearest corner arc — their nearest man goes to take it, and
// his next pass into the box lifts like a cross (see passBall).
function restartCorner(state, attacking, lineX) {
  const b = state.ball;
  const cy = (PITCH.y0 + PITCH.y1) / 2;
  const cornerY = b.y < cy ? PITCH.y0 + 16 : PITCH.y1 - 16;
  const taker = nearestPlayer(state, attacking, lineX, cornerY);
  taker.x = lineX + (attacking === 0 ? -8 : 8);
  taker.y = cornerY;
  taker.face = Math.atan2(cy - cornerY, (attacking === 0 ? PITCH.x1 - 220 : PITCH.x0 + 220) - taker.x);
  b.x = taker.x; b.y = taker.y; b.z = 0;
  b.vx = 0; b.vy = 0; b.vz = 0;
  b.heldBy = taker; b.flyingTo = null; b.flyingKind = null;
  b.lastTouch = attacking;
  state.flow[attacking] = Math.min(FLOW.max, state.flow[attacking] + 5);
  state.message = 'CORNER · ' + (attacking === 0 ? 'MONSOON' : 'TERRACE');
  state.messageT = 1.6;
  say(state, line(state, 'corner', { team: attacking === 0 ? 'MONSOON FC' : 'TERRACE ATHLETIC' }));
  // The routine: three men crowd the box, and the ball is swung in at
  // once — at the CLINICAL forward if he is among them. Like a throw,
  // a corner cannot be offside, and passBall is told so for this pass.
  const dir = attacking === 0 ? 1 : -1;
  const goalX = attacking === 0 ? PITCH.x1 : PITCH.x0;
  const runners = state.players
    .filter((p) => p.team === attacking && p !== taker && p.idx !== 0 && !p.sentOff)
    .sort((a, c) => dist(a.x, a.y, goalX, cy) - dist(c.x, c.y, goalX, cy))
    .slice(0, 3);
  const spots = [[118, -38], [96, 30], [150, 6]];
  runners.forEach((p, i) => {
    p.x = goalX - dir * spots[i][0];
    p.y = cy + spots[i][1];
  });
  const target = runners.find((p) => p.row.trait === 'CLINICAL') ?? runners[0];
  if (target) {
    state.lastRestart = 'corner';
    passBall(state, taker, target);
  }
  switchControl(state);
}

// The referee's book: a foul can earn the tackler a yellow card, and a
// second yellow is a red — he walks, and his side finishes with ten.
// A sent-off man takes no part in anything: no passes to him, no press,
// no tackles, and he is not drawn on the pitch or the radar.
// Returns 'red', 'yellow' or null so the caller can order the banners.
function bookPlayer(state, p) {
  p.cards++;
  // The referee comes to the man to show it: where, and in what colour.
  state.refShow = { colour: p.cards >= 2 ? '#ef4444' : '#facc15', t: 2.0, x: p.x, y: p.y };
  if (p.cards >= 2) {
    p.sentOff = true;
    p.x = (PITCH.x0 + PITCH.x1) / 2; p.y = PITCH.y1 + 34; // the long walk off
    p.vx = 0; p.vy = 0;
    state.message = 'RED CARD · ' + playerName(p);
    state.messageT = 2.2;
    say(state, playerName(p) + ' is off — a second yellow. ' + TEAMS[p.team].name + ' finish with ten men.');
    if (state.controlled === p) switchControl(state);
    addStoppage(state, 4);
    return 'red';
  }
  state.message = 'YELLOW CARD · ' + playerName(p);
  state.messageT = 1.8;
  say(state, playerName(p) + ' goes in the book — one more and he walks.');
  addStoppage(state, 2);
  return 'yellow';
}

// Penalty: a foul inside the box. The carrier is placed behind the spot,
// everyone but the keeper is cleared out of the area, and the keeper
// takes his line. From there the normal game takes it — a shot from
// twelve yards, or a very cheeky pass.
function awardPenalty(state, carrier) {
  const b = state.ball;
  const dir = carrier.team === 0 ? 1 : -1;
  const goalX = carrier.team === 0 ? PITCH.x1 : PITCH.x0;
  const cy = (PITCH.y0 + PITCH.y1) / 2;
  const spotX = goalX - dir * 110;
  carrier.x = spotX - dir * 26;
  carrier.y = cy;
  carrier.face = dir > 0 ? 0 : Math.PI;
  b.heldBy = carrier; b.flyingTo = null; b.flyingKind = null;
  b.lastTouch = carrier.team;
  for (const p of state.players) {
    if (p === carrier || p.sentOff) continue;
    if (p.idx === 0 && p.team !== carrier.team) { p.x = goalX - dir * 14; p.y = cy; continue; }
    if (Math.abs(p.x - goalX) < 185 && Math.abs(p.y - cy) < 150) {
      p.x = goalX - dir * 200;
      p.y = Math.max(PITCH.y0 + 16, Math.min(PITCH.y1 - 16, p.y));
    }
  }
  state.message = 'PENALTY · ' + (carrier.team === 0 ? 'MONSOON' : 'TERRACE');
  state.messageT = 2.2;
  addStoppage(state, 3); // the protests, the spot, the silence
  say(state, line(state, 'penalty', { team: carrier.team === 0 ? 'MONSOON FC' : 'TERRACE ATHLETIC' }));
  switchControl(state);
}

// Free kick: a tackle in the final third is called a foul. The fouled
// side keeps the ball where it fell, and the three nearest defenders
// form a wall between the ball and their goal.
function awardFreeKick(state, carrier) {
  const b = state.ball;
  b.heldBy = carrier; b.flyingTo = null; b.flyingKind = null;
  b.lastTouch = carrier.team;
  const dir = carrier.team === 0 ? 1 : -1;
  const wallX = carrier.x + dir * 95;
  const wall = state.players
    .filter((p) => p.team !== carrier.team && p.idx !== 0 && !p.sentOff)
    .sort((a, c) => dist(a.x, a.y, wallX, carrier.y) - dist(c.x, c.y, wallX, carrier.y))
    .slice(0, 3);
  wall.forEach((p, i) => {
    // Shoulder to shoulder with a slight arc: the middle man a half-step
    // closer to the ball, the ends a half-step back.
    p.x = wallX - dir * (i === 1 ? 0 : 7);
    p.y = Math.max(PITCH.y0 + 24, Math.min(PITCH.y1 - 24, carrier.y + (i - 1) * 41));
    p.face = Math.atan2(carrier.y - p.y, carrier.x - p.x);
    p.vx = 0; p.vy = 0;
  });
  state.message = 'FREE KICK · ' + (carrier.team === 0 ? 'MONSOON' : 'TERRACE');
  state.messageT = 1.6;
  say(state, line(state, 'freekick', { team: carrier.team === 0 ? 'MONSOON FC' : 'TERRACE ATHLETIC' }));
  switchControl(state);
}

// Substitutions: the benches are real. Twice a match — at half time and
// again around the hour — each side brings its most tired outfield man
// off for the unused bench player in his role. The slot keeps its anchor
// and its counted match; the man in it changes: fresh legs, new name,
// full stamina. Bench rows carry no speed, so a substitute runs at his
// role's standard pace.
const SUB_SPEED = { DF: 158, MF: 170, FW: 178 };
export function makeSubstitutions(state, round) {
  if (state.subsDone.includes(round)) return;
  state.subsDone.push(round);
  const notes = [];
  for (let t = 0; t < 2; t++) {
    const off = state.players
      .filter((p) => p.team === t && p.idx !== 0 && !p.cameOn)
      .sort((a, b) => a.stamina - b.stamina)[0];
    if (!off) continue;
    const bench = TEAMS[t].bench;
    let bi = bench.findIndex((b, i) => !state.benchUsed[t].includes(i) && b.role === off.row.role);
    if (bi < 0) bi = bench.findIndex((b, i) => !state.benchUsed[t].includes(i));
    if (bi < 0) continue;
    const on = bench[bi];
    state.benchUsed[t].push(bi);
    // The fourth official's board shows the round's first change.
    if (!state.subBoard) state.subBoard = { off: off.row.num, on: on.num, t: 3.2 };
    notes.push(on.name + ' for ' + off.row.name + ' (' + TEAMS[t].short + ')');
    off.row = on;
    off.speed = SUB_SPEED[on.role] ?? 168;
    off.stamina = STAMINA.max;
    off.cameOn = true;
  }
  if (notes.length) {
    addStoppage(state, 2); // the board, the handshake, the jog on
    state.commentary = 'Substitutions — ' + notes.join(' · ') + '.';
    state.message = 'SUB · ' + notes[0].split(' (')[0].toUpperCase();
    state.messageT = 1.6;
  }
}

// A second knock in a night ends it: the man cannot continue and the
// bench sends on his replacement at once — the unplanned substitution.
export function forcedSubstitution(state, off) {
  const t = off.team;
  const bench = TEAMS[t].bench;
  let bi = bench.findIndex((b, i) => !state.benchUsed[t].includes(i) && b.role === off.row.role);
  if (bi < 0) bi = bench.findIndex((b, i) => !state.benchUsed[t].includes(i));
  if (bi < 0) return false;
  const on = bench[bi];
  state.benchUsed[t].push(bi);
  state.subBoard = { off: off.row.num, on: on.num, t: 3.2 };
  addStoppage(state, 2);
  state.commentary = playerName(off) + ' cannot continue — ' + on.name + ' comes on, unplanned.';
  state.message = 'OFF INJURED · ' + playerName(off);
  state.messageT = 1.8;
  off.row = on;
  off.speed = SUB_SPEED[on.role] ?? 168;
  off.stamina = STAMINA.max;
  off.cameOn = true;
  off.knockUntil = 0;
  off.knocks = 0;
  return true;
}

function restartThrowIn(state, x, y, team) {
  // Done properly: the ball goes on the line where it left, the nearest
  // man walks to it, the opponents step back, and he throws — a lofted
  // two-handed ball to a free teammate. And there is no offside from a
  // throw-in: the law says so, and passBall is told so for this one pass.
  const top = y <= (PITCH.y0 + PITCH.y1) / 2;
  state.ball.x = Math.max(PITCH.x0 + 30, Math.min(PITCH.x1 - 30, x));
  state.ball.y = top ? PITCH.y0 : PITCH.y1;
  state.ball.z = 0; state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
  const taker = nearestPlayer(state, team, state.ball.x, state.ball.y);
  taker.x = state.ball.x;
  taker.y = state.ball.y + (top ? 16 : -16);
  for (const o of state.players) {
    if (o.team === team || o.sentOff) continue;
    const d = dist(o.x, o.y, taker.x, taker.y);
    if (d < 46 && d > 0) {
      o.x += ((o.x - taker.x) / d) * (46 - d);
      o.y += ((o.y - taker.y) / d) * (46 - d);
    }
  }
  state.ball.heldBy = taker; state.ball.flyingTo = null; state.ball.flyingKind = null;
  state.ball.lastTouch = team;
  state.message = 'THROW-IN · ' + (team === 0 ? 'MONSOON' : 'TERRACE');
  state.messageT = 1.6;
  // The throw: the freest teammate within range, judged by the space
  // around him. Nobody on — the taker keeps it and plays on.
  let target = null; let bestScore = -Infinity;
  for (const m of state.players) {
    if (m.team !== team || m === taker || m.idx === 0 || m.sentOff) continue;
    const d = dist(taker.x, taker.y, m.x, m.y);
    if (d < 40 || d > 340) continue;
    let openness = 0;
    for (const o of state.players) {
      if (o.team === team || o.sentOff) continue;
      openness += dist(m.x, m.y, o.x, o.y);
    }
    const score = openness - d * 0.3;
    if (score > bestScore) { bestScore = score; target = m; }
  }
  if (target) {
    state.lastRestart = 'throw';
    passBall(state, taker, target);
    state.ball.vz = 95; // two hands, over the head
    state.ball.flyDur *= 1.15;
  }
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

// Offside, judged as the ball is played: the receiver is in the other
// half, ahead of the ball, and beyond the second-last opponent (the
// keeper counts). The move dies and the defenders restart with it.
function isOffside(state, from, to) {
  const dir = from.team === 0 ? 1 : -1;
  const cx = (PITCH.x0 + PITCH.x1) / 2;
  if ((to.x - cx) * dir <= 0) return false; // his own half
  if ((to.x - state.ball.x) * dir <= 0) return false; // behind the ball
  const opps = state.players
    .filter((p) => p.team !== from.team && !p.sentOff)
    .map((p) => p.x * dir)
    .sort((a, b) => b - a);
  return to.x * dir > (opps[1] ?? -Infinity);
}

function awardOffside(state, from, to) {
  const b = state.ball;
  const taker = nearestPlayer(state, 1 - from.team, to.x, to.y);
  b.x = taker.x; b.y = taker.y; b.z = 0;
  b.vx = 0; b.vy = 0; b.vz = 0;
  b.heldBy = taker; b.flyingTo = null; b.flyingKind = null;
  b.lastTouch = 1 - from.team;
  state.chain = 0;
  // The linesman on that half raises his flag: that is who saw it.
  state.flagUp = { side: to.x < (PITCH.x0 + PITCH.x1) / 2 ? 0 : 1, t: 2.0 };
  state.message = 'OFFSIDE · ' + playerName(to);
  state.messageT = 1.8;
  say(state, line(state, 'offside', { who: playerName(to) }));
  switchControl(state);
}

export function passBall(state, from, to) {
  from.kickAt = state.time; // the boot swings in the drawing for a beat
  // No offside from a throw-in or a corner: the restart flags its pass.
  const fromRestart = state.lastRestart === 'throw' || state.lastRestart === 'corner';
  state.lastRestart = null;
  if (!fromRestart && isOffside(state, from, to)) { awardOffside(state, from, to); return; }
  const b = state.ball;
  b.passFrom = from; // remembered at reception: the assist, if it comes
  const d = dist(from.x, from.y, to.x, to.y);
  // The weather is in the pass: a wet ball runs slower through the air
  // and off the boot — rain 0.93, drizzle 0.97, a clear night full pace.
  const pace = state.weather === 0 ? 0.93 : (state.weather === 1 || state.weather === 4) ? 0.97 : 1;
  const t = Math.max(0.18, d / (BALL.passSpeed * pace));
  b.vx = (to.x - from.x) / t;
  b.vy = (to.y - from.y) / t;
  // A long ball aimed into the other box is a cross: it leaves the boot
  // with lift and drops onto the men waiting there. Anything longer is a
  // punt or a clearance and lifts higher still. Ground passes stay flat.
  const cy = (PITCH.y0 + PITCH.y1) / 2;
  const goalX = from.team === 0 ? PITCH.x1 : PITCH.x0;
  b.vz = d > 420 ? 135
    : (d > 200 && Math.abs(to.x - goalX) < 170 && Math.abs(to.y - cy) < 150) ? 110 : 0;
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
  from.kickAt = state.time; // a bigger swing than a pass, same drawing
  const b = state.ball;
  const goalX = from.team === 0 ? PITCH.x1 : PITCH.x0;
  // Everyone aims at a corner; a CLINICAL finisher picks his spot deeper
  // and truer — further from the keeper's starting reach.
  const corner = from.row.trait === 'CLINICAL' ? 38 + state.rng() * 34 : 28 + state.rng() * 42;
  const targetY = (PITCH.y0 + PITCH.y1) / 2 + (state.rng() < 0.5 ? -1 : 1) * corner;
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
  // Expected goals: a shot's worth falls off with its distance from the
  // goal mouth — close strikes count near a goal, hopeful ones near none.
  const xg = Math.max(0.02, Math.min(0.86, 1.15 * Math.exp(-d / 300)));
  state.teamStats[from.team].xg += xg;
  from.xg += xg;
  state.lastShotXg = xg; // remembered: if it goes in, the card can honour it
  state.lastShooter = from;
  state.lastShooterAssist = (state.lastAssist && state.lastAssist.team === from.team)
    ? state.lastAssist : null;
  state.atmosphere = Math.min(100, state.atmosphere + 16);
  say(state, line(state, 'shot', { who: playerName(from), flow: state.flow[from.team] }));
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
    // The terrace cools a little every game minute nothing happens.
    state.atmosphere = Math.max(20, state.atmosphere - 3);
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
  // A wet pitch lets a loose ball skid: friction drops with the weather.
  const grip = state.weather === 0 ? 0.75 : (state.weather === 1 || state.weather === 4) ? 0.9 : 1;
  const damp = Math.exp(-BALL.friction * grip * dt);
  b.vx *= damp; b.vy *= damp;
  // Standing water drags a rolling ball hard — route around the puddles
  // or lift it over them.
  if (b.z === 0) {
    for (const pd of PUDDLES) {
      if (dist(b.x, b.y, pd.x, pd.y) < pd.r) {
        const drag = Math.exp(-2.4 * dt);
        b.vx *= drag; b.vy *= drag;
      }
    }
  }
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
  // The woodwork: a shot that meets the frame comes back into play with
  // a clang. Just outside the post or just over the bar is not wide — it
  // is a rebound, and the move is still alive.
  if (b.flyingKind === 'shot' && (b.x >= PITCH.x1 || b.x <= PITCH.x0)) {
    const offMouth = Math.abs(b.y - cy);
    const post = offMouth > GOAL.mouth / 2 && offMouth < GOAL.mouth / 2 + 8 && b.z < GOAL.crossbar;
    const bar = inMouth && b.z >= GOAL.crossbar && b.z < GOAL.crossbar + 8;
    if (post || bar) {
      if (post) { b.vx = -b.vx * 0.42; b.vy += (state.rng() - 0.5) * 180; }
      else { b.vz = 95; b.vx *= 0.4; }
      b.flyingKind = 'loose';
      b.lastTouch = b.shotTeam;
      state.atmosphere = Math.min(100, state.atmosphere + 14);
      state.message = post ? 'OFF THE POST!' : 'OFF THE BAR!';
      state.messageT = 1.6;
      say(state, line(state, 'woodwork', {}));
      return;
    }
  }
  // Goalkeeper save: the keeper smothers a slow ball near the line.
  const gk = state.players.find((p) => p.team === 1 - b.shotTeam && p.idx === 0);
  if (b.flyingKind === 'shot' && gk && dist(b.x, b.y, gk.x, gk.y) < (gk.row.trait === 'WALL' ? 27 : 20) && b.z < GOAL.crossbar + 14) {
    state.stats.saves++;
    state.teamStats[gk.team].saves++;
    gk.saves++;
    state.atmosphere = Math.min(100, state.atmosphere + 12);
    b.lastTouch = gk.team; // the keeper touched it last: behind is a corner
    say(state, line(state, 'save', { who: playerName(gk) }));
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
      state.lastAssist = b.passFrom ?? null;
      // A PLAYMAKER's pass feeds the move more FLOW than anyone else's,
      // and the captain's pass carries the side with it, a little more.
      state.flow[recv.team] = Math.min(FLOW.max, state.flow[recv.team] + FLOW.perPass
        + (b.passFrom?.row.trait === 'PLAYMAKER' ? 4 : 0)
        + (b.passFrom?.row.captain ? 2 : 0));
      state.chain++;
      state.stats.flowPeak = Math.max(state.stats.flowPeak, state.flow[recv.team]);
      state.teamStats[recv.team].flowPeak = Math.max(state.teamStats[recv.team].flowPeak, state.flow[recv.team]);
      if (state.chain >= 2) {
        say(state, line(state, 'chain', { short: TEAMS[recv.team].short, n: state.chain, flow: state.flow[recv.team] }));
      }
      if (state.chain === 4 || state.chain === 7) {
        state.atmosphere = Math.min(100, state.atmosphere + 6);
      }
      switchControl(state);
    }
  }
  // Interception: a defender steps into a travelling pass.
  if (b.flyingKind === 'pass') {
    for (const p of state.players) {
      if (p.team === b.lastTouch || p.sentOff) continue;
      if (dist(p.x, p.y, b.x, b.y) < 16) {
        b.heldBy = p; b.flyingTo = null; b.flyingKind = null;
        b.lastTouch = p.team;
        state.flow[p.team] = 0; state.chain = 0;
        state.lastAssist = null; // cut out: no assist survives an interception
        state.stats.tackles++;
        state.teamStats[p.team].tackles++;
        p.tackles++;
        say(state, line(state, 'interception', { who: playerName(p) }));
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
        if (p.sentOff) continue;
        if (dist(p.x, p.y, b.x, b.y) < 20) {
          b.heldBy = p; b.flyingKind = null; b.lastTouch = p.team;
          b.vx = 0; b.vy = 0;
          switchControl(state);
          // A keeper who claims it does not dwell: with no opponent on
          // top of him he launches it to his furthest midfielder.
          if (p.idx === 0) {
            const dir = p.team === 0 ? 1 : -1;
            const target = state.players
              .filter((q) => q.team === p.team && q.row.role === 'MF' && !q.sentOff)
              .sort((a, c) => (c.x - a.x) * dir)[0];
            const pressed = state.players.some((o) => o.team !== p.team && !o.sentOff && dist(o.x, o.y, p.x, p.y) < 70);
            if (target && !pressed && !isOffside(state, p, target)) passBall(state, p, target);
          }
          break;
        }
      }
    }
  }
  // Touchline: throw-in to the other team. Goal line outside the mouth:
  // a corner when the defending side touched it last, a goal kick when
  // the attackers did.
  if (b.y < PITCH.y0 || b.y > PITCH.y1) {
    restartThrowIn(state, b.x, b.y < PITCH.y0 ? PITCH.y0 : PITCH.y1, 1 - b.lastTouch);
  } else if (b.x < PITCH.x0 - 4 || b.x > PITCH.x1 + 4) {
    if (inMouth && b.z < GOAL.crossbar) return; // handled as a goal above
    const defending = b.x < PITCH.x0 ? 0 : 1;
    if (b.lastTouch === defending) {
      restartCorner(state, 1 - defending, b.x < PITCH.x0 ? PITCH.x0 : PITCH.x1);
      return;
    }
    // Goal kick: the keeper takes it himself and punts it long to his
    // furthest midfielder who is onside — the restart is a launch, not
    // a short pass out under pressure.
    const gx = b.x < PITCH.x0 ? PITCH.x0 + 90 : PITCH.x1 - 90;
    const gk = state.players.find((p) => p.team === defending && p.idx === 0);
    gk.x = gx; gk.y = cy;
    state.ball.x = gx; state.ball.y = cy; state.ball.z = 0;
    state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
    state.ball.heldBy = gk; state.ball.flyingTo = null; state.ball.flyingKind = null;
    state.ball.lastTouch = defending;
    state.message = 'GOAL KICK · ' + (defending === 0 ? 'MONSOON' : 'TERRACE');
    state.messageT = 1.4;
    const dir = defending === 0 ? 1 : -1;
    const target = state.players
      .filter((q) => q.team === defending && q.row.role === 'MF' && !q.sentOff)
      .sort((a, c) => (c.x - a.x) * dir)[0];
    if (target && !isOffside(state, gk, target)) passBall(state, gk, target);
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
    if (p.team === carrier.team || p.sentOff) continue;
    const d = dist(p.x, p.y, carrier.x, carrier.y);
    if (d < 20) {
      p.tackleT += dt;
      if (p.tackleT > (p.row.trait === 'TACKLER' ? 0.55 : 0.75)) {
        p.tackleT = 0;
        // In the final third some of these are called fouls: the carrier
        // keeps the ball and his side gets a free kick at a set wall.
        const finalThird = carrier.team === 0 ? carrier.x > PITCH.x1 - 300 : carrier.x < PITCH.x0 + 300;
        if (finalThird && state.rng() < 0.4) {
          const cy = (PITCH.y0 + PITCH.y1) / 2;
          const goalX = carrier.team === 0 ? PITCH.x1 : PITCH.x0;
          const inBox = Math.abs(carrier.x - goalX) < 165 && Math.abs(carrier.y - cy) < 135;
          const card = (p.idx !== 0 && state.rng() < 0.45) ? bookPlayer(state, p) : null;
          if (inBox) awardPenalty(state, carrier); else awardFreeKick(state, carrier);
          if (card === 'red') { state.message = 'RED CARD · ' + playerName(p); state.messageT = 2.2; }
          return;
        }
        b.heldBy = p; b.lastTouch = p.team;
        state.flow[p.team] = 0; state.chain = 0;
        state.lastAssist = null;
        state.stats.tackles++;
        state.teamStats[p.team].tackles++;
        p.tackles++;
        say(state, line(state, 'tackle', { who: playerName(p) }));
        state.message = 'TACKLE · ' + (p.team === 0 ? 'MONSOON' : 'TERRACE') + ' WINS IT';
        state.messageT = 1.2;
        // A heavy tackle can leave a knock: the carrier hobbles at
        // reduced pace for the next twenty minutes of the match. The
        // knock's banner replaces the tackle's — it is the bigger news.
        if (carrier && carrier.idx !== 0 && state.rng() < 0.14) {
          carrier.knocks = (carrier.knocks ?? 0) + 1;
          // Twice in one night is once too many: he cannot continue.
          if (!(carrier.knocks >= 2 && forcedSubstitution(state, carrier))) {
            carrier.knockUntil = state.clock + 40;
            state.message = 'KNOCK · ' + playerName(carrier);
            state.messageT = 1.6;
            say(state, line(state, 'knock', { who: playerName(carrier) }));
          }
        }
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
    else p.stamina = Math.min(STAMINA.max, p.stamina + STAMINA.regen * dt * (p.row.trait === 'ENGINE' ? 1.6 : 1));
  }
}

export function concedingTeam(state) {
  return state.lastScorer === undefined ? 1 : 1 - state.lastScorer;
}

// The shootout: a drawn league match is settled for a bonus point.
// Takers alternate in squad order (forwards first, the keeper last),
// each kick a 72% conversion, best of five and then sudden death. The
// winner's season row gains one bonus point on top of the draw.
export function stepShootout(state) {
  const pens = state.pens;
  const turn = pens.taken[0] + pens.taken[1];
  const team = turn % 2; // MONSOON shoot first, then alternate
  // The captain leads the shootout: his is the first name on his side's
  // list, then the squad in order, the keeper last of all.
  const base = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
  const captain = state.players.find((p) => p.team === team && p.row.captain && !p.sentOff);
  const order = captain ? [captain.idx, ...base.filter((i) => i !== captain.idx)] : base;
  const taker = state.players.find((p) => p.team === team && p.idx === order[pens.taken[team] % 11] && !p.sentOff)
    ?? state.players.find((p) => p.team === team && !p.sentOff);
  const scored = state.rng() < 0.72;
  pens.taken[team]++;
  if (scored) pens.score[team]++;
  pens.kicks.push({ team, name: playerName(taker), scored });
  state.message = (scored ? 'SCORED · ' : 'MISSED · ') + playerName(taker)
    + ' — PENS ' + pens.score[0] + '–' + pens.score[1];
  state.messageT = 1.1;
  state.atmosphere = 100;
  const [a, b] = pens.score;
  const [ta, tb] = pens.taken;
  const remA = Math.max(0, 5 - ta);
  const remB = Math.max(0, 5 - tb);
  let winner = null;
  if (ta >= 3 && tb >= 3) {
    if (a > b + remB) winner = 0;
    else if (b > a + remA) winner = 1;
  }
  if (winner === null && ta >= 11 && tb >= 11) winner = a >= b ? 0 : 1;
  if (winner !== null) {
    pens.winner = winner;
    state.message = 'PENS ' + a + '–' + b + ' · ' + (winner === 0 ? 'MONSOON' : 'TERRACE') + ' TAKE THE BONUS POINT';
    state.messageT = 2.4;
    say(state, 'The shootout goes ' + a + '–' + b + ' — ' + TEAMS[winner].name + ' take the bonus point.');
  }
}
