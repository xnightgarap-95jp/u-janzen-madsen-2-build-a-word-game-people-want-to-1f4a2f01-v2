// Keyboard and pointer input. Clicking a tile picks it (or steps back along the
// path); clicking SUBMIT or CLEAR presses that button; Enter submits, Backspace
// clears, Space starts or restarts, P pauses. One-shot presses are queued as bit
// flags and taken once by the loop, so a press between two frames is never lost
// and never counted twice.
import { BUTTONS, FIELD } from './config.js';
import { tileAt } from './board.js';

export const ACTION_CONFIRM = 1;
export const ACTION_SUBMIT = 2;
export const ACTION_CLEAR = 4;
export const ACTION_PAUSE = 8;

const CONFIRM = new Set(['Space', 'Enter']);
const CLEAR = new Set(['Backspace', 'Escape']);
const PAUSE = new Set(['KeyP']);

function inRect(x, y, rect) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

export function createInput(canvas) {
  let actions = 0;
  let pointer = null;

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (CLEAR.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CLEAR;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });
  // A key released while the tab is hidden never sends keyup: nothing held here,
  // so there is nothing to let go of on blur.

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    const x = (event.clientX - rect.left - offsetX) / scale;
    const y = (event.clientY - rect.top - offsetY) / scale;
    pointer = { x, y };
    if (inRect(x, y, BUTTONS.submit)) actions |= ACTION_SUBMIT;
    else if (inRect(x, y, BUTTONS.clear)) actions |= ACTION_CLEAR;
    else {
      const tile = tileAt(x, y);
      // A press on empty space is just a press: the loop decides what it means
      // on the current screen (start on the title screen, nothing while playing).
      pointer = tile >= 0 ? { ...pointer, tile } : { x, y };
    }
  });

  return {
    /** The tile the pointer last pressed, if any, taken once. */
    takePointer() {
      const taken = pointer;
      pointer = null;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
