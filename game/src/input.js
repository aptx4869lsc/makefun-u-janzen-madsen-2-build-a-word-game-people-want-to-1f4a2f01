// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  const state = { dir: 0, actions: 0 };

  function onKeyDown(event) {
    if (LEFT.has(event.code)) state.dir = -1;
    else if (RIGHT.has(event.code)) state.dir = 1;
    if (CONFIRM.has(event.code)) state.actions |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) state.actions |= ACTION_PAUSE;
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
  }

  function onKeyUp(event) {
    if (LEFT.has(event.code) && state.dir === -1) state.dir = 0;
    if (RIGHT.has(event.code) && state.dir === 1) state.dir = 0;
  }

  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = FIELD.width / rect.width;
    const x = (event.clientX - rect.left) * scale;
    state.dir = x < FIELD.width / 2 ? -1 : 1;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerdown', onPointer);

  return {
    state,
    takeActions() {
      const actions = state.actions;
      state.actions = 0;
      return actions;
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('pointerdown', onPointer);
    },
  };
}
