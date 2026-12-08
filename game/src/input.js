// ROLE: keyboard and mouse intent. Keys move, J or click passes, K shoots,
// Shift sprints, T changes the home formation, 1/2/3 set the home tempo,
// P pauses, R restarts at full time, Enter kicks off.
export function createInput() {
  const keys = new Set();
  const input = {
    move: { x: 0, y: 0 },
    sprint: false,
    passQueued: false,
    shootQueued: false,
    clickPass: null,
    formationQueued: false,
    tempoQueued: null,
    pauseQueued: false,
    restartQueued: false,
    startQueued: false,
    keys,
  };
  function updateMove() {
    let x = 0; let y = 0;
    if (keys.has('arrowleft') || keys.has('a')) x -= 1;
    if (keys.has('arrowright') || keys.has('d')) x += 1;
    if (keys.has('arrowup') || keys.has('w')) y -= 1;
    if (keys.has('arrowdown') || keys.has('s')) y += 1;
    input.move.x = x; input.move.y = y;
    input.sprint = keys.has('shift');
  }
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    keys.add(k);
    if (k === 'j') input.passQueued = true;
    if (k === 'k') input.shootQueued = true;
    if (k === 't') input.formationQueued = true;
    if (k === '1') input.tempoQueued = 0;
    if (k === '2') input.tempoQueued = 1;
    if (k === '3') input.tempoQueued = 2;
    if (k === 'p') input.pauseQueued = true;
    if (k === 'r') input.restartQueued = true;
    if (k === 'enter') input.startQueued = true;
    updateMove();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
    updateMove();
  });
  window.addEventListener('mousedown', (e) => {
    const rect = document.getElementById('game').getBoundingClientRect();
    input.clickPass = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  });
  return input;
}

// The best pass target in the direction of a click: the teammate nearest the
// click point, so a click says "get it to him".
export function teammateNear(state, x, y) {
  let best = null; let bestD = Infinity;
  for (const p of state.players) {
    if (p.team !== 0 || p === state.controlled || p.sentOff) continue;
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}
