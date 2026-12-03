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
  Space: 'confirm', Enter: 'confirm',
  KeyP: 'pause', Escape: 'pause',
};

export function createInput(target) {
  const held = { left: false, right: false };
  const queued = { confirm: false, pause: false };

  function onKeyDown(event) {
    const action = KEYMAP[event.code];
    if (!action) return;
    event.preventDefault();
    if (action === 'left' || action === 'right') held[action] = true;
    else if (!held[action]) queued[action] = true;
  }

  function onKeyUp(event) {
    const action = KEYMAP[event.code];
    if (!action) return;
    if (action === 'left' || action === 'right') held[action] = false;
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    held,
    takeConfirm() { const v = queued.confirm; queued.confirm = false; return v; },
    takePause() { const v = queued.pause; queued.pause = false; return v; },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
