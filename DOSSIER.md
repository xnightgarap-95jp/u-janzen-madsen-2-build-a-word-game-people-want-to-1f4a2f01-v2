# DOSSIER — Flipword (v2 rebuild)

Bounty: `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`
("Build a Word Game People Want to Play", $100, paid zone top 10)
Repo (to create): `xnightgarap-95jp/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-v2`
Handle: `@zeee-fc-airdrop` · GitHub: `xnightgarap-95jp` ·
payout wallet (burner): `98RLuBhSq2ELyiK65tVwjD9fpZXvR9Jhv2N5BRiPJqKb`

## The twist

Every tile on the 6x6 board carries TWO letters: a big front letter and a
small back letter in its corner (`→X`). Spell a word and its tiles **FLIP**
to their back letters — the word you just played rewrites the board your next
word must come from. Use a tile flipped by the previous word and your word
scores **CHAIN x2**. Gold ★ letters score double. The twist is the core
mechanic, visible in every screenshot: orange just-flipped tiles, the
`→letter` on every tile, the CHAIN x2 badge, and feedback that names the flip
after every scored word.

## How to play

1. Click tiles that touch (including diagonally) to spell a word of 3+ letters.
2. Press Enter or click SUBMIT. A listed word scores, flips its tiles and
   spends one of 12 words; an unlisted word is refused with the reason shown.
3. Reach **220 points in 12 words** to win. Run out of words first and the
   game ends. If the board holds no word after a flip, its back letters
   refresh. Controls: mouse to pick tiles, Enter submits, Bksp clears,
   P pauses, Space starts or plays again.

## Why v1 lost, and what v2 changes (parent diagnosis)

v1 LETTERFALL (catch falling letters, spell words, +8 chain bonus for
same-letter chains) finished round 1 at rank 5014/5671: its twist was only a
score tweak on a familiar catch-and-spell loop, and it was invisible while
playing. v2 makes the twist the mechanic itself — spelling a word physically
rewrites the board — and shows it on the cover, in play, and in the feedback
after every move. Nothing was read from the v1 folder; v2 was built fresh
from the kit docs + starter only.

## Verification (all done by the builder, parent to re-verify)

- Logic sim (Node, 20 seeds): autopilot wins in 6-8 words (avg 7.2 of 12);
  `findWordPath` prefix bug found and fixed; selection/adjacency unit checks pass.
- Interactive play (headless Chrome via CDP): title -> click starts game;
  FEEDS clicked + submitted -> "FEEDS +20 — those tiles FLIPPED to their
  back letters."; invalid XHI -> "XHI — Not in the word list — try another
  path." 0 console errors.
- Screenshots: 4 real renders, 1280x720 JPEG, all < 256 KiB, 0 console
  errors, 0 external requests (11 local requests only). 3 repeat takes of
  the play shot are byte-identical.
- Determinism: `main.ts` run twice -> identical dossier.json.
- Secrets: grep clean (the only hits are ordinary English words inside the
  packed word-list blob; the burner wallet address appears only in
  `.makefun/owner.json`, by design).
- README carries all 3 live make.fun badge lines + the bounty link.
- Word list: 1,479 most frequent English words of 3-6 letters, one packed
  blob line; 21 crude/adult words removed from the source list.

## Hashes

- dossier.json (2 runs): `fb2adfc04bfad4b8ef52b2f449c4eb4033332d0cc5c5aa88d97ef1d5eb4d891f`
  (499,689 bytes, under the 1.5 MiB cap)
- 1-start.jpg: `d9f3c8219394bca708c01018e09521f6893eb8d8593d1cd0d3b9e51f69d7a1ab`
- 2-play.jpg: `b2236d10056abab119797bb647cc59eeb0d1044b49ab65edeec42867be4376bf`
- 3-flip.jpg: `8fb8c9cd1ecee93cd0a5da7a50c230459227c7478a05f3963e8cdc83ca7bdc6a`
- 4-end.jpg: `0c7830f9cd8ae77cc968db22b481c33aa443b989f07b14757285bb19352c5271`

## Kit check (run 5 Dec 2026 ~07:44 WIB, commit 5d3b756)

`node cli/makefun.mjs check --kit . --repo <entry>` (no transcripts yet —
the parent bundles them):

- PASS: competition_open, snapshot (22 files, 450,052 bytes), license_osi
  (MIT), entrypoint (main.ts, node22).
- FAIL: transcripts_present only — no transcripts were given to check.
  The parent bundles this builder session + its own session and re-runs
  check with --transcripts.
- At submission (parent's steps): repo_public, repo_owner (claim file
  `.makefun/owner.json` with the burner wallet is committed), 
  repo_created_after_open, commit_in_repo, duplicate_snapshot — all to be
  satisfied when the parent creates the GitHub repo and uploads this commit.

## What the parent still has to do (NOT done by this builder)

1. Create GitHub repo `xnightgarap-95jp/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-v2`
   (after the 2026-12-02 opening) and upload this commit's files; verify
   every file byte-identical vs local.
2. Bundle this session + the parent session (+ usage rows) and re-run kit
   check with --transcripts until 0 failed.
3. Submit via CLI before the round-2 cutoff (5 Dec 2026 18:53 WIB) and the
   deadline (6 Dec 2026 20:00 UTC / 7 Dec 03:00 WIB). Do NOT resubmit if the
   entry lands in the paid zone.
