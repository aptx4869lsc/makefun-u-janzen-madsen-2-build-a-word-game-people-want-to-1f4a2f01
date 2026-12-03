// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the falling pattern. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, LIVES, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_HIT, EVENT_OVER } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(canvas);

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const random = createRandom(seed);
const world = createWorld(random);

let screen = SCREEN_TITLE;
let acc = 0;
let last = performance.now();

function best() {
  return Number(localStorage.getItem(BEST_KEY) ?? 0);
}

function setBest(score) {
  if (score > best()) localStorage.setItem(BEST_KEY, String(score));
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  const actions = input.takeActions();

  if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
  else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) screen = SCREEN_PLAY;

  if (screen === SCREEN_PLAY) {
    acc += dt;
    while (acc >= STEP) {
      world.step(STEP, input.state.dir);
      acc -= STEP;
      if (world.events & EVENT_OVER) {
        setBest(world.score);
        screen = SCREEN_OVER;
        break;
      }
    }
  }

  if (actions & ACTION_CONFIRM) {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      world.reset(random);
      screen = SCREEN_PLAY;
    }
  }

  renderer.draw(world, screen, best());
  requestAnimationFrame(frame);
}

if (params.get('shot')) {
  stageShot(world, renderer, params.get('shot'), seed);
} else {
  requestAnimationFrame(frame);
}
