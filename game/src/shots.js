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

export function stageShot(renderer, shot, seed) {
  const world = createWorld(seed);
  if (shot === 'start') {
    renderer.draw({ screen: SCREEN_TITLE, world, best: 0 });
    return;
  }
  let screen = SCREEN_PLAY;
  const steps = Math.floor((shot === 'play' ? PLAY_SECONDS : END_LIMIT_SECONDS) / STEP);
  for (let i = 0; i < steps; i += 1) {
    const dir = autopilot(world);
    const events = world.step(dir, STEP);
    if (events & EVENT_OVER) { screen = SCREEN_OVER; break; }
  }
  renderer.draw({ screen, world, best: 0 });
}

function autopilot(world) {
  const px = world.player.x;
  let bestDir = 0;
  let bestScore = -Infinity;
  for (const dir of [-1, 0, 1]) {
    const nx = Math.max(36, Math.min(FIELD.width - 36, px + dir * PLAYER.speed * STEP));
    let score = -Math.abs(nx - px);
    for (const item of world.items) {
      if (item.kind !== KIND_BLOCK) continue;
      if (Math.abs(item.x - nx) < 50 && item.y > FIELD.groundY - 160) score -= 40;
    }
    const coin = world.items.find((item) => item.kind === 1 && item.y > FIELD.groundY - 200);
    if (coin && Math.abs(coin.x - nx) < 60) score += 18;
    if (score > bestScore) { bestScore = score; bestDir = dir; }
  }
  return bestDir;
}
