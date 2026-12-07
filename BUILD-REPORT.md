# Rooftop Strikers build report

Repo: `/home/hatch/workspace/makefun/best-soccer-game-20261207-1600/repo`

Completed the existing game; no restart from the kit. Original Canvas art and WebAudio remain local and dependency-free. Revised `game/src/main.js`, `input.js`, `match.js`, and `ball.js`: immediate kickoff passes now reach their receiver, pressing requires continuous contact, dribbling over the goal line scores, inactive teammates recover stamina, mouse-button aim is respected, and pause/menu inputs cannot leak into a resumed match. Physics uses 120 Hz substeps. The manual-time test hook stops automatic simulation to avoid double stepping. Updated `serve.ts` and README to port 8765.

Created `tests/probe.py` (baseline reproduction), `tests/playtest.py` (full browser regression), `package.json`, `.gitignore`, this report and three screenshots. Generated verification logs remain local under ignored `artifacts/`; packaging remains under ignored `out/`.

## Browser verification

Real headless Chromium 159.0.8154.6, Python Playwright from `/home/hatch/workspace/scrapling/venv`, serving `game/` on `127.0.0.1:8765`. Server and browser needed execution outside the socket-restricted sandbox. The skill's bundled browser client was absent; the repository's Python client uses real keyboard/mouse events and the game's time-step hook.

35 checks pass: title/start, real-time clock, WASD/arrows, sprint/stamina/recovery, X and right-click passing and receiving, mouse charge and rising shot, Space shot, normal goal-line detection and score/banner/cheer/particles, active WebAudio graph, conceding-team kickoff, diving keeper parry, pressing/tackles, dribble goal, pause/input isolation, help/resume, mute/unmute, full 120-second simulation through full time, restart button and all screenshot fixtures. A complete passing/sprinting/shooting move also scores using only normal keyboard/mouse input and no state fixture. There are zero console/page errors and zero external network requests under the page's strict CSP. Tests arrange normal match objects for isolated physics scenarios; they do not call a goal function or bypass game logic. Full-match simulation uses the normal clock and AI.

All three images are direct, unedited Chromium JPEG screenshots at 1200×800. Each was opened and visually inspected; Pillow also verified JPEG integrity.

| File | Bytes | Contents |
| --- | ---: | --- |
| screenshots/1-start.jpg | 127840 | Full pitch, both goals, ten players, central ball, 0–0, 2:00 |
| screenshots/2-play.jpg | 142204 | 1–0, 1:14, goal banner, ball trail, diving keeper, crowd celebration |
| screenshots/3-end.jpg | 137077 | Full-time 3–1, 0:00, shots/passes/best moment, restart button |

## Packaging verification

Ran `MAKEFUN_OUTPUT_DIR=out node main.ts` twice and compared a snapshot of the first output with the second using `diff -r`: exit 0, no differences; all 16 files byte-identical. `artifacts/determinism.json` records SHA-256 values. `vendor/makefun-game.ts` is byte-identical to the kit copy. Game contains 13 file/directory entries and 32738 file bytes; no symlinks or external URL/network-code references. No screenshot exceeds 256 KiB.

Offline kit check used `--worktree` and unmodified copies of the original build, original guardian and current main session logs. Code authorship passed (598/613 counted lines, 97.5%), entrypoint authorship passed, revision gate passed, model usage pricing passed, license/entrypoint/snapshot/dossier size passed. Its only failure is `transcripts_run_record`: no bundled run record supplied to this loose-log check. The parent must bundle the actual sessions with the current kit and supply its real run metadata. No metadata or transcript was invented or edited. Full local result: `artifacts/local-check.json`. The competition has no local judge; this is not a claim of server-side acceptance.

## Exact session paths

Current main session:
`/home/hatch/.codex/sessions/2026/12/07/rollout-2026-12-07T16-17-28-01a2514b-bf1d-7940-9ec8-06f5e94ac825.jsonl`

Associated current runtime guardian session (automatically recorded by the harness):
`/home/hatch/.codex/sessions/2026/12/07/rollout-2026-12-07T16-17-31-01a2514b-cd21-7761-8e29-7da4f6023f2a.jsonl`

Original build and its guardian, needed alongside the follow-up to account for the existing source:
`/home/hatch/.codex/sessions/2026/12/07/rollout-2026-12-07T16-10-45-01a25145-9a0b-7660-96b3-8e88a0932d63.jsonl`
`/home/hatch/.codex/sessions/2026/12/07/rollout-2026-12-07T16-10-51-01a25145-b036-7092-bf7f-2ae9f989904d.jsonl`

Local repository initialized on main; deliverable will be one clean local commit. No remote repository created, no push, no submission, no login, no payment. Remaining parent work: bundle logs/run record and rerun the offline check before any publishing decision.
