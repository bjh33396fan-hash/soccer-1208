[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/bjh33396fan-hash/soccer-1208/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/bjh33396fan-hash/soccer-1208/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

# FLOW CUP — shape the move, don't chase the ball

A rain-night 11-a-side football game for the [best soccer game bounty](https://make.fun/bounty/best-soccer-game-20261207-1600): MONSOON FC vs TERRACE ATHLETIC, two halves to 90:00, full time decides it.

- **FLOW:** completed passes build FLOW (0–100); FLOW makes shots rise and hit harder. Lose the ball and FLOW resets — organise the move, don't chase the ball.
- **Stamina:** sprinting drains stamina, jogging restores it; a tired player runs slower in the last ten minutes.
- **Feel:** a pass travels down a visible lane, a shot rises with its shadow shrinking on the grass, the crowd waves and the GOAL! banner goes up when the ball crosses the line.
- **Complete match:** pitch, two goals, two full teams of 11 (22 named players on the pitch, 32 with the benches, each with number, role and speed), ball, scoreboard, clock, throw-ins, goal kicks, saves, tackles, half time and full time.
- **On screen as you play:** a card for the man on the ball (his passes, shots, stamina and FLOW) and a live commentary line naming the moment.
- **A league around the match:** benches of five named substitutes per side, and a six-team FLOW CUP league table on the result card with tonight's score applied to the standings, next to per-team passes, shots, tackles, saves and FLOW peaks, the scorers with their minutes and a FLOW-by-minute momentum graph.

## Play

Open `game/index.html` in desktop Chrome (or `node serve.ts`, then http://localhost:8080).

- WASD / Arrow keys — move (the gold-ringed player)
- J or click — pass to a teammate
- K — shoot (stronger with FLOW)
- Shift — sprint (spends stamina)
- P — pause · R — play again at full time · Enter — kick off

## Files

- `game/src/config.js` — pitch, clock, stamina and FLOW tuning
- `game/src/teams.js` — the league as data tables (two squads of 11, benches of 5, the six-team league table)
- `game/src/state.js` — match state and kickoff
- `game/src/physics.js` — ball, goals, saves, tackles, restarts
- `game/src/ai.js` — teammates, pressing, keeper, demo driver
- `game/src/input.js` — keyboard and mouse
- `game/src/render.js` — pitch, kits, ball, scoreboard, banners
- `game/src/crowd.js` — terraced stands and the goal wave
- `game/src/audio.js` — synthesised whistle, kick and crowd
- `game/src/shots.js` — the four screenshot states
- `game/src/main.js` — the main loop and phases
- `main.ts` — the entrypoint: copies game/ and screenshots/, writes dossier.json
