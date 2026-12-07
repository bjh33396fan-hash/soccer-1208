// ROLE: the two teams as data tables. Adding a player is adding one row;
// nothing in the game draws a player except through this table.
export const TEAMS = [
  {
    id: 'home',
    name: 'MONSOON FC',
    short: 'MON',
    colour: '#14b8a6',
    trim: '#0f766e',
    sock: '#134e4a',
    players: [
      { num: 1, name: 'RAIN', role: 'GK', ax: 0.045, ay: 0.5, speed: 150 },
      { num: 4, name: 'DOCK', role: 'DF', ax: 0.27, ay: 0.5, speed: 160 },
      { num: 8, name: 'LANTERN', role: 'MF', ax: 0.48, ay: 0.32, speed: 172 },
      { num: 7, name: 'GULL', role: 'FW', ax: 0.7, ay: 0.68, speed: 178 },
      { num: 11, name: 'TIDE', role: 'FW', ax: 0.72, ay: 0.3, speed: 180 },
    ],
  },
  {
    id: 'away',
    name: 'TERRACE ATHLETIC',
    short: 'TER',
    colour: '#f59e0b',
    trim: '#92400e',
    sock: '#451a03',
    players: [
      { num: 1, name: 'STONE', role: 'GK', ax: 0.045, ay: 0.5, speed: 150 },
      { num: 3, name: 'HILL', role: 'DF', ax: 0.27, ay: 0.5, speed: 160 },
      { num: 6, name: 'FERN', role: 'MF', ax: 0.48, ay: 0.68, speed: 172 },
      { num: 9, name: 'FOX', role: 'FW', ax: 0.7, ay: 0.32, speed: 178 },
      { num: 10, name: 'EMBER', role: 'FW', ax: 0.72, ay: 0.7, speed: 180 },
    ],
  },
];

// Formation anchor of a player in pitch coordinates. The away team mirrors
// left-right; both teams shift their anchors toward the ball as it moves.
export function anchorOf(teamIdx, playerIdx, pitch, ballX) {
  const team = TEAMS[teamIdx];
  const row = team.players[playerIdx];
  const pull = 0.16;
  const ax = row.ax + ((ballX - pitch.x0) / (pitch.x1 - pitch.x0) - 0.5) * pull;
  const x = teamIdx === 0
    ? pitch.x0 + ax * (pitch.x1 - pitch.x0)
    : pitch.x1 - ax * (pitch.x1 - pitch.x0);
  const y = pitch.y0 + row.ay * (pitch.y1 - pitch.y0);
  return { x, y };
}
