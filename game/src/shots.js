// ROLE: the four screenshot states. Each is a real position of the real game —
// set the state, render one frame — never a composite or an edit.
import { PITCH } from './config.js';
import { resetKickoff } from './state.js';

function place(state, team, idx, x, y, face) {
  const p = state.players.find((q) => q.team === team && q.idx === idx);
  p.x = x; p.y = y; p.face = face ?? (team === 0 ? 0 : Math.PI);
  return p;
}

export const SHOTS = {
  // Cover: second half, 2–1, a pass travelling up the wing with its lane drawn.
  cover(state) {
    state.phase = 'play';
    state.clock = 134.4; // 67:12
    state.score = [2, 1];
    state.flow = [78, 41];
    state.chain = 6;
    state.crowd = 0.25;
    resetKickoff(state, 0);
    place(state, 0, 1, 430, 500, 0.5);
    place(state, 0, 2, 560, 250, 0.4);
    place(state, 0, 3, 760, 430, -0.3);
    place(state, 0, 4, 900, 220, -0.2);
    place(state, 1, 1, 520, 470, Math.PI);
    place(state, 1, 2, 700, 330, Math.PI);
    place(state, 1, 3, 850, 480, Math.PI);
    place(state, 1, 4, 980, 300, Math.PI);
    const passer = state.players.find((p) => p.team === 0 && p.idx === 2);
    const receiver = state.players.find((p) => p.team === 0 && p.idx === 4);
    passer.x = 560; passer.y = 250;
    state.ball.heldBy = null;
    state.ball.x = 700; state.ball.y = 235;
    state.ball.vx = 420; state.ball.vy = -12;
    state.ball.flyingTo = receiver;
    state.ball.flyingKind = 'pass';
    state.ball.flyT = 0.25; state.ball.flyDur = 0.7;
    state.ball.lastTouch = 0;
    state.controlled = passer;
    state.stats = { passes: 41, shots: 9, flowPeak: 84, tackles: 12, saves: 3 };
  },
  // Shot: a rising shot at the far goal, the keeper diving across.
  shot(state) {
    state.phase = 'play';
    state.clock = 157.3; // 78:40
    state.score = [2, 1];
    state.flow = [84, 52];
    state.chain = 0;
    state.crowd = 0.35;
    resetKickoff(state, 0);
    const shooter = place(state, 0, 3, 950, 400, 0);
    place(state, 0, 4, 1010, 260, 0);
    place(state, 0, 2, 700, 500, 0);
    place(state, 1, 0, 1206, 330, Math.PI);
    const gk = state.players.find((p) => p.team === 1 && p.idx === 0);
    gk.diveT = 0.5;
    place(state, 1, 1, 1080, 300, Math.PI);
    place(state, 1, 2, 1050, 470, Math.PI);
    state.ball.heldBy = null;
    state.ball.x = 1120; state.ball.y = 380;
    state.ball.z = 34; state.ball.vz = 260;
    state.ball.vx = 700; state.ball.vy = -40;
    state.ball.flyingKind = 'shot';
    state.ball.shotTeam = 0;
    state.ball.lastTouch = 0;
    state.controlled = shooter;
    state.stats = { passes: 48, shots: 10, flowPeak: 91, tackles: 14, saves: 3 };
  },
  // Goal: the ball is in the net, the banner is up, the crowd is on its feet.
  goal(state) {
    state.phase = 'goal';
    state.phaseT = 0.7;
    state.clock = 162.2; // 81:05
    state.score = [3, 1];
    state.flow = [66, 38];
    state.chain = 0;
    state.crowd = 1;
    state.banner = { text: 'GOAL!', sub: 'MONSOON FC scores', t: 0.7 };
    resetKickoff(state, 0);
    place(state, 0, 3, 1080, 380, 0);
    place(state, 0, 4, 1000, 300, 0.3);
    place(state, 0, 2, 900, 460, 0);
    place(state, 1, 0, 1210, 420, Math.PI);
    state.ball.x = PITCH.x1 + 10; state.ball.y = 380; state.ball.z = 0;
    state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
    state.ball.heldBy = null; state.ball.flyingTo = null; state.ball.flyingKind = null;
    state.controlled = state.players.find((p) => p.team === 0 && p.idx === 3);
    state.stats = { passes: 52, shots: 12, flowPeak: 91, tackles: 15, saves: 3 };
  },
  // End: full time, the result card over the pitch.
  end(state) {
    state.phase = 'full';
    state.clock = 180; // 90:00
    state.score = [3, 2];
    state.flow = [58, 44];
    state.chain = 0;
    state.crowd = 0.5;
    resetKickoff(state, 0);
    place(state, 0, 3, 700, 400, 0);
    place(state, 0, 4, 800, 300, 0);
    place(state, 1, 3, 600, 320, Math.PI);
    state.ball.x = 640; state.ball.y = 360; state.ball.z = 0;
    state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
    state.ball.heldBy = state.players.find((p) => p.team === 0 && p.idx === 3);
    state.stats = { passes: 64, shots: 14, flowPeak: 91, tackles: 19, saves: 5 };
  },
};

export function applyShot(state, name) {
  const fn = SHOTS[name];
  if (!fn) return false;
  fn(state);
  return true;
}
