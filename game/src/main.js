// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between four screens: title, play, paused
// and game over.
//
// ?seed=N fixes the board. ?shot=start|play|flip|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, PHASE_OVER } from './rules.js';
import { ACTION_CLEAR, ACTION_CONFIRM, ACTION_PAUSE, ACTION_SUBMIT, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each scored word.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.reset();
    screen = SCREEN_PLAY;
    announce('Playing. Reach 220 points in 12 words. Every word flips its tiles.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
    announce(game.won ? `You win. Score ${game.score}. Best ${best}.` : `Out of words. Score ${game.score}. Best ${best}.`);
  }

  function handleInput() {
    const actions = input.takeActions();
    const pointer = input.takePointer();
    if (pointer !== null) {
      if (pointer.tile !== undefined && screen === SCREEN_PLAY) game.selectTile(pointer.tile);
      else if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
    }
    if (actions & ACTION_SUBMIT && screen === SCREEN_PLAY) {
      const before = game.wordsPlayed;
      if (game.submitWord() && game.wordsPlayed !== before) {
        announce(game.feedback);
        if (game.phase === PHASE_OVER) endGame();
      } else {
        announce(game.feedback);
      }
    }
    if (actions & ACTION_CLEAR && screen === SCREEN_PLAY) game.clearSelection();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_CONFIRM && screen === SCREEN_PLAY) {
      const before = game.wordsPlayed;
      if (game.submitWord() && game.wordsPlayed !== before) {
        announce(game.feedback);
        if (game.phase === PHASE_OVER) endGame();
      }
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function frame() {
    requestAnimationFrame(frame);
    handleInput();
    renderer.draw(game, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the board sit unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Flipword. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
