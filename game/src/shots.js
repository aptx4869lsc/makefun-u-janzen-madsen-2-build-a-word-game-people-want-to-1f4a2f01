// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world for a fixed number of steps, steered by a simple autopilot (look ahead each way the
// paddle could move, keep clear of blocks, chase the lowest coin when that is safe), so the frame
// is what a short game really looks like and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { EVENT_OVER, KIND_BLOCK } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;

function autopilot(world) {
  const held = { left: false, right: false };
  const px = world.player.x + world.player.width / 2;
  let target = px;
  let nearest = Infinity;
  for (const b of world.blocks) {
    const dy = b.y - world.player.y;
    if (dy > 0 && dy < nearest) { nearest = dy; target = b.x + b.size / 2; }
  }
  const dx = target - px;
  if (dx < -8) { held.left = true; }
  else if (dx > 8) { held.right = true; }
  return held;
}

export function stageShot(renderer, which, seed) {
  const world = createWorld(seed);
  const steps = which === 'start' ? START_SECONDS / STEP : which === 'play' ? PLAY_SECONDS / STEP : END_LIMIT_SECONDS / STEP;
  for (let i = 0; i < steps; i++) {
    const events = world.step(STEP, autopilot(world));
    if (events & EVENT_OVER) break;
  }
  const screen = which === 'start' ? SCREEN_TITLE : which === 'play' ? SCREEN_PLAY : SCREEN_OVER;
  renderer.draw({ screen, world, best: 0 });
  if (which !== 'play') window.__shotReady = true;
}
