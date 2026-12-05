// Every tuning number, colour and layout rect in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The letter grid: 6 columns by 6 rows of tiles on the left of the screen. */
export const GRID = {
  cols: 6,
  rows: 6,
  tile: 76,
  gap: 8,
  x: 40,
  y: 112,
};

/** The side panel on the right: the current word, the feedback, the buttons, the history. */
export const PANEL = { x: 576, y: 112, width: 664, height: 548 };

/** Clickable buttons inside the side panel (SUBMIT and CLEAR). */
export const BUTTONS = {
  submit: { x: 608, y: 330, width: 280, height: 64 },
  clear: { x: 920, y: 330, width: 280, height: 64 },
};

/** The game's goal and its budget: reach the target score before the words run out. */
export const TARGET_SCORE = 220;
export const MAX_WORDS = 12;
export const MIN_WORD_LEN = 3;

/** A word's score is the sum of its letter points plus this bonus per letter. */
export const LENGTH_BONUS = 2;

/** Using a tile flipped by the previous word multiplies the whole word by this. */
export const CHAIN_MULTIPLIER = 2;

/** A gold tile's letter points are doubled. */
export const GOLD_MULTIPLIER = 2;

/**
 * How often each letter is dealt onto a tile, by English frequency. The weights are
 * relative; they are normalised when a letter is drawn.
 */
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2,
  K: 8, L: 40, M: 24, N: 67, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91,
  U: 28, V: 10, W: 24, X: 2, Y: 20, Z: 1,
};

export const PALETTE = {
  backdrop: '#14161d',
  field: '#1b1e28',
  panel: '#232733',
  panelEdge: '#39415a',
  tile: '#f4ead8',
  tileBack: '#c9d8e8',
  tileSelected: '#2fb3a3',
  tileFlipped: '#f08c2e',
  tileGold: '#e8b93c',
  text: '#f2f0e9',
  darkText: '#232733',
  muted: '#9aa3b5',
  accent: '#2fb3a3',
  warn: '#f08c2e',
  bad: '#e5534b',
  good: '#7bc96f',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'flipword.best';
