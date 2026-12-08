// ROLE: match state — the one object every system reads and writes. A fresh
// state is a kickoff: home to start, ball on the spot, FLOW at zero.
import { MATCH, PITCH, STAMINA, WEATHERS } from './config.js';
import { TEAMS, FORMATIONS, LEAGUE, anchorOf } from './teams.js';

// The season, kept across matches in this page: the league table the
// first match starts from, updated after every full time — tonight's
// result and the round's other fixtures — and carried into the next
// match's kick-off. Press R and round 11 remembers round 10.
let seasonRows = null;
let seasonDone = false; // the final table has been played: next table is a new season
export function seasonTable() {
  if (!seasonRows || seasonDone) {
    seasonRows = LEAGUE.map((r) => ({ ...r }));
    seasonDone = false;
  }
  return seasonRows;
}

// Apply a finished match to the season: tonight's score for the two
// playing sides, and the round's other two fixtures simulated from the
// match's own rng, so the whole league moves every round.
export function applySeasonResult(state) {
  if (state.seasonApplied) return;
  state.seasonApplied = true;
  const rows = seasonTable();
  const apply = (h, a, hs, as) => {
    h.played++; a.played++;
    h.gf += hs; h.ga += as; a.gf += as; a.ga += hs;
    if (hs > as) { h.won++; a.lost++; } else if (hs < as) { a.won++; h.lost++; } else { h.drawn++; a.drawn++; }
  };
  apply(rows[0], rows[1], state.score[0], state.score[1]);
  // A drawn match settled on penalties pays its winner one bonus point.
  if (state.pens && state.pens.winner !== null && state.pens.winner !== undefined) {
    const r = rows[state.pens.winner];
    r.bonus = (r.bonus ?? 0) + 1;
  }
  const goals = () => Math.floor(Math.pow(state.rng(), 1.6) * 4);
  apply(rows[2], rows[4], goals(), goals()); // HARBOUR vs GALE
  apply(rows[3], rows[5], goals(), goals()); // PUDDLE vs LANTERN
  apply(rows[6], rows[7], goals(), goals()); // SIGNAL vs ANCHOR
  // Ten rounds make a season: once every side has played ten, the next
  // table anyone builds is a fresh season's.
  if (rows.every((r) => r.played >= 10)) seasonDone = true;
}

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
  // The night's sky, weighted: rain likeliest, fog the rare visitor.
  const roll = rng();
  const weather = roll < 0.38 ? 0 : roll < 0.58 ? 1 : roll < 0.78 ? 4 : roll < 0.93 ? 2 : 3;
  const state = {
    weather,
    rng,
    time: 0,
    clock: 0,
    phase: 'title', // title | play | goal | half | full
    phaseT: 0,
    score: [0, 0],
    // Each side's shape: MONSOON start in the base 4-4-2, TERRACE draw
    // theirs from the same three — the seeded draw is part of the match.
    formation: [0, Math.floor(rng() * FORMATIONS.length)],
    tempo: [1, Math.floor(rng() * 3)], // home start BALANCED; away draw theirs
    flow: [0, 0],
    chain: 0,
    stats: { passes: 0, shots: 0, flowPeak: 0, tackles: 0, saves: 0 },
    teamStats: [
      { passes: 0, shots: 0, flowPeak: 0, tackles: 0, saves: 0, xg: 0 },
      { passes: 0, shots: 0, flowPeak: 0, tackles: 0, saves: 0, xg: 0 },
    ],
    goals: [], // { team, name, minute } for every goal, for the result card
    benchUsed: [[], []], // bench indices each side has brought on
    subsDone: [], // substitution rounds already taken ('half', 'late')
    // This match's view of the season table (a snapshot: the result card
    // applies tonight to this copy; the store itself moves at full time).
    league: seasonTable().map((r) => ({ ...r })),
    seasonApplied: false,
    flowHome: [], // FLOW sampled once a game minute, for the result card's
    flowAway: [], // momentum graph — the match's story as two lines
    flowClock: 0,
    stoppage: [0, 0], // seconds the referee adds to each half for stoppages
    pens: null, // the shootout, when a drawn match plays one for a bonus point
    goldenGoal: false, // the finale's extra time: level at full time plays on
    ref: { x: 640, y: 300, face: 0, speed: 178, stamina: 100, vx: 0, vy: 0, idx: 3, team: 1 },
    refShow: null, // a card being shown by the referee: { colour, t, x, y }
    linesmen: [{ x: 320 }, { x: 960 }], // one per half, on the far touchline
    flagUp: null, // a linesman's raised flag: { side, t }
    subBoard: null, // the fourth official's board: { off, on, t }
    timeBoard: null, // the same board, showing added minutes: { mins, t }
    shownStoppage: [false, false], // the board has been up, once a half
    halfNote: null, // the half-time panel's footnote, set at the whistle
    tannoyAt: 40 + rng() * 25, // when the ground's tannoy next crackles
    flash: 0, // lightning over the ground: 1 the instant it strikes, fading
    lastAssist: null, // whose pass the current carrier received
    lastShooterAssist: null, // frozen at the shot: the assist, if any
    commentary: weather === 2
      ? 'Kick-off on a clear night — shape the move, don’t chase the ball.'
      : weather === 1
        ? 'Kick-off in the drizzle — shape the move, don’t chase the ball.'
        : weather === 3
          ? 'Kick-off in the fog — the far goal is a rumour tonight.'
          : weather === 4
            ? 'Kick-off in passing showers — the rain cannot make its mind up either.'
            : 'Kick-off under the rain — a wet ball skids, and passes run slow.',
    crowd: 0,
    // The terrace's temperature: events push it up, quiet spells let it
    // settle. The crowd's bounce is driven by it every frame.
    atmosphere: 30,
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
        // row is the man currently in this slot: a starter's row from
        // TEAMS, swapped for a bench row when he is substituted.
        row: TEAMS[t].players[i],
        speed: TEAMS[t].players[i].speed,
        passes: 0, shots: 0, goals: 0, tackles: 0, saves: 0, xg: 0, assists: 0,
        tackleT: 0, diveT: 0, cameOn: false, cards: 0, sentOff: false,
        knockUntil: 0, // game clock until which a knock slows this man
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
    const a = anchorOf(p.team, p.idx, PITCH, c.x, state.formation[p.team], state.tempo[p.team]);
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
    if (p.team !== 0 || p.sentOff) continue;
    const d = (p.x - ball.x) ** 2 + (p.y - ball.y) ** 2;
    if (d < bestD) { bestD = d; best = p; }
  }
  if (best) state.controlled = best;
}

export function matchOver(state) {
  // Golden goal: in the finale, a level match plays on for the next
  // goal, up to half an hour of game time, before any shootout.
  if (state.goldenGoal) {
    if (state.score[0] !== state.score[1]) return true;
    return state.clock >= MATCH.halfSeconds * MATCH.halves + state.stoppage[0] + state.stoppage[1] + 30;
  }
  return state.clock >= MATCH.halfSeconds * MATCH.halves + state.stoppage[0] + state.stoppage[1];
}
