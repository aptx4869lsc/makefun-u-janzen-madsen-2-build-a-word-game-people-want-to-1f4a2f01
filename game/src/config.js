// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 72,
  height: 24,
  speed: 560,
  color: '#4fd1c5',
};

export const BLOCK = {
  size: 34,
  minSpeed: 180,
  maxSpeed: 460,
  spawnInterval: 0.55,
  color: '#e05263',
};

export const COIN = {
  radius: 12,
  speed: 300,
  spawnInterval: 1.4,
  color: '#f6c177',
};

export const LIVES = 3;
export const LEVEL = { start: 1, max: 12 };
export const POOL_SIZE = 64;
export const FONT = '16px system-ui, sans-serif';
export const PALETTE = {
  bg: '#11141b',
  field: '#1b2130',
  ground: '#2a3346',
  text: '#e6edf3',
  dim: '#8b98a9',
};
