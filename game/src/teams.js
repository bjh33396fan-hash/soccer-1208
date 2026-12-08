// ROLE: the league as data tables — two full squads of 11 (keeper, four
// defenders, four midfielders, two forwards), a five-man bench for each
// side, each kit with its own pattern and a distinct keeper colour, and
// the eight-team FLOW CUP league table. Every man also carries a trait —
// WALL, TACKLER, ENGINE, PLAYMAKER or CLINICAL — and the trait bends the
// rules for him alone (a longer keeper's reach, a faster tackle, richer
// FLOW from his passes). Adding a player is adding one row; nothing in
// the game draws or moves a player except through these tables.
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
      { num: 1, name: 'RAIN', role: 'GK', trait: 'WALL', ax: 0.045, ay: 0.5, speed: 150 },
      { num: 2, name: 'JETTY', role: 'DF', trait: 'TACKLER', ax: 0.17, ay: 0.16, speed: 158 },
      { num: 4, name: 'DOCK', role: 'DF', trait: 'TACKLER', ax: 0.22, ay: 0.38, speed: 160 },
      { num: 3, name: 'PIER', role: 'DF', trait: 'ENGINE', ax: 0.22, ay: 0.62, speed: 158 },
      { num: 5, name: 'REEF', role: 'DF', trait: 'TACKLER', ax: 0.17, ay: 0.84, speed: 156 },
      { num: 8, name: 'LANTERN', role: 'MF', trait: 'PLAYMAKER', captain: true, ax: 0.44, ay: 0.28, speed: 172 },
      { num: 6, name: 'HARBOUR', role: 'MF', trait: 'ENGINE', ax: 0.46, ay: 0.55, speed: 170 },
      { num: 14, name: 'SQUALL', role: 'MF', trait: 'ENGINE', ax: 0.40, ay: 0.78, speed: 168 },
      { num: 10, name: 'CURRENT', role: 'MF', trait: 'PLAYMAKER', ax: 0.52, ay: 0.42, speed: 174 },
      { num: 7, name: 'GULL', role: 'FW', trait: 'CLINICAL', ax: 0.68, ay: 0.66, speed: 178 },
      { num: 11, name: 'TIDE', role: 'FW', trait: 'CLINICAL', ax: 0.72, ay: 0.32, speed: 180 },
    ],
    bench: [
      { num: 19, name: 'DRIFT', role: 'FW', trait: 'CLINICAL' },
      { num: 12, name: 'FOG', role: 'DF', trait: 'TACKLER' },
      { num: 16, name: 'MIST', role: 'MF', trait: 'PLAYMAKER' },
      { num: 17, name: 'HAZE', role: 'MF', trait: 'ENGINE' },
      { num: 21, name: 'BRINE', role: 'FW', trait: 'CLINICAL' },
      { num: 23, name: 'SPRAY', role: 'MF', trait: 'ENGINE' },
      { num: 24, name: 'SURGE', role: 'DF', trait: 'TACKLER' },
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
      { num: 1, name: 'STONE', role: 'GK', trait: 'WALL', ax: 0.045, ay: 0.5, speed: 150 },
      { num: 2, name: 'COPING', role: 'DF', trait: 'TACKLER', ax: 0.17, ay: 0.84, speed: 158 },
      { num: 3, name: 'HILL', role: 'DF', trait: 'TACKLER', ax: 0.22, ay: 0.62, speed: 160 },
      { num: 5, name: 'CLIFF', role: 'DF', trait: 'ENGINE', ax: 0.22, ay: 0.38, speed: 158 },
      { num: 4, name: 'BOULDER', role: 'DF', trait: 'TACKLER', ax: 0.17, ay: 0.16, speed: 156 },
      { num: 6, name: 'FERN', role: 'MF', trait: 'PLAYMAKER', ax: 0.44, ay: 0.72, speed: 172 },
      { num: 8, name: 'BRAMBLE', role: 'MF', trait: 'ENGINE', captain: true, ax: 0.46, ay: 0.56, speed: 170 },
      { num: 15, name: 'HEATH', role: 'MF', trait: 'ENGINE', ax: 0.40, ay: 0.22, speed: 168 },
      { num: 7, name: 'THISTLE', role: 'MF', trait: 'PLAYMAKER', ax: 0.52, ay: 0.58, speed: 174 },
      { num: 9, name: 'FOX', role: 'FW', trait: 'CLINICAL', ax: 0.7, ay: 0.34, speed: 178 },
      { num: 10, name: 'EMBER', role: 'FW', trait: 'CLINICAL', ax: 0.72, ay: 0.68, speed: 180 },
    ],
    bench: [
      { num: 20, name: 'ASH', role: 'FW', trait: 'CLINICAL' },
      { num: 13, name: 'SEDGE', role: 'MF', trait: 'PLAYMAKER' },
      { num: 18, name: 'ROWAN', role: 'DF', trait: 'TACKLER' },
      { num: 14, name: 'LOAM', role: 'DF', trait: 'ENGINE' },
      { num: 22, name: 'FLINT', role: 'FW', trait: 'CLINICAL' },
      { num: 23, name: 'THORN', role: 'MF', trait: 'ENGINE' },
      { num: 24, name: 'GROVE', role: 'FW', trait: 'CLINICAL' },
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
  { name: 'SIGNAL FC', short: 'SIG', played: 9, won: 3, drawn: 3, lost: 3, gf: 12, ga: 12 },
  { name: 'ANCHOR UTD', short: 'ANC', played: 9, won: 2, drawn: 2, lost: 5, gf: 9, ga: 15 },
];

export function leaguePoints(row) {
  return row.won * 3 + row.drawn + (row.bonus ?? 0); // bonus: a shootout won after a draw
}

// The five shapes a side can take. Each is a set of anchor shifts
// (fractions of pitch length and width) over the base 4-4-2 rows above:
// 4-3-3 pushes CURRENT up as a third forward and splits the front line
// wide; 3-5-2 steps REEF out of the back line into a five-man midfield.
// Same eleven men, three different teams — T cycles the home shape, and
// TERRACE pick theirs before kick-off and can change it at half time.
export const FORMATIONS = [
  { name: '4-4-2', shift: {} },
  {
    name: '4-3-3',
    shift: {
      5: [-0.03, 0.02], 6: [-0.03, -0.05], 7: [-0.03, -0.08],
      8: [0.16, 0.22], 9: [0.04, -0.16], 10: [0.06, -0.16],
    },
  },
  {
    name: '3-5-2',
    shift: {
      1: [0.02, 0.18], 2: [0.02, 0.12], 3: [0.02, 0.04], 4: [0.20, -0.10],
      5: [0.04, -0.06], 6: [0.02, 0.02], 7: [0.04, 0.04], 8: [0.06, -0.04],
      9: [0.05, -0.06], 10: [0.05, 0.06],
    },
  },
  {
    name: '4-2-3-1',
    shift: {
      5: [-0.06, 0.03], 6: [-0.06, -0.03], 7: [0.10, -0.10], 8: [0.12, 0.06],
      10: [-0.10, 0.02],
    },
  },
  {
    name: '5-3-2',
    shift: {
      1: [0.10, -0.04], 4: [0.10, 0.04], 5: [-0.14, 0.0], 6: [0.02, 0.08],
      7: [0.02, -0.08], 8: [0.04, 0.0],
    },
  },
];

// Tempo: the second tactical axis. It sets how far the whole shape
// shifts toward the ball (pull), how many men press the carrier, and
// how far out the side is willing to shoot from. Keys 1/2/3 set the
// home tempo; TERRACE draw theirs and raise it when chasing a game.
export const TEMPOS = [
  { name: 'CONTAIN', pull: 0.10, press: 1 },
  { name: 'BALANCED', pull: 0.16, press: 2 },
  { name: 'ALL-OUT ATTACK', pull: 0.24, press: 3 },
];

// Formation anchor of a player in pitch coordinates. The away team mirrors
// left-right; both teams shift their anchors toward the ball as it moves.
export function anchorOf(teamIdx, playerIdx, pitch, ballX, formationIdx = 0, tempoIdx = 1) {
  const team = TEAMS[teamIdx];
  const row = team.players[playerIdx];
  const shift = FORMATIONS[formationIdx]?.shift[playerIdx] ?? [0, 0];
  const pull = TEMPOS[tempoIdx]?.pull ?? 0.16;
  // The line's height is the tempo made visible: CONTAIN drops every
  // outfield anchor back toward its own goal, ALL-OUT pushes the whole
  // shape up. The keeper stays home.
  const linePush = playerIdx === 0 ? 0 : (tempoIdx - 1) * 0.045;
  const ax = row.ax + shift[0] + linePush + ((ballX - pitch.x0) / (pitch.x1 - pitch.x0) - 0.5) * pull;
  const x = teamIdx === 0
    ? pitch.x0 + ax * (pitch.x1 - pitch.x0)
    : pitch.x1 - ax * (pitch.x1 - pitch.x0);
  const y = pitch.y0 + (row.ay + shift[1]) * (pitch.y1 - pitch.y0);
  return { x, y };
}
