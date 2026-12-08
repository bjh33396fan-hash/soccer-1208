// ROLE: tuning constants for FLOW CUP — pitch geometry, match clock, stamina,
// FLOW and ball physics. One place holds every number the other files use.
export const VIEW = { w: 1280, h: 720 };
export const PITCH = { x0: 48, y0: 70, x1: 1232, y1: 650 };
export const GOAL = { mouth: 150, depth: 26, crossbar: 26 };
export const STAND = { top: 44, bottom: 44 }; // slimmer terraces: the strip
// between each stand and the touchline is where the ad boards stand
export const MATCH = { halfSeconds: 90, halves: 2, secondsPerGameMinute: 2 };
export const FLOW = { perPass: 12, max: 100, start: 0, shotBonus: 240 };
export const STAMINA = { max: 100, sprintDrain: 18, regen: 9, tiredBelow: 20 };
export const BALL = { r: 13, friction: 0.4, passSpeed: 560, shotSpeed: 830, gravity: 950 };
export const PLAYER = { r: 18, baseSpeed: 168, sprintMul: 1.5, tiredMul: 0.72 };
export const SEED = 20261208;

// Game minutes shown on the clock: 2 real seconds stand for one game minute,
// so 90 real seconds a half read as 45:00 and full time reads 90:00.
export function clockText(clockSeconds) {
  const minutes = clockSeconds / MATCH.secondsPerGameMinute;
  const mm = String(Math.floor(minutes)).padStart(2, '0');
  const ss = String(Math.floor((minutes - Math.floor(minutes)) * 60)).padStart(2, '0');
  return mm + ':' + ss;
}
export function halfText(clockSeconds) {
  return clockSeconds < MATCH.halfSeconds ? '1ST HALF' : '2ND HALF';
}
