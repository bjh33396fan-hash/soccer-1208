// ROLE: the four screenshot states. Each is a real position of the real game —
// set the state, render one frame — never a composite or an edit. The staged
// numbers (team stats, the carrier's own counts, the commentary line) are the
// same fields physics fills in live play, set to one consistent story.
import { PITCH } from './config.js';
import { resetKickoff } from './state.js';

function place(state, team, idx, x, y, face) {
  const p = state.players.find((q) => q.team === team && q.idx === idx);
  p.x = x; p.y = y; p.face = face ?? (team === 0 ? 0 : Math.PI);
  return p;
}

export const SHOTS = {
  // Cover: second half, 2–1, a pass travelling up the wing with its lane drawn.
  // The moment is named in the HUD (TIDE free on the wing), the player card
  // shows the passer LANTERN's own counts and the commentary tells the story.
  cover(state) {
    state.phase = 'play';
    state.clock = 134.4; // 67:12
    state.score = [2, 1];
    state.flow = [78, 41];
    state.chain = 6;
    state.moment = 'TIDE FREE ON THE WING';
    state.crowd = 0.25;
    resetKickoff(state, 0);
    state.chain = 6; // resetKickoff zeroes the chain; the cover is mid-chain.
    place(state, 0, 2, 430, 500, 0.5);
    place(state, 0, 3, 430, 180, 0.3);
    place(state, 0, 6, 620, 470, 0.2);
    place(state, 0, 9, 795, 415, -0.3);
    place(state, 1, 2, 470, 430, Math.PI);
    place(state, 1, 3, 605, 140, Math.PI);
    place(state, 1, 5, 735, 355, Math.PI);
    place(state, 1, 6, 760, 520, Math.PI);
    place(state, 1, 10, 850, 480, Math.PI);
    place(state, 1, 9, 980, 300, Math.PI);
    const passer = place(state, 0, 5, 560, 250, 0.4);
    const receiver = place(state, 0, 10, 900, 220, -0.2);
    passer.stamina = 82;
    passer.passes = 9;
    passer.shots = 1;
    state.ball.heldBy = null;
    state.ball.x = 700; state.ball.y = 235;
    state.ball.vx = 420; state.ball.vy = -12;
    state.ball.flyingTo = receiver;
    state.ball.flyingKind = 'pass';
    state.ball.flyT = 0.25; state.ball.flyDur = 0.7;
    state.ball.lastTouch = 0;
    state.controlled = passer;
    state.stats = { passes: 41, shots: 9, flowPeak: 84, tackles: 12, saves: 3 };
    state.teamStats = [
      { passes: 26, shots: 6, flowPeak: 84, tackles: 7, saves: 2 },
      { passes: 15, shots: 3, flowPeak: 52, tackles: 5, saves: 1 },
    ];
    state.commentary = 'LANTERN threads it to TIDE — 6 passes strung together, FLOW 78.';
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
    const shooter = place(state, 0, 9, 950, 400, 0);
    shooter.passes = 6;
    shooter.shots = 3;
    place(state, 0, 10, 1010, 260, 0);
    place(state, 0, 5, 700, 500, 0);
    place(state, 0, 6, 760, 300, 0);
    place(state, 1, 0, 1206, 330, Math.PI);
    const gk = state.players.find((p) => p.team === 1 && p.idx === 0);
    gk.diveT = 0.5;
    place(state, 1, 2, 1080, 300, Math.PI);
    place(state, 1, 3, 1050, 470, Math.PI);
    place(state, 1, 5, 920, 530, Math.PI);
    state.ball.heldBy = null;
    state.ball.x = 1120; state.ball.y = 380;
    state.ball.z = 34; state.ball.vz = 60; // near the top of its rise, as the
    // live physics flies it: kicked by GULL at 950 with FLOW behind it
    state.ball.vx = 700; state.ball.vy = -40;
    state.ball.flyingKind = 'shot';
    state.ball.shotTeam = 0;
    state.ball.lastTouch = 0;
    state.controlled = shooter;
    state.stats = { passes: 48, shots: 10, flowPeak: 91, tackles: 14, saves: 3 };
    state.teamStats = [
      { passes: 29, shots: 7, flowPeak: 91, tackles: 8, saves: 2 },
      { passes: 19, shots: 3, flowPeak: 58, tackles: 6, saves: 1 },
    ];
    state.commentary = 'GULL shoots! FLOW 84 behind the strike.';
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
    state.lastScorer = 0; // so the men near the ball throw their arms wide
    resetKickoff(state, 0);
    const scorer = place(state, 0, 9, 1080, 380, 0);
    scorer.passes = 7;
    scorer.shots = 4;
    place(state, 0, 10, 1060, 250, 0.3);
    place(state, 0, 5, 900, 460, 0);
    place(state, 0, 6, 840, 240, 0.2);
    place(state, 1, 0, 1210, 420, Math.PI);
    state.ball.x = PITCH.x1 + 10; state.ball.y = 380; state.ball.z = 0;
    state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
    state.ball.heldBy = null; state.ball.flyingTo = null; state.ball.flyingKind = null;
    state.controlled = scorer;
    state.stats = { passes: 52, shots: 12, flowPeak: 91, tackles: 15, saves: 3 };
    state.teamStats = [
      { passes: 32, shots: 8, flowPeak: 91, tackles: 9, saves: 2 },
      { passes: 20, shots: 4, flowPeak: 58, tackles: 6, saves: 1 },
    ];
    state.commentary = 'MONSOON FC score — the move was built, not chased. 3–1.';
  },
  // End: full time, the result card over the pitch — per-team match data,
  // the league table with tonight's result applied, and both benches.
  end(state) {
    state.phase = 'full';
    state.clock = 180; // 90:00
    state.score = [3, 2];
    state.flow = [58, 44];
    state.chain = 0;
    state.crowd = 0.5;
    resetKickoff(state, 0);
    place(state, 0, 9, 700, 400, 0);
    place(state, 0, 10, 800, 300, 0);
    place(state, 1, 10, 600, 320, Math.PI);
    place(state, 1, 9, 520, 430, Math.PI);
    state.ball.x = 640; state.ball.y = 360; state.ball.z = 0;
    state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
    state.ball.heldBy = state.players.find((p) => p.team === 0 && p.idx === 9);
    state.stats = { passes: 64, shots: 14, flowPeak: 91, tackles: 19, saves: 5 };
    state.teamStats = [
      { passes: 38, shots: 8, flowPeak: 91, tackles: 10, saves: 2 },
      { passes: 26, shots: 6, flowPeak: 63, tackles: 9, saves: 3 },
    ];
    // The momentum lines the result card graphs: MONSOON built higher
    // (peak 91, matching the stats above), TERRACE's best spell peaked 63.
    state.flowHome = [0, 12, 24, 18, 36, 48, 42, 60, 54, 66, 78, 72, 84, 91, 76, 66, 58];
    state.flowAway = [0, 8, 16, 28, 22, 34, 46, 40, 52, 46, 58, 63, 54, 48, 52, 44, 44];
    state.flowClock = 180;
    // The five goals of the 3–2, by the men the squads name: GULL and
    // TIDE and LANTERN for MONSOON, FOX and EMBER for TERRACE.
    state.goals = [
      { team: 0, name: 'GULL', minute: 23 },
      { team: 1, name: 'FOX', minute: 41 },
      { team: 0, name: 'TIDE', minute: 58 },
      { team: 1, name: 'EMBER', minute: 77 },
      { team: 0, name: 'LANTERN', minute: 84 },
    ];
    state.commentary = 'Full time under the rain — the table has moved.';
  },
};

export function applyShot(state, name) {
  const fn = SHOTS[name];
  if (!fn) return false;
  fn(state);
  return true;
}
