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

export function stageShot(shot, seed, random) {
  const world = createWorld(random, { best: 0 });
  if (shot === 'start') return world;
  const steps = Math.round((shot === 'play' ? PLAY_SECONDS : END_LIMIT_SECONDS) / STEP);
  for (let i = 0; i < steps; i++) {
    const dir = autopilot(world);
    world = world.step(STEP, dir);
    if (world.events & EVENT_OVER) break;
  }
  return world;
}

function autopilot(world) {
  const px = world.player.x;
  let target = px;
  let danger = 0;
  for (const item of world.items) {
    if (item.kind === KIND_BLOCK && item.y < FIELD.groundY - 120) {
      const dx = item.x - px;
      if (Math.abs(dx) < 90) danger = dx < 0 ? -1 : 1;
    }
    if (item.kind === 1 && item.y > FIELD.groundY - 200) target = item.x;
  }
  if (danger) return danger;
  const dx = target - px;
  return Math.abs(dx) < 20 ? 0 : dx < 0 ? -1 : 1;
}
