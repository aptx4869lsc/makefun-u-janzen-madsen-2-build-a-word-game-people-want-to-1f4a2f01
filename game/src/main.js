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

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(window);

let screen = SCREEN_TITLE;
let world = null;
let best = Number(localStorage.getItem(BEST_KEY)) || 0;
let acc = 0;
let last = performance.now();

function startGame() {
  world = createWorld(seed);
  screen = SCREEN_PLAY;
  acc = 0;
}

function gameOver() {
  screen = SCREEN_OVER;
  if (world.score > best) {
    best = world.score;
    localStorage.setItem(BEST_KEY, String(best));
  }
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;

  if (shot) {
    stageShot(renderer, shot, seed);
    return;
  }

  if (screen === SCREEN_TITLE && input.takeConfirm()) startGame();
  else if ((screen === SCREEN_OVER || screen === SCREEN_TITLE) && input.takeConfirm()) startGame();

  if (screen === SCREEN_PLAY) {
    if (input.takePause()) { screen = SCREEN_PAUSED; }
    else {
      acc += dt;
      let events = 0;
      while (acc >= STEP) {
        events = world.step(STEP, input.held);
        acc -= STEP;
        if (events & EVENT_OVER) { gameOver(); break; }
      }
      if (events & EVENT_HIT) { /* a hit costs a life; world handles it */ }
    }
  } else if (screen === SCREEN_PAUSED && input.takePause()) {
    screen = SCREEN_PLAY;
  }

  renderer.draw({ screen, world, best });
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
