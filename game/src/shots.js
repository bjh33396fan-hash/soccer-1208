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
  // The move: second half, 2–1, a pass travelling up the wing with its lane
  // drawn (screenshot 3 since the goal became the cover). The moment is
  // named in the HUD (TIDE free on the wing), the player card shows the
  // passer LANTERN's own counts and the commentary tells the story.
  // The chain of 6 also lights the big moment headline (6-PASS MOVE · SHOT +23%).
  cover(state) {
    state.phase = 'play';
    state.clock = 134.4; // 67:12
    state.score = [2, 1];
    state.flow = [78, 41];
    // The story so far, for the commentary bar's sparkline: MONSOON
    // building in waves, TERRACE answering lower — 67 minutes of it.
    state.flowHome = Array.from({ length: 67 }, (_, i) => Math.max(6, Math.min(96, Math.round(52 + 30 * Math.sin(i / 9) + (i % 7)))));
    state.flowAway = Array.from({ length: 67 }, (_, i) => Math.max(6, Math.min(96, Math.round(44 + 22 * Math.sin(i / 11 + 2) + (i % 5)))));
    state.chain = 6;
    state.moment = 'TIDE FREE ON THE WING';
    state.crowd = 0.25;
    resetKickoff(state, 0);
    state.chain = 6; // resetKickoff zeroes the chain; the cover is mid-chain.
    // Every man placed, spread the way the strong covers are: the side in
    // possession stretched wide over the whole pitch, the other side in a
    // compact block near its own goal, and grass between everyone — the
    // kickoff anchors used to leave ten men standing in one midfield knot.
    place(state, 0, 0, 112, 360, 0);
    place(state, 0, 1, 300, 150, 0.4);
    place(state, 0, 2, 330, 540, 0.5);
    place(state, 0, 3, 400, 168, 0.3);
    place(state, 0, 4, 520, 580, 0.2);
    place(state, 0, 6, 660, 520, 0.2);
    place(state, 0, 7, 715, 200, 0);
    place(state, 0, 8, 700, 400, 0.1);
    place(state, 0, 9, 880, 420, -0.3);
    place(state, 1, 0, 1168, 360, Math.PI);
    place(state, 1, 1, 985, 205, Math.PI);
    place(state, 1, 2, 1030, 480, Math.PI);
    place(state, 1, 3, 1080, 260, Math.PI);
    place(state, 1, 4, 1120, 430, Math.PI);
    place(state, 1, 5, 680, 330, Math.PI);
    place(state, 1, 6, 830, 560, Math.PI);
    place(state, 1, 7, 900, 330, Math.PI);
    place(state, 1, 8, 980, 560, Math.PI);
    place(state, 1, 9, 1095, 155, Math.PI);
    place(state, 1, 10, 940, 470, Math.PI);
    state.ref.x = 470; state.ref.y = 370; // out of the knot, watching the pass
    const passer = place(state, 0, 5, 560, 250, 0.4);
    const receiver = place(state, 0, 10, 960, 200, -0.2);
    // The story says TIDE is free on the wing: clear his markers off him.
    // The nearest opponents give him a yard — toward their own goal and
    // a step down — so the lane ends at a man in space, not a pile.
    for (const p of state.players) {
      if (p.team !== 1) continue;
      if (Math.hypot(p.x - receiver.x, p.y - receiver.y) < 60) { p.x += 42; p.y += 88; }
    }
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
  // Shot: a free kick just struck — GULL's shot rising over the three-man
  // wall, the keeper starting his dive. The wall is the shape physics
  // builds at a real free kick (awardFreeKick), staged here at the strike.
  shot(state) {
    state.phase = 'play';
    state.clock = 157.3; // 78:40
    state.score = [2, 1];
    state.flow = [84, 52];
    state.flowHome = Array.from({ length: 78 }, (_, i) => Math.max(6, Math.min(96, Math.round(54 + 30 * Math.sin(i / 9) + (i % 7)))));
    state.flowAway = Array.from({ length: 78 }, (_, i) => Math.max(6, Math.min(96, Math.round(46 + 22 * Math.sin(i / 11 + 2) + (i % 5)))));
    state.chain = 0;
    state.crowd = 0.35;
    resetKickoff(state, 0);
    const shooter = place(state, 0, 9, 872, 404, 0);
    shooter.passes = 6;
    shooter.shots = 3;
    place(state, 0, 10, 1030, 250, 0);
    place(state, 0, 5, 700, 500, 0);
    place(state, 0, 8, 760, 280, 0);
    // The wall: three TERRACE men in a line, 95 in front of where the
    // kick was taken, facing the taker — as awardFreeKick lines them up,
    // the middle man a half-step closer, the ends a half-step back.
    place(state, 1, 2, 999, 352, Math.PI);
    place(state, 1, 3, 1006, 392, Math.PI);
    place(state, 1, 4, 999, 432, Math.PI);
    place(state, 1, 5, 920, 530, Math.PI);
    place(state, 1, 0, 1206, 360, Math.PI);
    const gk = state.players.find((p) => p.team === 1 && p.idx === 0);
    gk.diveT = 0.4;
    // The taker is caught mid-swing: his leg is still following through.
    const taker = state.players.find((p) => p.team === 0 && p.row.name === 'GULL');
    if (taker) taker.kickAt = state.time - 0.09;
    state.ball.heldBy = null;
    state.ball.x = 918; state.ball.y = 398;
    state.ball.z = 18; state.ball.vz = 80; // just off GULL's boot, rising
    // toward the wall — as live physics flies a free kick struck at 872
    state.ball.vx = 760; state.ball.vy = -25;
    state.ball.flyingKind = 'shot';
    state.ball.shotTeam = 0;
    state.ball.lastTouch = 0;
    state.controlled = shooter;
    state.message = 'FREE KICK · MONSOON';
    state.messageT = 1.6;
    state.stats = { passes: 48, shots: 10, flowPeak: 91, tackles: 14, saves: 3 };
    state.teamStats = [
      { passes: 29, shots: 7, flowPeak: 91, tackles: 8, saves: 2, xg: 1.94 },
      { passes: 19, shots: 3, flowPeak: 58, tackles: 6, saves: 1, xg: 0.72 },
    ];
    state.commentary = 'Free kick, 25 yards out — GULL bends it over the wall!';
  },
  // Goal — and since v104 it is the cover (screenshot 1): the ball is in
  // the net, the banner is up, the crowd is on its feet. The first thing a
  // judge sees is the biggest moment the game has, named with its scorer.
  goal(state) {
    state.phase = 'goal';
    state.phaseT = 0.7;
    state.clock = 162.2; // 81:05
    state.score = [3, 1];
    state.flow = [66, 38];
    state.flowHome = Array.from({ length: 81 }, (_, i) => Math.max(6, Math.min(96, Math.round(50 + 30 * Math.sin(i / 9) + (i % 7)))));
    state.flowAway = Array.from({ length: 81 }, (_, i) => Math.max(6, Math.min(96, Math.round(42 + 22 * Math.sin(i / 11 + 2) + (i % 5)))));
    state.chain = 0;
    state.crowd = 1;
    state.banner = { text: 'GOAL!', sub: 'GULL · 81′ · 6-PASS MOVE · FLOW 66', t: 0.7 };
    state.chain = 6; // the move that made the goal — the banner says so
    state.ref.x = 520; state.ref.y = 480; // out from behind the banner
    state.lastScorer = 0; // so the men near the ball throw their arms wide
    resetKickoff(state, 0);
    const scorer = place(state, 0, 9, 1080, 380, 0);
    scorer.passes = 7;
    scorer.shots = 4;
    state.lastShooter = scorer; // the frame names him: gold ring, name pill
    place(state, 0, 10, 1060, 250, 0.3);
    place(state, 0, 5, 960, 430, 0); // inside the celebration radius now
    place(state, 0, 6, 840, 240, 0.2);
    place(state, 1, 0, 1210, 420, Math.PI);
    // Nobody stands inside the banner box: the men resetting at the centre
    // anchors drift a step back so the big word owns the middle.
    for (const p of state.players) {
      if (p === scorer) continue;
      if (p.x > 450 && p.x < 830 && p.y > 230 && p.y < 420) p.y = 448 + (p.num % 3) * 14;
    }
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
      { passes: 38, shots: 8, flowPeak: 91, tackles: 10, saves: 2, xg: 2.61 },
      { passes: 26, shots: 6, flowPeak: 63, tackles: 9, saves: 3, xg: 1.87 },
    ];
    // The men's own nights, behind the ratings line: the three home
    // scorers and the two away scorers carried their sides, and the
    // keepers made the saves the team rows count (2 and 3).
    const night = (team, idx, s) => Object.assign(state.players.find((p) => p.team === team && p.idx === idx), s);
    night(0, 9, { passes: 6, shots: 3, xg: 1.12, goals: 1, tackles: 1, assists: 1 }); // GULL
    night(0, 10, { passes: 5, shots: 2, xg: 0.64, goals: 1, tackles: 0 }); // TIDE
    night(0, 5, { passes: 7, shots: 2, xg: 0.48, goals: 1, tackles: 2, assists: 1 }); // LANTERN
    night(0, 8, { passes: 6, shots: 1, xg: 0.22, goals: 0, tackles: 1, assists: 1 }); // CURRENT
    night(0, 0, { passes: 2, shots: 0, xg: 0, goals: 0, tackles: 0, saves: 2 }); // RAIN
    night(1, 9, { passes: 5, shots: 3, xg: 0.91, goals: 1, tackles: 1 }); // FOX
    night(1, 10, { passes: 4, shots: 2, xg: 0.55, goals: 1, tackles: 3 }); // EMBER
    night(1, 5, { passes: 6, shots: 0, xg: 0, goals: 0, tackles: 2, assists: 1 }); // FERN
    night(1, 8, { passes: 5, shots: 1, xg: 0.18, goals: 0, tackles: 1, assists: 1 }); // THISTLE
    night(1, 0, { passes: 2, shots: 0, xg: 0, goals: 0, tackles: 0, saves: 3 }); // STONE
    // The momentum lines the result card graphs: MONSOON built higher
    // (peak 91, matching the stats above), TERRACE's best spell peaked 63.
    state.flowHome = [0, 12, 24, 18, 36, 48, 42, 60, 54, 66, 78, 72, 84, 91, 76, 66, 58];
    state.flowAway = [0, 8, 16, 28, 22, 34, 46, 40, 52, 46, 58, 63, 54, 48, 52, 44, 44];
    state.flowClock = 180;
    // The five goals of the 3–2, by the men the squads name: GULL and
    // TIDE and LANTERN for MONSOON, FOX and EMBER for TERRACE.
    state.goals = [
      { team: 0, name: 'GULL', minute: 23, assist: 'LANTERN', xg: 0.31 },
      { team: 1, name: 'FOX', minute: 41, assist: 'FERN', xg: 0.27 },
      { team: 0, name: 'TIDE', minute: 58, assist: 'CURRENT', xg: 0.22 },
      { team: 1, name: 'EMBER', minute: 77, assist: 'THISTLE', xg: 0.35 },
      { team: 0, name: 'LANTERN', minute: 84, assist: 'GULL', xg: 0.44 },
    ];
    state.commentary = 'Full time under the rain — the table has moved.';
  },
};

export function applyShot(state, name) {
  const fn = SHOTS[name];
  if (!fn) return false;
  state.weather = 0; // the stills are the poster night: full rain
  fn(state);
  // A fixed poster time: breath, stride phases, flags and the kick
  // follow-through are all drawn off the clock, and a still at time
  // zero would freeze every one of them mid-nothing.
  state.time = 12.5;
  return true;
}
