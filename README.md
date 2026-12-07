# Rooftop Strikers

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/avisii1680769-cell/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/avisii1680769-cell/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Above the traffic, under the lights: captain the **Amber Arrows** against **Teal Tide** in an original 5-a-side arcade soccer game. Two-minute matches, directional passes, supporting runs, pressing, sprint stamina, rising shots, diving keepers, bouncing crowds and synthesised stadium sound. Everything is drawn in code. No libraries, media assets or network services.

## Run it

With Node 22.18 or newer: `node serve.ts`, then open `http://localhost:8765`. Any static server serving `game/` works. No install or build step is needed to play.

- **Enter / click:** start; **WASD / arrows:** move; **Shift:** sprint.
- **Mouse:** aim; **hold left click:** charge, release to shoot. **Space:** quick shot toward the right goal.
- **X / right click:** pass toward aim, selecting the receiving runner. Press against a rival to tackle.
- **P / Esc:** pause; **H:** help; **M:** mute; **R:** restart.

Build the deliverable: `MAKEFUN_OUTPUT_DIR=out node main.ts`.

`shots.json` lists reproducible presentation states. Play without a query for a normal match. The 3 screenshots are direct browser captures, never composites.

MIT licensed. Original procedural art, team names and WebAudio sound synthesis.

## Verification

With the server running on 127.0.0.1:8765 and Python Playwright installed, run `python tests/playtest.py`. It exercises real Chromium keyboard/mouse controls, passing and receiving, charging and shooting, scoring/cheering/kickoff, keepers, tackles, pause/help/mute, a full match and restart, and captures the three JPEGs at 1200×800. Physics scenarios arrange normal match objects; they do not bypass match logic. Screenshot query states are frozen presentation fixtures, separate from the full-match test. Results are in `artifacts/playtest.json`.
