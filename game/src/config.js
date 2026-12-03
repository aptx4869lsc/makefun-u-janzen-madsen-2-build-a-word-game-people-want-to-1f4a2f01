// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 72,
  height: 24,
  speed: 560,
  color: '#4ade80',
};

export const BLOCK = {
  size: 44,
  speed: 260,
  color: '#ef4444',
  spawnEvery: 0.9,
};

export const COIN = {
  radius: 14,
  speed: 220,
  color: '#fbbf24',
  spawnEvery: 1.6,
};

export const LIVES = 3;
export const LEVEL = { every: 10, speedUp: 1.12 };
export const BEST_KEY = 'blockdodger.best';

export const PALETTE = {
  bg: '#11141b',
  ground: '#1e2430',
  text: '#e5e7eb',
  accent: '#38bdf8',
};

export const FONT = '16px system-ui, sans-serif';

export const POOL_SIZE = 64;
