// ROLE: the league as data tables — two full squads of 11 (keeper, four
// defenders, four midfielders, two forwards), a five-man bench for each
// side, each kit with its own pattern and a distinct keeper colour, and
// the six-team FLOW CUP league table. Adding a player is adding one row;
// nothing in the game draws or moves a player except through these tables.
export const TEAMS = [
  {
    id: 'home',
    name: 'MONSOON FC',
    short: 'MON',
    colour: '#14b8a6',
    trim: '#0f766e',
    sock: '#134e4a',
    kit: 'sash',
    gk: '#f472b6',
    players: [
      { num: 1, name: 'RAIN', role: 'GK', ax: 0.045, ay: 0.5, speed: 150 },
      { num: 2, name: 'JETTY', role: 'DF', ax: 0.17, ay: 0.16, speed: 158 },
      { num: 4, name: 'DOCK', role: 'DF', ax: 0.22, ay: 0.38, speed: 160 },
      { num: 3, name: 'PIER', role: 'DF', ax: 0.22, ay: 0.62, speed: 158 },
      { num: 5, name: 'REEF', role: 'DF', ax: 0.17, ay: 0.84, speed: 156 },
      { num: 8, name: 'LANTERN', role: 'MF', ax: 0.44, ay: 0.28, speed: 172 },
      { num: 6, name: 'HARBOUR', role: 'MF', ax: 0.46, ay: 0.55, speed: 170 },
      { num: 14, name: 'SQUALL', role: 'MF', ax: 0.40, ay: 0.78, speed: 168 },
      { num: 10, name: 'CURRENT', role: 'MF', ax: 0.52, ay: 0.42, speed: 174 },
      { num: 7, name: 'GULL', role: 'FW', ax: 0.68, ay: 0.66, speed: 178 },
      { num: 11, name: 'TIDE', role: 'FW', ax: 0.72, ay: 0.32, speed: 180 },
    ],
    bench: [
      { num: 19, name: 'DRIFT', role: 'FW' },
      { num: 12, name: 'FOG', role: 'DF' },
      { num: 16, name: 'MIST', role: 'MF' },
      { num: 17, name: 'HAZE', role: 'MF' },
      { num: 21, name: 'BRINE', role: 'FW' },
    ],
  },
  {
    id: 'away',
    name: 'TERRACE ATHLETIC',
    short: 'TER',
    colour: '#f59e0b',
    trim: '#92400e',
    sock: '#451a03',
    kit: 'stripes',
    gk: '#38bdf8',
    players: [
      { num: 1, name: 'STONE', role: 'GK', ax: 0.045, ay: 0.5, speed: 150 },
      { num: 2, name: 'COPING', role: 'DF', ax: 0.17, ay: 0.84, speed: 158 },
      { num: 3, name: 'HILL', role: 'DF', ax: 0.22, ay: 0.62, speed: 160 },
      { num: 5, name: 'CLIFF', role: 'DF', ax: 0.22, ay: 0.38, speed: 158 },
      { num: 4, name: 'BOULDER', role: 'DF', ax: 0.17, ay: 0.16, speed: 156 },
      { num: 6, name: 'FERN', role: 'MF', ax: 0.44, ay: 0.72, speed: 172 },
      { num: 8, name: 'BRAMBLE', role: 'MF', ax: 0.46, ay: 0.56, speed: 170 },
      { num: 15, name: 'HEATH', role: 'MF', ax: 0.40, ay: 0.22, speed: 168 },
      { num: 7, name: 'THISTLE', role: 'MF', ax: 0.52, ay: 0.58, speed: 174 },
      { num: 9, name: 'FOX', role: 'FW', ax: 0.7, ay: 0.34, speed: 178 },
      { num: 10, name: 'EMBER', role: 'FW', ax: 0.72, ay: 0.68, speed: 180 },
    ],
    bench: [
      { num: 20, name: 'ASH', role: 'FW' },
      { num: 13, name: 'SEDGE', role: 'MF' },
      { num: 18, name: 'ROWAN', role: 'DF' },
      { num: 14, name: 'LOAM', role: 'DF' },
      { num: 22, name: 'FLINT', role: 'FW' },
    ],
  },
];

// The FLOW CUP league before tonight's match: six street-league teams,
// nine rounds in. The result card adds tonight's score to these rows, so
// the table on the end screen is computed, never typed in twice.
export const LEAGUE = [
  { name: 'MONSOON FC', short: 'MON', played: 9, won: 5, drawn: 2, lost: 2, gf: 17, ga: 12 },
  { name: 'TERRACE ATHLETIC', short: 'TER', played: 9, won: 5, drawn: 1, lost: 3, gf: 15, ga: 11 },
  { name: 'HARBOUR UTD', short: 'HAR', played: 9, won: 3, drawn: 2, lost: 4, gf: 11, ga: 14 },
  { name: 'PUDDLE ATHLETIC', short: 'PUD', played: 9, won: 4, drawn: 1, lost: 4, gf: 13, ga: 12 },
  { name: 'GALE WANDERERS', short: 'GAL', played: 9, won: 2, drawn: 3, lost: 4, gf: 10, ga: 13 },
  { name: 'LANTERN ROVERS', short: 'LAN', played: 9, won: 1, drawn: 3, lost: 5, gf: 8, ga: 14 },
];

export function leaguePoints(row) {
  return row.won * 3 + row.drawn;
}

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
