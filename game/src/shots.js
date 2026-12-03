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

export function stageShot(world, renderer, kind, seed) {
  const steps = Math.round((kind === 'start' ? START_SECONDS : kind === 'play' ? PLAY_SECONDS : END_LIMIT_SECONDS) / STEP);
  let screen = SCREEN_TITLE;

  if (kind === 'start') {
    renderer.draw(world, SCREEN_TITLE, 0);
  } else {
    screen = SCREEN_PLAY;
    for (let i = 0; i < steps; i++) {
      world.step(STEP, autopilot(world));
      if (world.events & EVENT_OVER) {
        screen = SCREEN_OVER;
        break;
      }
    }
    renderer.draw(world, screen, 0);
  }

  renderer.draw(world, screen, 0);
  window.__shotReady = true;
}

function autopilot(world) {
  const player = world.player;
  const ahead = world.items.filter((item) => item.y < player.y && item.y > player.y - 260);
  const danger = ahead.some((item) => Math.abs(item.x - player.x) < 60);
  const coin = world.items.filter((item) => item.kind === 1).sort((a, b) => b.y - a.y)[0];

  if (danger) {
    const left = ahead.some((item) => item.x < player.x);
    return left ? -1 : 1;
  }
  if (coin && coin.y > player.y - 200) {
    return coin.x < player.x - 20 ? -1 : coin.x > player.x + 20 ? 1 : 0;
  }
  return 0;
}
