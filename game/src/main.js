// FLOW CUP — shape the move, don't chase the ball.
// ROLE: the main loop — fixed-step updates, phases (title, play, goal, half,
// full), input wiring, demo self-play and the ?shot= stills for screenshots.
// A complete 11-a-side football match: 22 named players, two halves of 90
// seconds, a clock that runs to 90:00, FLOW built by passing, stamina spent
// by sprinting, per-team stats with expected goals, player ratings,
// corners and free kicks against a wall, five formations a side can
// switch between, substitutes who really come on, and a eight-team league
// table at full time.
import { VIEW, MATCH, SEED, WEATHERS } from './config.js';
import { FORMATIONS, TEMPOS } from './teams.js';
import { createState, resetKickoff, switchControl, matchOver, applySeasonResult } from './state.js';
import { stepBall, stepTackles, stepStamina, passBall, shootBall, concedingTeam, makeSubstitutions, stepShootout } from './physics.js';
import { stepAI, stepControlled, decidePassOrShoot, stepOfficials } from './ai.js';
import { createInput, teammateNear } from './input.js';
import { AMBIENT } from './commentary.js';
import { draw } from './render.js';
import { buildCrowd } from './crowd.js';
import { applyShot } from './shots.js';
import { kickSound, whistleSound, cheerSound } from './audio.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const demoMode = params.get('play') === '1';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const state = createState(SEED);
const crowdDots = buildCrowd(SEED);
const input = createInput();
state.demo = demoMode;

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;
let paused = false;

function bestPassTargetFrom(state, from, tx, ty) {
  let best = null; let bestScore = -Infinity;
  for (const m of state.players) {
    if (m.team !== from.team || m === from || m.sentOff) continue;
    const dx = m.x - from.x; const dy = m.y - from.y;
    const d = Math.hypot(dx, dy);
    if (d < 50) continue;
    const aim = Math.hypot(tx - from.x, ty - from.y) || 1;
    const align = ((tx - from.x) * dx + (ty - from.y) * dy) / (aim * d);
    const score = align * 2 - d / 400;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

function handleInput() {
  if (state.phase === 'title') {
    if (input.startQueued) {
      input.startQueued = false;
      state.phase = 'play';
      state.phaseT = 0;
      whistleSound(false);
    }
    return;
  }
  if (state.phase === 'full') {
    if (input.restartQueued) {
      input.restartQueued = false;
      const fresh = createState(SEED);
      Object.assign(state, fresh);
      state.demo = demoMode;
      state.phase = 'play';
    }
    return;
  }
  if (input.pauseQueued) {
    input.pauseQueued = false;
    paused = !paused;
    state.message = paused ? 'PAUSED' : null;
    state.messageT = paused ? 999 : 0;
  }
  if (input.formationQueued) {
    input.formationQueued = false;
    state.formation[0] = (state.formation[0] + 1) % FORMATIONS.length;
    const shape = FORMATIONS[state.formation[0]].name;
    state.message = 'FORMATION · MONSOON ' + shape;
    state.messageT = 1.6;
    state.commentary = 'MONSOON FC shift to ' + shape + ' — same men, a new shape.';
  }
  if (input.tempoQueued !== null && input.tempoQueued !== undefined) {
    const t = input.tempoQueued;
    input.tempoQueued = null;
    state.tempo[0] = t;
    state.message = 'TEMPO · MONSOON ' + TEMPOS[t].name;
    state.messageT = 1.6;
    state.commentary = 'MONSOON FC go ' + TEMPOS[t].name.toLowerCase() + ' — the press and the shape follow.';
  }
  if (paused || state.phase !== 'play') return;
  const carrier = state.ball.heldBy;
  if (carrier && carrier.team === 0 && carrier === state.controlled && !state.demo) {
    if (input.passQueued) {
      input.passQueued = false;
      const target = bestPassTargetFrom(state, carrier, carrier.x + Math.cos(carrier.face) * 200, carrier.y + Math.sin(carrier.face) * 200);
      if (target) { passBall(state, carrier, target); kickSound(); }
    }
    if (input.clickPass) {
      const target = teammateNear(state, input.clickPass.x, input.clickPass.y);
      input.clickPass = null;
      if (target) { passBall(state, carrier, target); kickSound(); }
    }
    if (input.shootQueued) {
      input.shootQueued = false;
      shootBall(state, carrier);
      kickSound();
    }
  } else {
    input.passQueued = false;
    input.shootQueued = false;
    input.clickPass = null;
  }
}

function update(dt) {
  state.time += dt;
  if (state.banner) {
    state.banner.t += dt;
    if (state.banner.t > 2.2) state.banner = null;
  }
  if (state.messageT > 0) state.messageT -= dt;
  if (state.crowd > 0) state.crowd = Math.max(0, state.crowd - dt * 0.25);
  // Input first: kick-off, pause and restart live outside the play phase.
  handleInput();
  if (paused) return;

  if (state.phase === 'goal') {
    state.phaseT += dt;
    if (state.phaseT > 2.4) {
      state.phase = 'play';
      state.phaseT = 0;
      resetKickoff(state, concedingTeam(state));
      whistleSound(false);
    }
    stepBall(state, dt);
    return;
  }
  if (state.phase === 'half') {
    state.phaseT += dt;
    if (state.phaseT > 3) {
      state.phase = 'play';
      state.phaseT = 0;
      resetKickoff(state, 1);
    }
    return;
  }
  if (state.phase === 'shootout') {
    state.phaseT += dt;
    if (state.phaseT > 1.1) {
      state.phaseT = 0;
      stepShootout(state);
    }
    if (state.pens && state.pens.winner !== null && state.phaseT === 0) {
      // Settled: the season takes the result and the bonus point.
      applySeasonResult(state);
      state.phase = 'full';
      state.phaseT = 0;
      cheerSound();
      if (state.demo) state.playDone = true;
    }
    return;
  }
  if (state.phase !== 'play') return;

  state.clock += dt;
  if (state.clock >= MATCH.halfSeconds + state.stoppage[0] && state.phase === 'play' && state.clock < MATCH.halfSeconds * 2 + state.stoppage[0]) {
    // Half time once, at 45:00.
    if (!state.halfDone) {
      state.halfDone = true;
      state.phase = 'half';
      state.phaseT = 0;
      // The panel's footnote: what the score means for the second half.
      state.halfNote = state.score[0] === state.score[1]
        ? 'Level at the break — the next goal bends the night.'
        : (state.score[0] > state.score[1] ? 'MONSOON' : 'TERRACE') + ' lead at the break — the other side must chase, and chasing spends FLOW.';
      whistleSound(true);
      for (const p of state.players) p.knockUntil = 0; // the break mends every knock
      makeSubstitutions(state, 'half');
      // A losing TERRACE usually change their shape in the dressing room.
      if (state.score[1] < state.score[0] && state.rng() < 0.7) {
        state.formation[1] = (state.formation[1] + 1) % FORMATIONS.length;
        if (state.rng() < 0.5) state.tempo[1] = Math.min(2, state.tempo[1] + 1);
        state.commentary = 'TERRACE ATHLETIC come out in a ' + FORMATIONS[state.formation[1]].name + ' — chasing the game.';
      }
      // And the sky can turn at the break: rain eases to drizzle, drizzle
      // sets in or lifts. The second half is played under what it becomes
      // — the streaks, the passing pace and the skid all follow it live.
      if (state.rng() < 0.45) {
        const before = state.weather;
        if (before === 0) state.weather = 1;
        else if (before === 1) { const r = state.rng(); state.weather = r < 0.4 ? 0 : r < 0.7 ? 2 : 4; }
        else if (before === 2 && state.rng() < 0.4) state.weather = 3;
        else if (before === 3) state.weather = 2;
        else if (before === 4) state.weather = 1;
        if (state.weather !== before) {
          state.commentary = 'The sky turns at the break — ' + WEATHERS[state.weather].name + ' for the second half.';
        }
      }
      return;
    }
  }
  // The second round of changes, around the hour mark.
  if (state.clock >= 120 && state.phase === 'play') makeSubstitutions(state, 'late');
  // And a third, late on — fresh legs for the finish, one per side.
  if (state.clock >= 150 && state.phase === 'play') makeSubstitutions(state, 'final');
  if (!state.wearNoted && state.clock >= 150 && state.phase === 'play') {
    state.wearNoted = true;
    state.commentary = 'The pitch is cutting up now — the middle is mud and memory.';
  }
  // In the quiet spells the ground talks to itself: the tannoy, with
  // the trains, the tea and the lost property of a street-league night.
  if (state.phase === 'play' && state.clock >= state.tannoyAt && state.messageT <= 0) {
    state.commentary = AMBIENT[Math.floor(state.rng() * AMBIENT.length)];
    state.tannoyAt = state.clock + 55 + state.rng() * 35;
  }
  // The fourth official's other board: the added minutes, held up as
  // each half runs into its stoppage time — once a half, as it happens.
  if (state.phase === 'play') {
    const halfIdx = state.halfDone ? 1 : 0;
    if (!state.shownStoppage[halfIdx] && state.clock >= MATCH.halfSeconds * (halfIdx + 1) && state.stoppage[halfIdx] > 0) {
      state.shownStoppage[halfIdx] = true;
      state.timeBoard = { mins: Math.max(1, Math.round(state.stoppage[halfIdx] / MATCH.secondsPerGameMinute)), t: 2.6 };
    }
  }
  if (matchOver(state)) {
    // The finale, level at full time: golden goal first — the next goal
    // takes the title race, up to half an hour of game time.
    if (state.score[0] === state.score[1] && !state.goldenGoal && state.league[0].played === 9) {
      state.goldenGoal = true;
      state.message = 'GOLDEN GOAL · NEXT GOAL TAKES THE TITLE RACE';
      state.messageT = 2.4;
      state.commentary = 'Round ten, level at full time — golden goal. The next goal wins it.';
      whistleSound(false);
      return;
    }
    // Level at full time: a shootout settles the bonus point first.
    if (state.score[0] === state.score[1] && !state.pens) {
      state.phase = 'shootout';
      state.phaseT = 0;
      state.pens = { score: [0, 0], taken: [0, 0], kicks: [], winner: null };
      state.message = 'PENALTIES · FOR THE BONUS POINT';
      state.messageT = 2.2;
      state.commentary = 'Level at full time — a shootout settles the bonus point.';
      whistleSound(true);
      return;
    }
    applySeasonResult(state); // the season moves on: table and other fixtures
    state.phase = 'full';
    state.phaseT = 0;
    whistleSound(true);
    cheerSound();
    if (state.demo) state.playDone = true;
    return;
  }
  // The crowd bounces with the match's temperature, not just its goals.
  state.crowd = Math.max(0.15, state.atmosphere / 100);
  // On a rain night the sky occasionally goes off: one white instant
  // over the whole ground, then the dark rushes back in.
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 1.8);
  else if (state.weather === 0 && state.rng() < dt * 0.045) {
    state.flash = 1;
    state.commentary = 'Lightning over the far stand — the night is in a mood.';
  }
  stepControlled(state, dt, input.move, input.sprint);
  stepAI(state, dt, input);
  stepOfficials(state, dt);
  stepBall(state, dt);
  stepTackles(state, dt);
  stepStamina(state, dt, input.sprint);
  // The carrier's team keeps the ball moving; the game re-picks the nearest
  // home player as the controlled one whenever possession changes.
  if (state.ball.heldBy && state.ball.heldBy.team === 0) {
    state.controlled = state.ball.heldBy;
  } else if (!state.ball.heldBy) {
    switchControl(state);
  }
}

function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  // Demo self-play runs the match six times faster so a full game finishes
  // inside a headless run; human play runs in real time.
  const scale = state.demo ? 6 : 1;
  acc += elapsed * scale;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  draw(ctx, state, crowdDots);
  if (state.demo && state.playDone && !document.title.startsWith('play ')) {
    document.title = 'play ok | ' + state.score[0] + '-' + state.score[1] + ' | full time';
  }
  requestAnimationFrame(frame);
}

if (shotName) {
  // A still for screenshots: set the state, draw once, announce readiness.
  if (applyShot(state, shotName)) {
    draw(ctx, state, crowdDots);
    document.title = 'shot ready';
  } else {
    document.title = 'shot missing';
  }
} else if (demoMode) {
  // Self-play test: run the whole match synchronously (a headless dump does
  // not pump requestAnimationFrame), then show the result. The loop is capped
  // so a stalled game reports itself instead of hanging the run.
  state.phase = 'play';
  let steps = 0;
  while (!state.playDone && steps < 60000) {
    update(STEP);
    steps++;
  }
  draw(ctx, state, crowdDots);
  document.title = state.playDone
    ? 'play ok | ' + state.score[0] + '-' + state.score[1] + ' | full time | passes ' + state.stats.passes + ' shots ' + state.stats.shots + ' tackles ' + state.stats.tackles + ' saves ' + state.stats.saves + ' | ' + steps + ' steps'
    : 'play stuck | clock ' + state.clock.toFixed(1) + ' phase ' + state.phase + ' phaseT ' + state.phaseT.toFixed(1) + ' score ' + state.score[0] + '-' + state.score[1] + ' | ' + steps + ' steps';
  requestAnimationFrame(frame);
} else {
  requestAnimationFrame(frame);
}
