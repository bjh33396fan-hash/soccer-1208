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
// Standing water: five puddles that never drain on this pitch. A ball
// rolling through one drags and splashes; a ball in the air flies over.
export const PUDDLES = [
  { x: 300, y: 205, r: 46 },
  { x: 520, y: 520, r: 54 },
  { x: 700, y: 245, r: 40 },
  { x: 885, y: 470, r: 50 },
  { x: 1015, y: 185, r: 38 },
];
// Matchday weather, drawn per match: the street league plays through all
// of it. Streaks is how much rain the renderer puts over the pitch.
export const WEATHERS = [
  { name: 'rain', streaks: 150 },
  { name: 'drizzle', streaks: 60 },
  { name: 'a clear night', streaks: 0 },
  { name: 'fog', streaks: 10 },
  { name: 'showers', streaks: 90 },
];

// Game minutes shown on the clock: 2 real seconds stand for one game minute,
// so 90 real seconds a half read as 45:00 and full time reads 90:00.
export function clockText(clockSeconds, firstHalfStoppage = 0) {
  // Past the break, the first half's added time comes off the clock, so
  // the second half starts at 45:00 and stoppage reads as 45+ and 90+.
  const past = clockSeconds > MATCH.halfSeconds + firstHalfStoppage;
  const minutes = (past ? clockSeconds - firstHalfStoppage : clockSeconds) / MATCH.secondsPerGameMinute;
  const mm = String(Math.floor(minutes)).padStart(2, '0');
  const ss = String(Math.floor((minutes - Math.floor(minutes)) * 60)).padStart(2, '0');
  return mm + ':' + ss;
}
export function halfText(clockSeconds, firstHalfStoppage = 0) {
  return clockSeconds < MATCH.halfSeconds + firstHalfStoppage ? '1ST HALF' : '2ND HALF';
}
