// FLOW CUP — shape the move, don't chase the ball.
// ROLE: the main loop — fixed-step updates, phases (title, play, goal, half,
// full), input wiring, demo self-play and the ?shot= stills for screenshots.
// A complete 11-a-side football match: 22 named players, two halves of 90
// seconds, a clock that runs to 90:00, FLOW built by passing, stamina spent
// by sprinting, per-team stats and a six-team league table at full time.
import { VIEW, MATCH, SEED } from './config.js';
import { createState, resetKickoff, switchControl, matchOver } from './state.js';
import { stepBall, stepTackles, stepStamina, passBall, shootBall, concedingTeam } from './physics.js';
import { stepAI, stepControlled, decidePassOrShoot } from './ai.js';
import { createInput, teammateNear } from './input.js';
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
    if (m.team !== from.team || m === from) continue;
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
  if (state.phase !== 'play') return;

  state.clock += dt;
  if (state.clock >= MATCH.halfSeconds && state.phase === 'play' && state.clock < MATCH.halfSeconds * 2) {
    // Half time once, at 45:00.
    if (!state.halfDone) {
      state.halfDone = true;
      state.phase = 'half';
      state.phaseT = 0;
      whistleSound(true);
      return;
    }
  }
  if (matchOver(state)) {
    state.phase = 'full';
    state.phaseT = 0;
    whistleSound(true);
    cheerSound();
    if (state.demo) state.playDone = true;
    return;
  }
  stepControlled(state, dt, input.move, input.sprint);
  stepAI(state, dt, input);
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
