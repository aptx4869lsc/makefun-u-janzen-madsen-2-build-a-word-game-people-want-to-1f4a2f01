// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
};

export function createInput(target = window) {
  const held = { left: false, right: false };
  let queued = 0;

  function onKeyDown(event) {
    const dir = KEYMAP[event.code];
    if (dir) held[dir] = true;
    if (CONFIRM.has(event.code)) queued |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) queued |= ACTION_PAUSE;
    if (dir || CONFIRM.has(event.code) || PAUSE.has(event.code)) event.preventDefault();
  }

  function onKeyUp(event) {
    const dir = KEYMAP[event.code];
    if (dir) held[dir] = false;
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    direction() {
      return (held.right ? 1 : 0) - (held.left ? 1 : 0);
    },
    takeActions() {
      const value = queued;
      queued = 0;
      return value;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
