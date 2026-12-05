// Drawing only: the game's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the
// backdrop colour. Flat rectangles and canvas text for the HUD, the grid and the
// panels. Every scene is drawn to fit inside its own box: the grid inside the
// field's left half, the word panel inside the right half, the title and end panels
// centred with room for every line they hold.
import { BUTTONS, FIELD, FONT, GRID, MAX_WORDS, PALETTE, PANEL, TARGET_SCORE } from './config.js';
import { PHASE_OVER, PHASE_PAUSED, PHASE_PLAY, PHASE_TITLE } from './rules.js';
import { tileRowCol } from './board.js';

export const SCREEN_TITLE = PHASE_TITLE;
export const SCREEN_PLAY = PHASE_PLAY;
export const SCREEN_PAUSED = PHASE_PAUSED;
export const SCREEN_OVER = PHASE_OVER;

const TILE_CENTER = GRID.tile / 2;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

/** Split text into lines that fit maxWidth at the current font. */
function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (context.measureText(next).width <= maxWidth || line === '') line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('SCORE ');
  const wordsLabel = cachedLabel('WORDS LEFT ');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function font(size, bold) {
    const key = `${bold ? '700 ' : ''}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    return fonts.get(key);
  }

  function text(value, x, y, size, color, align, bold) {
    context.font = font(size, bold);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function tileCentre(index) {
    const { row, col } = tileRowCol(index);
    return {
      x: GRID.x + col * (GRID.tile + GRID.gap) + TILE_CENTER,
      y: GRID.y + row * (GRID.tile + GRID.gap) + TILE_CENTER,
    };
  }

  /** A tile's background: its face colour, gold border and flip markers. */
  function drawTileBack(game, index) {
    const tile = game.board.tiles[index];
    const { row, col } = tileRowCol(index);
    const x = GRID.x + col * (GRID.tile + GRID.gap);
    const y = GRID.y + row * (GRID.tile + GRID.gap);
    const selected = game.selection.indexOf(index) >= 0;

    context.fillStyle = selected ? PALETTE.tileSelected : tile.justFlipped ? PALETTE.tileFlipped : PALETTE.tile;
    context.fillRect(x, y, GRID.tile, GRID.tile);
    if (tile.gold) {
      context.strokeStyle = PALETTE.tileGold;
      context.lineWidth = 4;
      context.strokeRect(x + 2, y + 2, GRID.tile - 4, GRID.tile - 4);
    }
    if (tile.flipped && !tile.justFlipped && !selected) {
      context.fillStyle = PALETTE.tileFlipped;
      context.fillRect(x, y, 12, 12);
    }
  }

  /** A tile's face: its front letter, its back letter and its markers, drawn over the path line. */
  function drawTileFace(game, index) {
    const tile = game.board.tiles[index];
    const { row, col } = tileRowCol(index);
    const x = GRID.x + col * (GRID.tile + GRID.gap);
    const y = GRID.y + row * (GRID.tile + GRID.gap);
    const selectedAt = game.selection.indexOf(index);
    const selected = selectedAt >= 0;

    const letterColor = selected ? PALETTE.text : PALETTE.darkText;
    text(tile.front, x + TILE_CENTER, y + 52, 40, letterColor, 'center', true);
    // The back letter, small in the corner: what this tile becomes when it flips.
    text(`→${tile.back}`, x + GRID.tile - 6, y + GRID.tile - 8, 16, selected ? PALETTE.text : PALETTE.muted, 'right');
    if (tile.gold) text('★', x + 8, y + 22, 18, PALETTE.tileGold, 'left', true);
    if (selected) text(String(selectedAt + 1), x + 8, y + 22, 16, PALETTE.text, 'left', true);
  }

  function drawSelectionPath(game) {
    if (game.selection.length < 2) return;
    context.strokeStyle = PALETTE.tileSelected;
    context.lineWidth = 5;
    context.lineJoin = 'round';
    context.beginPath();
    const first = tileCentre(game.selection[0]);
    context.moveTo(first.x, first.y);
    for (let i = 1; i < game.selection.length; i += 1) {
      const point = tileCentre(game.selection[i]);
      context.lineTo(point.x, point.y);
    }
    context.stroke();
  }

  function drawGrid(game) {
    // Backgrounds first, then the selection path, then the letters on top, so
    // the path line joins the picked tiles without ever striking through a letter.
    for (let index = 0; index < game.board.tiles.length; index += 1) drawTileBack(game, index);
    drawSelectionPath(game);
    for (let index = 0; index < game.board.tiles.length; index += 1) drawTileFace(game, index);
  }

  function drawHud(game) {
    context.textBaseline = 'top';
    text('FLIPWORD', 40, 52, 34, PALETTE.text, 'left', true);
    text(scoreLabel(game.score), 40, 84, 22, PALETTE.muted, 'left');
    text(` / ${TARGET_SCORE}`, 40 + context.measureText(scoreLabel(game.score)).width, 84, 22, PALETTE.muted, 'left');
    // Score progress bar under the score.
    const barX = 40;
    const barY = 92;
    const barW = 496;
    context.fillStyle = PALETTE.panel;
    context.fillRect(barX, barY, barW, 10);
    context.fillStyle = PALETTE.accent;
    context.fillRect(barX, barY, Math.min(1, game.score / TARGET_SCORE) * barW, 10);
    text(wordsLabel(game.wordsLeft), FIELD.width - 40, 52, 26, PALETTE.text, 'right', true);
    const chainReady = game.board.tiles.some((tile) => tile.flipped);
    if (chainReady && game.phase === PHASE_PLAY) {
      text('CHAIN x2 READY — use an orange tile', FIELD.width - 40, 84, 20, PALETTE.warn, 'right', true);
    }
  }

  function drawButton(rect, label, hint, active) {
    context.fillStyle = active ? PALETTE.accent : PALETTE.panel;
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.strokeRect(rect.x, rect.y, rect.width, rect.height);
    text(label, rect.x + rect.width / 2, rect.y + 38, 26, active ? PALETTE.text : PALETTE.muted, 'center', true);
    context.font = font(15, false);
    context.fillStyle = PALETTE.muted;
    context.textAlign = 'center';
    context.fillText(hint, rect.x + rect.width / 2, rect.y + rect.height - 10);
  }

  function drawSidePanel(game) {
    context.fillStyle = PALETTE.panel;
    context.fillRect(PANEL.x, PANEL.y, PANEL.width, PANEL.height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.strokeRect(PANEL.x, PANEL.y, PANEL.width, PANEL.height);

    const word = game.selectedWord();
    text('YOUR WORD', PANEL.x + 32, PANEL.y + 44, 20, PALETTE.muted, 'left', true);
    text(word === '' ? '—' : word, PANEL.x + 32, PANEL.y + 96, 48, PALETTE.text, 'left', true);

    // Feedback, wrapped to the panel's width so no line ever runs past its edge.
    context.font = font(21, false);
    const toneColor = game.feedbackTone === 'bad' ? PALETTE.bad : game.feedbackTone === 'good' ? PALETTE.good : PALETTE.text;
    const feedbackLines = wrapText(context, game.feedback, PANEL.width - 64);
    for (let i = 0; i < feedbackLines.length; i += 1) {
      text(feedbackLines[i], PANEL.x + 32, PANEL.y + 140 + i * 28, 21, toneColor, 'left');
    }

    drawButton(BUTTONS.submit, 'SUBMIT', 'Enter', game.selection.length >= 3);
    drawButton(BUTTONS.clear, 'CLEAR', 'Bksp', game.selection.length > 0);

    const legendY = BUTTONS.submit.y + BUTTONS.submit.height + 26;
    text('THE TWIST', PANEL.x + 32, legendY, 20, PALETTE.warn, 'left', true);
    context.font = font(19, false);
    const legend = [
      'Every word you spell FLIPS its tiles to their back letters.',
      'Your next word is built from what the last word left behind.',
      '★ Gold letters score double. Orange tiles: CHAIN x2 next word.',
    ];
    const legendLines = [];
    for (const line of legend) legendLines.push(...wrapText(context, line, PANEL.width - 64));
    for (let i = 0; i < legendLines.length; i += 1) {
      text(legendLines[i], PANEL.x + 32, legendY + 28 + i * 26, 19, PALETTE.muted, 'left');
    }

    const historyY = legendY + 28 + legendLines.length * 26 + 16;
    text('LAST WORDS', PANEL.x + 32, historyY, 18, PALETTE.muted, 'left', true);
    const shown = game.history.slice(0, 3);
    if (shown.length === 0) {
      text('No words yet — spell your first.', PANEL.x + 32, historyY + 28, 19, PALETTE.muted, 'left');
    } else {
      for (let i = 0; i < shown.length; i += 1) {
        const entry = shown[i];
        text(`${entry.word}  +${entry.points}${entry.chained ? '  CHAIN x2' : ''}`, PANEL.x + 32, historyY + 28 + i * 26, 19, PALETTE.text, 'left');
      }
    }
  }

  function drawBottomBar() {
    text('Click tiles that touch  ·  Enter submits  ·  Bksp clears  ·  P pauses', FIELD.width / 2, 682, 20, PALETTE.muted, 'center');
    text(`Reach ${TARGET_SCORE} points in ${MAX_WORDS} words — every word flips the board.`, FIELD.width / 2, 708, 20, PALETTE.muted, 'center');
  }

  function drawPanel(title, lines, prompt, accent, extra = 0) {
    const width = 880;
    const height = 120 + lines.length * 30 + 110 + extra;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.strokeRect(x, y, width, height);
    text(title, FIELD.width / 2, y + 72, 52, accent ?? PALETTE.text, 'center', true);
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 118 + i * 30, 21, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 36, 24, PALETTE.accent, 'center', true);
    return { x, y, width, height };
  }

  const TITLE_LINES = [
    'THE TWIST: spell a word and its tiles FLIP to their back letters.',
    'Your next word is built from what the last word left behind.',
    'Use an orange tile (flipped last turn) and your word scores CHAIN x2.',
    'Gold ★ letters score double. Reach 220 points in 12 words.',
    'Words need 3+ letters and must be in the word list.',
  ];

  function drawTitle(game, best) {
    context.fillStyle = PALETTE.field;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawGrid(game);
    // Dim the board behind the title panel so the rules stay the loudest thing.
    context.fillStyle = 'rgba(20, 22, 29, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const box = drawPanel('FLIPWORD', [
      'The word game where every word rewrites the board.',
      ...TITLE_LINES,
      '',
      'Click tiles that touch  ·  Enter submits  ·  Bksp clears  ·  P pauses',
    ], 'Press SPACE or click to play', PALETTE.accent, 190);
    // A three-tile demo of the flip, inside the title panel: CAT becomes ROP.
    const demoY = box.y + 372;
    const demoTiles = [['C', 'R'], ['A', 'O'], ['T', 'P']];
    const demoSize = 56;
    const demoGap = 12;
    const demoW = demoTiles.length * demoSize + (demoTiles.length - 1) * demoGap;
    let demoX = (FIELD.width - demoW) / 2;
    for (const [front, back] of demoTiles) {
      context.fillStyle = PALETTE.tile;
      context.fillRect(demoX, demoY, demoSize, demoSize);
      text(front, demoX + demoSize / 2, demoY + 40, 32, PALETTE.darkText, 'center', true);
      text(`→${back}`, demoX + demoSize - 4, demoY + demoSize - 6, 14, PALETTE.muted, 'right');
      demoX += demoSize + demoGap;
    }
    text('Example: spell CAT — its tiles flip to R O P.', FIELD.width / 2, demoY + demoSize + 26, 18, PALETTE.muted, 'center');
  }

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(game, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (screen === SCREEN_TITLE) {
      drawTitle(game, best);
      return;
    }
    context.fillStyle = PALETTE.field;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawGrid(game);
    drawHud(game);
    drawSidePanel(game);
    drawBottomBar();
    if (screen === SCREEN_PAUSED) {
      context.fillStyle = 'rgba(20, 22, 29, 0.72)';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel('PAUSED', ['The board waits for you.'], 'Press P to resume');
    } else if (screen === SCREEN_OVER) {
      context.fillStyle = 'rgba(20, 22, 29, 0.72)';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
      const lines = game.won
        ? [`You reached ${TARGET_SCORE} points in ${game.wordsPlayed} words.`, `Best word: ${game.bestWord.word}  +${game.bestWord.points}`, `Score ${game.score}  ·  Best ${best}`]
        : [`You scored ${game.score} of ${TARGET_SCORE} points in ${game.wordsPlayed} words.`, game.bestWord ? `Best word: ${game.bestWord.word}  +${game.bestWord.points}` : 'No word scored.', `Best ${best}`];
      drawPanel(game.won ? 'YOU WIN!' : 'OUT OF WORDS', lines, 'Press SPACE or click to play again', game.won ? PALETTE.good : PALETTE.text);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
