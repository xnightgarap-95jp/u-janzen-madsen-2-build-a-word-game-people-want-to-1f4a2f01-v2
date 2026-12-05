# Flipword — the word game where every word rewrites the board

![Flipword bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xnightgarap-95jp/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-v2/rank.svg)
![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xnightgarap-95jp/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-v2/reward.svg)

Entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — a fresh, original word game by [@zeee-fc-airdrop](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The twist

Every tile on the 6×6 board carries **two letters**: a big front letter and a
small back letter in its corner. Spell a word and its tiles **FLIP** to their
back letters — the word you just played rewrites the board your next word must
come from. Use a tile flipped by the previous word and your word scores
**CHAIN ×2**. Gold ★ letters score double.

## How to play

1. Click tiles that touch (including diagonally) to spell a word of 3+ letters.
2. Press **Enter** or click **SUBMIT** to play it. A word in the list scores,
   flips its tiles and spends one of your 12 words; a word not in the list is
   refused with the reason shown.
3. Reach **220 points in 12 words** to win. Run out of words first and the game
   ends. If the board holds no word after a flip, its back letters refresh.

Controls: mouse to pick tiles, **Enter** submits, **Bksp** clears,
**P** pauses, **Space** starts or plays again.

## Run it

No install, no network: serve `game/` with any static server and open
`index.html` in desktop Chrome.

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/index.html` — the page; `game/src/` — one file per job:
  `config.js` (tuning, colours, layout), `random.js` (seeded RNG),
  `words.js` (the packed word list, letter values), `board.js` (the grid and
  the flip), `rules.js` (score, chain, win and loss), `input.js` (keyboard and
  pointer), `render.js` (all drawing), `shots.js` (the staged screenshot
  scenes), `main.js` (boot and the game loop).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 4 real renders of the game: how-to-play, a round in
  progress, the flip right after a word scores, and the end of a round.
