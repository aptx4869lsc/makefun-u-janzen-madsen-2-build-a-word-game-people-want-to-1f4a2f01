// The game's rules and state, with no drawing and no browser in it: the player's paddle, the
// pool of falling blocks and coins, spawning, collisions, score, lives and level. step() advances
// one fixed step and returns what happened as bit flags, so the caller can react without the
// world knowing about screens or sound. Nothing here allocates after createWorld returns.
import { BLOCK, COIN, FIELD, LEVEL, LIVES, PLAYER, POOL_SIZE } from './config.js';

export const KIND_BLOCK = 0;
export const KIND_COIN = 1;

export const EVENT_HIT = 1;
export const EVENT_COIN = 2;
export const EVENT_OVER = 4;

export function createWorld(random, opts) {
  const state = {
    player: { x: FIELD.width / 2, width: PLAYER.width, height: PLAYER.height },
    items: [],
    score: 0,
    lives: LIVES,
    level: LEVEL.start,
    best: opts.best ?? 0,
    events: 0,
    time: 0,
    blockTimer: 0,
    coinTimer: 0,
    random,
  };
  return {
    get player() { return state.player; },
    get items() { return state.items; },
    get score() { return state.score; },
    get lives() { return state.lives; },
    get level() { return state.level; },
    get best() { return state.best; },
    get events() { return state.events; },
    step(dt, dir, afterHit) {
      state.events = 0;
      state.time += dt;
      state.level = Math.min(LEVEL.max, 1 + Math.floor(state.score / 120));
      const speed = BLOCK.minSpeed + (BLOCK.maxSpeed - BLOCK.minSpeed) * (state.level - 1) / (LEVEL.max - 1);

      state.player.x += dir * PLAYER.speed * dt;
      state.player.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, state.player.x));

      state.blockTimer -= dt;
      if (state.blockTimer <= 0) {
        state.blockTimer = BLOCK.spawnInterval / (1 + (state.level - 1) * 0.18);
        state.items.push({ kind: KIND_BLOCK, x: 40 + state.random() * (FIELD.width - 80), y: -20, size: BLOCK.size, vy: speed * (0.8 + state.random() * 0.4) });
      }
      state.coinTimer -= dt;
      if (state.coinTimer <= 0) {
        state.coinTimer = COIN.spawnInterval;
        state.items.push({ kind: KIND_COIN, x: 40 + state.random() * (FIELD.width - 80), y: -20, radius: COIN.radius, vy: COIN.speed });
      }

      for (const item of state.items) item.y += item.vy * dt;
      state.items = state.items.filter((item) => item.y < FIELD.height + 40);

      const p = state.player;
      const top = FIELD.groundY - p.height;
      for (const item of state.items) {
        if (item.kind === KIND_BLOCK) {
          if (item.x > p.x - p.width / 2 - item.size && item.x < p.x + p.width / 2 + item.size && item.y + item.size / 2 > top && item.y - item.size / 2 < FIELD.groundY) {
            state.events |= EVENT_HIT;
            state.lives -= 1;
            state.items = state.items.filter((other) => other !== item);
            if (state.lives <= 0) state.events |= EVENT_OVER;
            return state;
          }
        } else if (item.x > p.x - p.width / 2 - item.radius && item.x < p.x + p.width / 2 + item.radius && item.y + item.radius > top && item.y - item.radius < FIELD.groundY) {
          state.events |= EVENT_COIN;
          state.score += 10;
          state.items = state.items.filter((other) => other !== item);
        }
      }
      if (state.score > state.best) state.best = state.score;
      return state;
    },
  };
}
