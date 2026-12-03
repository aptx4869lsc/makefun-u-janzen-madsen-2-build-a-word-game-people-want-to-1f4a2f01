// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 72,
  height: 24,
  speed: 560,
  color: '#4dd2ff',
};

export const BLOCK = {
  size: 34,
  minSpeed: 150,
  maxSpeed: 420,
  color: '#ff5470',
};

export const COIN = {
  radius: 12,
  speed: 180,
  color: '#ffd166',
};

export const POOL_SIZE = 24;

export const LIVES = 3;

export const LEVEL = {
  start: 1,
  max: 12,
  blocksPerLevel: 6,
};

export const PALETTE = {
  background: '#11141b',
  field: '#1b2130',
  ground: '#2a3346',
  text: '#e8edf7',
  dim: '#8b95a8',
};

export const FONT = '16px system-ui, sans-serif';
