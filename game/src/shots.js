// The screenshot scenes behind ?shot=start|play|flip|end. Each one plays the real
// rules forward from a fresh game for a fixed number of words, steered by the same
// word search a player uses (findWordPath), so the frame is what a short game really
// looks like and the same seed always gives the same frame.
import { PHASE_OVER, PHASE_PLAY } from './rules.js';
import { findWordPath } from './board.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Play `count` words with the autopilot and return how many it managed. It stops
 * early when the game ends or the board holds no word.
 */
function playWords(game, count) {
  let played = 0;
  for (let i = 0; i < count; i += 1) {
    if (game.phase !== PHASE_PLAY) break;
    if (!game.autoPlayWord()) break;
    played += 1;
  }
  return played;
}

/**
 * Set `game` to the named scene (start, play, flip or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  game.reset();
  if (name !== 'play' && name !== 'flip' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Three words played, then a fourth word picked but not yet submitted: the
    // frame shows the current word, the feedback and the flipped tiles so far.
    playWords(game, 3);
    const path = findWordPath(game.board);
    if (path !== null) game.selection = path.slice();
    return { screen: SCREEN_PLAY, best: game.score };
  }
  if (name === 'flip') {
    // Four words played: the frame shows the just-flipped tiles in orange, the
    // CHAIN x2 badge and the feedback naming the flip.
    playWords(game, 4);
    return { screen: SCREEN_PLAY, best: game.score };
  }
  // end: keep playing until the game ends (target reached or words run out).
  playWords(game, 12);
  const over = game.phase === PHASE_OVER;
  if (!over) {
    // The autopilot found no more words: spend the remaining words on the best
    // path it can still find, then force the end by playing it out.
    while (game.phase === PHASE_PLAY) {
      const path = findWordPath(game.board);
      if (path === null) break;
      game.selection = path.slice();
      game.submitWord();
    }
  }
  return { screen: over || game.phase === PHASE_OVER ? SCREEN_OVER : SCREEN_PLAY, best: game.score };
}

/** A one-line summary of the staged scene, for the shot log. */
export function shotSummary(name, game) {
  return `${name}: score ${game.score}, ${game.wordsPlayed} words, best ${game.bestWord ? `${game.bestWord.word} +${game.bestWord.points}` : 'none'}, phase ${game.phase}`;
}
