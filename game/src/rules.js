// The game's rules and state, with no drawing and no browser in it: the selected
// path, the word check, the score, the chain, the win and the loss, and the feedback
// the player reads after every move. A move is: pick adjacent tiles, submit a word,
// the word's tiles flip, and the next word must be found on the rewritten board.
import {
  CHAIN_MULTIPLIER, GOLD_MULTIPLIER, LENGTH_BONUS, MAX_WORDS, MIN_WORD_LEN, TARGET_SCORE,
} from './config.js';
import { adjacent, createBoard, findWordPath, flipTiles, hasWord, pathWord, pickGold, refreshBacks } from './board.js';
import { isWord, letterPoints } from './words.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_PAUSED = 'paused';
export const PHASE_OVER = 'over';

export const FEEDBACK = {
  tooShort: 'Too short — a word needs 3 letters or more.',
  notWord: 'Not in the word list — try another path.',
  notAdjacent: 'Tiles must touch — pick a neighbour of the last tile.',
};

/** Points for a word: letter points (gold letters doubled) plus a length bonus. */
export function wordPoints(board, path) {
  let sum = 0;
  for (const index of path) {
    const tile = board.tiles[index];
    sum += letterPoints(tile.front) * (tile.gold ? GOLD_MULTIPLIER : 1);
  }
  return sum + LENGTH_BONUS * path.length;
}

export function createGame(random) {
  const game = {
    random,
    board: createBoard(random),
    phase: PHASE_TITLE,
    score: 0,
    wordsLeft: MAX_WORDS,
    wordsPlayed: 0,
    selection: [],
    feedback: 'Pick tiles that touch to spell a word, then SUBMIT.',
    feedbackTone: 'info',
    history: [],
    bestWord: null,
    won: false,
    lastFlip: null,
  };

  function reset() {
    game.board = createBoard(random);
    game.phase = PHASE_PLAY;
    game.score = 0;
    game.wordsLeft = MAX_WORDS;
    game.wordsPlayed = 0;
    game.selection = [];
    game.feedback = 'Pick tiles that touch to spell a word, then SUBMIT.';
    game.feedbackTone = 'info';
    game.history = [];
    game.bestWord = null;
    game.won = false;
    game.lastFlip = null;
  }

  /** The word the current selection spells. */
  function selectedWord() {
    return pathWord(game.board, game.selection);
  }

  /**
   * Tap a tile: append it when it touches the last picked tile, step back to it
   * when it is already in the path, unpick the last tile when it is tapped again,
   * and ignore it otherwise (with a hint why).
   */
  function selectTile(index) {
    if (game.phase !== PHASE_PLAY || index < 0) return;
    const at = game.selection.indexOf(index);
    if (at >= 0) {
      if (at === game.selection.length - 1) game.selection.pop();
      else game.selection = game.selection.slice(0, at + 1);
      return;
    }
    if (game.selection.length === 0) {
      game.selection.push(index);
      return;
    }
    const last = game.selection[game.selection.length - 1];
    if (adjacent(last, index)) game.selection.push(index);
    else {
      game.feedback = FEEDBACK.notAdjacent;
      game.feedbackTone = 'bad';
    }
  }

  function clearSelection() {
    game.selection = [];
  }

  /**
   * Submit the selected word. A short or unlisted word is refused with a readable
   * reason and the tiles stay. A listed word scores, flips its tiles (rewriting
   * the board for the next word), doubles when it uses a chain tile, and spends
   * one of the remaining words. Reaching the target wins; running out of words
   * ends the game. When the flipped board holds no word, its back letters refresh.
   */
  function submitWord() {
    if (game.phase !== PHASE_PLAY) return false;
    const path = game.selection.slice();
    if (path.length < MIN_WORD_LEN) {
      game.feedback = FEEDBACK.tooShort;
      game.feedbackTone = 'bad';
      return false;
    }
    const word = pathWord(game.board, path);
    if (!isWord(word)) {
      game.feedback = `${word} — ${FEEDBACK.notWord}`;
      game.feedbackTone = 'bad';
      return false;
    }
    const chained = path.some((index) => game.board.tiles[index].flipped);
    let points = wordPoints(game.board, path);
    if (chained) points *= CHAIN_MULTIPLIER;
    game.score += points;
    game.wordsPlayed += 1;
    game.wordsLeft -= 1;
    flipTiles(game.board, path);
    game.lastFlip = { word, points, chained };
    if (game.bestWord === null || points > game.bestWord.points) game.bestWord = { word, points };
    game.history.unshift({ word, points, chained });
    if (game.history.length > 4) game.history.pop();
    game.selection = [];
    if (game.score >= TARGET_SCORE) {
      game.won = true;
      game.phase = PHASE_OVER;
      game.feedback = `${word} scores ${points} — target reached!`;
      game.feedbackTone = 'good';
      return true;
    }
    if (game.wordsLeft <= 0) {
      game.won = false;
      game.phase = PHASE_OVER;
      game.feedback = `${word} scores ${points} — out of words.`;
      game.feedbackTone = 'info';
      return true;
    }
    if (!hasWord(game.board)) {
      refreshBacks(game.board, random);
      pickGold(game.board, random);
      game.feedback = `${word} +${points}${chained ? ' CHAIN x2!' : ''} — no word left, the board refreshes!`;
    } else {
      pickGold(game.board, random);
      game.feedback = `${word} +${points}${chained ? ' — CHAIN x2!' : ''} — those tiles FLIPPED to their back letters.`;
    }
    game.feedbackTone = 'good';
    return true;
  }

  /** Let the autopilot play one word: find the best path and submit it. */
  function autoPlayWord() {
    const path = findWordPath(game.board);
    if (path === null) return false;
    game.selection = path.slice();
    return submitWord();
  }

  game.reset = reset;
  game.selectTile = selectTile;
  game.clearSelection = clearSelection;
  game.submitWord = submitWord;
  game.selectedWord = selectedWord;
  game.autoPlayWord = autoPlayWord;
  return game;
}
