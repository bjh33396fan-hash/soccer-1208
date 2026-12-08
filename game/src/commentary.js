// ROLE: the commentary lines — five ways to say everything the match can
// do, drawn by the match's own seeded rng so a night never repeats itself.
// Templates carry {who}, {team}, {short}, {n}, {flow} and {score}; the
// caller fills the ones its moment knows.
export const LINES = {
  chain: [
    '{short} keep it moving — {n} passes strung together, FLOW {flow}.',
    '{short} are stroking it around — {n} passes, FLOW {flow} and rising.',
    'One touch, two touch — {short} string {n} passes together, FLOW {flow}.',
    'Patience, then precision — {short} build through {n} passes, FLOW {flow}.',
    'The ball does the running — {n} passes in the chain, FLOW {flow}.',
  ],
  shot: [
    '{who} shoots! FLOW {flow} behind the strike.',
    '{who} lets fly! FLOW {flow} in the strike.',
    '{who} hits it first time — FLOW {flow} behind the effort.',
    '{who} pulls the trigger — the whole move behind one strike, FLOW {flow}.',
    'A crack from {who}! FLOW {flow} was spent on that one.',
  ],
  goal: [
    '{team} score — the move was built, not chased. {score}.',
    '{team} find the net — built pass by pass, finished in one touch. {score}.',
    'It was coming — {team} score, and the terrace erupts. {score}.',
    '{team} score! The chain is cashed in at last. {score}.',
    'Built from the back, finished at the far post — {team} score. {score}.',
  ],
  save: [
    '{who} gets down to it — a save at full stretch.',
    '{who} flings himself across — saved, somehow.',
    '{who} reads it all the way — a strong pair of hands.',
    'Strong wrists from {who} — turned away at the last moment.',
    '{who} makes himself big and beats it out!',
  ],
  interception: [
    '{who} steps in and picks the pass off — the chain is broken.',
    '{who} reads it early and steps in — the chain is broken.',
    'Cut out by {who} — the move dies there.',
    '{who} was waiting for that pass all along — intercepted.',
    'The chain snaps on {who} — read like a book.',
  ],
  tackle: [
    '{who} wins it with a clean tackle — FLOW wiped out.',
    '{who} crunches in, fairly — FLOW gone.',
    'A proper tackle from {who} — the ball changes feet.',
    '{who} takes ball and momentum with one tackle.',
    'Timed to the inch by {who} — the move ends under his boot.',
  ],
  corner: [
    '{team} corner — swung into a crowded box.',
    '{team} win a corner — bodies up from the back.',
    'Corner to {team} — the big men come forward.',
    '{team} corner — the keeper starts shouting for his markers.',
    'Another corner for {team} — the pressure keeps coming in waves.',
  ],
  freekick: [
    'Foul in the final third — {team} free kick, the wall is set.',
    '{team} free kick in shooting range — the wall is set and jumping.',
    'A clumsy one, that — {team} free kick, 25 yards out.',
    'The referee jogs over — {team} free kick in a dangerous spot.',
    '{team} free kick — the taker puts the ball down like it matters.',
  ],
  offside: [
    '{who} strays offside — the flag is up, the move was for nothing.',
    'Offside, {who} — half a yard too eager.',
    'The flag kills it — {who} was beyond the second-last man.',
    '{who} went a heartbeat early — the flag was always coming.',
    'Beyond the line, {who} — the linesman did not hesitate.',
  ],
  penalty: [
    'Penalty! {team} have a spot kick — the box goes quiet.',
    'He points at the spot — {team} penalty!',
    'In the box there is only one decision: {team} penalty.',
    'The whistle, the point — {team} penalty, no argument survives it.',
    'Down in the area! {team} penalty — twelve yards for the lead.',
  ],
  knock: [
    '{who} is limping — that tackle left a mark.',
    '{who} takes a knock and hobbles on at reduced pace.',
    'A knock for {who}: the physio waves him on, slower now.',
    '{who} is feeling that one — every stride a half-pace short.',
    'The bandage goes on {who} — he plays on, gingerly.',
  ],
  woodwork: [
    'Off the woodwork! The frame saves them — the whole ground heard it.',
    'Clang — off the frame and back into play!',
    'An inch the other way and it is in. The post says no.',
    'The woodwork rattles — and so does everyone behind that goal.',
    'Kissed the frame and stayed out. The keeper exhales.',
  ],
};

// The tannoy: the ground talking to itself in the quiet spells —
// trains, tea and lost property, the street league off the pitch.
export const AMBIENT = [
  'The tannoy crackles: the 21:47 from platform two is running late. It always is.',
  'The tannoy: would the owner of a very wet bicycle please move it from the turnstile.',
  'The tannoy: tonight’s raffle is a signed umbrella. The draw is at full time.',
  'The tannoy: the tea hut is out of cups. Mugs from home are welcome.',
  'The tannoy: lost property holds one glove, one scarf, and somebody’s dignity.',
  'The tannoy: the north gate shuts ten minutes after the whistle. Mind the puddle.',
];

export function line(state, key, fill = {}) {
  const options = LINES[key];
  const raw = options[Math.floor(state.rng() * options.length)];
  return raw.replace(/\{(\w+)\}/g, (m, name) => (fill[name] ?? m));
}
