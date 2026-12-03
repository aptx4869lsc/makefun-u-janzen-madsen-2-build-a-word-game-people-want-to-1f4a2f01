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
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');
const renderer = createRenderer(canvas);
const input = createInput(window);
const random = createRandom(seed);
const best = Number(localStorage.getItem(BEST_KEY) ?? 0);
let world = createWorld(random, { best });
let screen = SCREEN_TITLE;
let acc = 0;
let last = performance.now();

if (shot) {
  world = stageShot(shot, seed, random);
  screen = shot === 'start' ? SCREEN_TITLE : shot === 'play' ? SCREEN_PLAY : SCREEN_OVER;
  renderer.draw(world, screen);
  renderer.draw(world, screen);
  window.__shotReady = true;
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP;
    step();
  }
  renderer.draw(world, screen);
}

function step() {
  const actions = input.takeActions();
  if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
    if (actions & ACTION_CONFIRM) {
      world = createWorld(createRandom(seed + Math.floor(Math.random() * 999)), { best });
      screen = SCREEN_PLAY;
    }
    return;
  }
  if (actions & ACTION_PAUSE) {
    screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
    return;
  }
  if (screen === SCREEN_PAUSED) return;

  const dir = input.direction();
  world = world.step(STEP, dir);
  if (world.events & EVENT_HIT) {
    world = world.step(STEP, dir, true);
  }
  if (world.events & EVENT_OVER) {
    screen = SCREEN_OVER;
    localStorage.setItem(BEST_KEY, String(world.best));
  }
}

requestAnimationFrame(frame);
