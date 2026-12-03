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
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const input = createInput();

let screen = SCREEN_TITLE;
let world = createWorld(seed);
let best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;

function setStatus(text) {
  status.textContent = text;
}

function startGame() {
  world = createWorld(seed);
  screen = SCREEN_PLAY;
  setStatus(`Block Dodger: score 0, lives ${LIVES}`);
}

function gameOver() {
  screen = SCREEN_OVER;
  if (world.score > best) {
    best = world.score;
    localStorage.setItem(BEST_KEY, String(best));
  }
  setStatus(`Game over: score ${world.score}, best ${best}`);
}

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  accumulator += dt;

  const actions = input.takeActions();
  if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
    screen = SCREEN_PAUSED;
    setStatus('Paused');
  } else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) {
    screen = SCREEN_PLAY;
    setStatus(`Block Dodger: score ${world.score}, lives ${world.lives}`);
  }

  if (screen === SCREEN_TITLE && actions & ACTION_CONFIRM) startGame();
  else if (screen === SCREEN_OVER && actions & ACTION_CONFIRM) startGame();

  if (screen === SCREEN_PLAY) {
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      const events = world.step(input.direction(), STEP);
      if (events & EVENT_HIT) setStatus(`Hit! score ${world.score}, lives ${world.lives - 1}`);
      if (events & EVENT_OVER) { gameOver(); break; }
      accumulator -= STEP;
      steps += 1;
    }
    if (accumulator > STEP * 5) accumulator = 0;
  } else {
    accumulator = 0;
  }

  renderer.draw({ screen, world, best });
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(renderer, shot, seed);
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}
