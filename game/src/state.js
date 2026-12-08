// ROLE: match state — the one object every system reads and writes. A fresh
// state is a kickoff: home to start, ball on the spot, FLOW at zero.
import { MATCH, PITCH, STAMINA } from './config.js';
import { TEAMS, anchorOf } from './teams.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createState(seed) {
  const rng = mulberry32(seed);
  const state = {
    rng,
    time: 0,
    clock: 0,
    phase: 'title', // title | play | goal | half | full
    phaseT: 0,
    score: [0, 0],
    flow: [0, 0],
    chain: 0,
    stats: { passes: 0, shots: 0, flowPeak: 0, tackles: 0, saves: 0 },
    teamStats: [
      { passes: 0, shots: 0, flowPeak: 0, tackles: 0, saves: 0 },
      { passes: 0, shots: 0, flowPeak: 0, tackles: 0, saves: 0 },
    ],
    goals: [], // { team, name, minute } for every goal, for the result card
    flowHome: [], // FLOW sampled once a game minute, for the result card's
    flowAway: [], // momentum graph — the match's story as two lines
    flowClock: 0,
    commentary: 'Kick-off under the rain — shape the move, don’t chase the ball.',
    crowd: 0,
    banner: null,
    message: null,
    messageT: 0,
    ball: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, heldBy: null, flyingTo: null, flyingKind: null, lastTouch: 0 },
    players: [],
    controlled: 0,
    demo: false,
    playDone: false,
  };
  for (let t = 0; t < 2; t++) {
    for (let i = 0; i < TEAMS[t].players.length; i++) {
      state.players.push({
        team: t, idx: i, x: 0, y: 0, vx: 0, vy: 0,
        face: t === 0 ? 0 : Math.PI, stamina: STAMINA.max,
        speed: TEAMS[t].players[i].speed,
        passes: 0, shots: 0,
        tackleT: 0, diveT: 0,
      });
    }
  }
  resetKickoff(state, 0);
  return state;
}

export function pitchCentre() {
  return { x: (PITCH.x0 + PITCH.x1) / 2, y: (PITCH.y0 + PITCH.y1) / 2 };
}

export function resetKickoff(state, teamWithBall) {
  const c = pitchCentre();
  for (const p of state.players) {
    const a = anchorOf(p.team, p.idx, PITCH, c.x);
    p.x = a.x; p.y = a.y; p.vx = 0; p.vy = 0; p.tackleT = 0; p.diveT = 0;
    p.face = p.team === 0 ? 0 : Math.PI;
    if (p.stamina < 45) p.stamina = 45;
  }
  const carrier = state.players.find((p) => p.team === teamWithBall && p.idx === 5);
  carrier.x = c.x - (teamWithBall === 0 ? 24 : -24);
  carrier.y = c.y;
  const mate = state.players.find((p) => p.team === teamWithBall && p.idx === 6);
  mate.x = c.x + (teamWithBall === 0 ? 24 : -24);
  mate.y = c.y + 30;
  state.ball.x = c.x; state.ball.y = c.y; state.ball.z = 0;
  state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
  state.ball.heldBy = carrier; state.ball.flyingTo = null; state.ball.flyingKind = null;
  state.ball.lastTouch = teamWithBall;
  state.chain = 0;
  state.controlled = carrier;
}

export function switchControl(state) {
  const ball = state.ball;
  let best = null; let bestD = Infinity;
  for (const p of state.players) {
    if (p.team !== 0) continue;
    const d = (p.x - ball.x) ** 2 + (p.y - ball.y) ** 2;
    if (d < bestD) { bestD = d; best = p; }
  }
  if (best) state.controlled = best;
}

export function matchOver(state) {
  return state.clock >= MATCH.halfSeconds * MATCH.halves;
}
