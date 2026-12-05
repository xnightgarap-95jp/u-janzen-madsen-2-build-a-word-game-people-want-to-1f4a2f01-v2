// The letter grid and the flip: the board's state, with no drawing and no browser
// in it. Every tile carries two letters, a front and a back. Spelling a word flips
// its tiles, so the word just played rewrites the letters the next word can use.
// A tile flipped by the previous word is a chain tile: using it doubles the next word.
import { GRID, LETTER_WEIGHTS } from './config.js';
import { isPrefix, isWord } from './words.js';
import { weightedPick } from './random.js';

export const NEIGHBOURS = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

/** Deal one letter, weighted by English frequency. */
export function dealLetter(random) {
  return weightedPick(random, LETTER_WEIGHTS);
}

function makeTile(random) {
  const front = dealLetter(random);
  let back = dealLetter(random);
  while (back === front) back = dealLetter(random);
  return { front, back, flipped: false, justFlipped: false, gold: false };
}

export function createBoard(random) {
  const tiles = [];
  for (let index = 0; index < GRID.cols * GRID.rows; index += 1) tiles.push(makeTile(random));
  const board = { tiles, goldIndex: -1 };
  pickGold(board, random);
  return board;
}

/** The row and column of a tile index. */
export function tileRowCol(index) {
  return { row: Math.floor(index / GRID.cols), col: index % GRID.cols };
}

/** The tile index at a board position, or -1 when the point is on no tile. */
export function tileAt(x, y) {
  const col = Math.floor((x - GRID.x) / (GRID.tile + GRID.gap));
  const row = Math.floor((y - GRID.y) / (GRID.tile + GRID.gap));
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return -1;
  const withinX = x - GRID.x - col * (GRID.tile + GRID.gap);
  const withinY = y - GRID.y - row * (GRID.tile + GRID.gap);
  if (withinX > GRID.tile || withinY > GRID.tile) return -1;
  return row * GRID.cols + col;
}

/** True when two tile indexes touch, including diagonally. */
export function adjacent(a, b) {
  const first = tileRowCol(a);
  const second = tileRowCol(b);
  return Math.abs(first.row - second.row) <= 1 && Math.abs(first.col - second.col) <= 1 && a !== b;
}

/** The word the tiles at `path` spell, front letters only. */
export function pathWord(board, path) {
  return path.map((index) => board.tiles[index].front).join('');
}

/** Move the gold star to a fresh tile that is not already gold. */
export function pickGold(board, random) {
  if (board.goldIndex >= 0) board.tiles[board.goldIndex].gold = false;
  board.goldIndex = Math.floor(random() * board.tiles.length);
  board.tiles[board.goldIndex].gold = true;
}

/**
 * Flip the tiles at `path`: each tile's front and back letters swap, the tile is
 * marked as flipped by this word (a chain tile for the next word) and highlighted
 * as just flipped. The previous word's chain tiles stop being chain tiles.
 */
export function flipTiles(board, path) {
  for (const tile of board.tiles) {
    tile.flipped = false;
    tile.justFlipped = false;
  }
  for (const index of path) {
    const tile = board.tiles[index];
    const front = tile.front;
    tile.front = tile.back;
    tile.back = front;
    tile.flipped = true;
    tile.justFlipped = true;
  }
}

/** Deal fresh back letters for every tile (used when the board holds no word). */
export function refreshBacks(board, random) {
  for (const tile of board.tiles) {
    let back = dealLetter(random);
    while (back === tile.front) back = dealLetter(random);
    tile.back = back;
    tile.flipped = false;
    tile.justFlipped = false;
  }
}

/**
 * Depth-first search for a playable word on the board: a path of 3 to 6 adjacent
 * tiles whose front letters spell a listed word. Prefers the longest word it can
 * find, and among those the one using the most chain or gold tiles. Returns the
 * path, or null when the board holds no word at all.
 */
export function findWordPath(board, maxLen = 6) {
  let best = null;
  let bestScore = -1;
  const used = new Array(board.tiles.length).fill(false);
  const path = [];

  function scorePath(candidate) {
    let value = candidate.length * 10;
    for (const index of candidate) {
      if (board.tiles[index].flipped) value += 5;
      if (board.tiles[index].gold) value += 5;
    }
    return value;
  }

  function search(index) {
    path.push(index);
    used[index] = true;
    const word = pathWord(board, path);
    if (path.length >= 3 && isWord(word)) {
      const value = scorePath(path);
      if (value > bestScore) {
        bestScore = value;
        best = path.slice();
      }
    }
    if (path.length < maxLen && (path.length < 2 || isPrefix(word))) {
      const { row, col } = tileRowCol(index);
      for (const [dr, dc] of NEIGHBOURS) {
        const nextRow = row + dr;
        const nextCol = col + dc;
        if (nextRow < 0 || nextRow >= GRID.rows || nextCol < 0 || nextCol >= GRID.cols) continue;
        const next = nextRow * GRID.cols + nextCol;
        if (!used[next]) search(next);
      }
    }
    path.pop();
    used[index] = false;
  }

  for (let start = 0; start < board.tiles.length; start += 1) search(start);
  return best;
}

/** True when at least one listed word can be spelled on the board right now. */
export function hasWord(board) {
  return findWordPath(board) !== null;
}
