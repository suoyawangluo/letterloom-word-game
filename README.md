# Letterloom 🧵

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/suoyawangluo/letterloom-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/suoyawangluo/letterloom-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun ($100, program/v1).

## The game

**Letterloom** — weave words from a living grid. Trace a word through touching letters on a 5×5 board (up, down, sideways, diagonal, no tile twice), then weave it to score: 3 letters is 9 points, 6 letters is 46. Woven letters are replaced by fresh ones falling in, so the board never sits still.

**The twist — the thread:** every word you weave leaves a coloured thread on the board. Weave your next word *through the thread* and its points double. Chain the thread, don't let it go cold.

**90 seconds.** Reach 150 points to finish the tapestry. Shuffle (3×) and Hint are there when the board dries up.

## Play

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no network requests: every file the game loads lives under `game/`, and all sound is synthesised with WebAudio.

- **Click tiles** — trace · **Enter** — weave · **Esc** — clear · **S** — shuffle · **H** — hint

## How it is built

- `game/src/grid.js` — the 5×5 board: neighbours, paths, weaving, refill, word search
- `game/src/words.js` — the dictionary (common English words, 3–7 letters)
- `game/src/game.js` — the rules: scoring, thread combos, the 90-second round
- `game/src/render.js` — DOM rendering: grid, meters, woven-words log, overlays
- `game/src/input.js` — mouse and keyboard controls
- `game/src/audio.js` — synthesised blips and chords, no audio files
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=title|play|thread|end`)
- `game/src/random.js` — seeded randomness so a scene replays exactly
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` and writes `dossier.json`

## License

MIT — see [LICENSE](LICENSE).
