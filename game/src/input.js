// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

const KEYMAP = new Map();
for (const code of LEFT) KEYMAP.set(code, -1);
for (const code of RIGHT) KEYMAP.set(code, 1);

export function createInput(target) {
  const state = { direction: 0, actions: 0 };
  const down = new Set();

  function onKeyDown(event) {
    if (event.repeat) return;
    down.add(event.code);
    if (CONFIRM.has(event.code)) state.actions |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) state.actions |= ACTION_PAUSE;
    if (event.code === 'Space' || event.code === 'ArrowLeft' || event.code === 'ArrowRight') event.preventDefault();
  }
  function onKeyUp(event) {
    down.delete(event.code);
  }
  function onPointerMove(event) {
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    state.direction = x < 560 ? -1 : x > 720 ? 1 : 0;
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointerMove);

  return {
    state,
    takeActions() {
      const actions = state.actions;
      state.actions = 0;
      return actions;
    },
    direction() {
      let dir = 0;
      for (const code of down) {
        const v = KEYMAP.get(code);
        if (v) dir += v;
      }
      return dir;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('pointermove', onPointerMove);
    },
  };
}
