// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 72,
  height: 24,
  speed: 560,
  color: '#5ad1ff',
};

export const BLOCK = {
  size: 34,
  minSpeed: 180,
  maxSpeed: 420,
  spawnInterval: 0.55,
  color: '#ff5d73',
};

export const COIN = {
  radius: 12,
  speed: 260,
  spawnInterval: 1.1,
  color: '#ffd166',
};

export const LIVES = 3;
export const LEVEL = { start: 1, stepEvery: 10, speedScale: 0.12 };

export const POOL_SIZE = 64;

export const PALETTE = {
  bg: '#11141b',
  field: '#1b2030',
  ground: '#2a3350',
  text: '#e8ecff',
  dim: '#8b93b8',
};

export const FONT = 'bold 28px system-ui, sans-serif';
