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

import { createRandom } from './random.js';

export function createWorld(seed) {
  const random = createRandom(seed);
  const state = {
    player: { x: FIELD.width / 2 },
    items: [],
    score: 0,
    lives: LIVES,
    level: LEVEL.start,
    time: 0,
    blockTimer: 0,
    coinTimer: 0,
    over: false,
  };

  const pool = new Array(POOL_SIZE);
  for (let i = 0; i < POOL_SIZE; i += 1) pool[i] = { kind: KIND_BLOCK, x: 0, y: 0, vy: 0, alive: false };
  let poolIndex = 0;

  function spawnBlock() {
    const item = pool[poolIndex];
    poolIndex = (poolIndex + 1) % POOL_SIZE;
    item.kind = KIND_BLOCK;
    item.x = 24 + random() * (FIELD.width - 48);
    item.y = -34;
    item.vy = BLOCK.minSpeed + random() * (BLOCK.maxSpeed - BLOCK.minSpeed);
    item.alive = true;
  }

  function spawnCoin() {
    const item = pool[poolIndex];
    poolIndex = (poolIndex + 1) % POOL_SIZE;
    item.kind = KIND_COIN;
    item.x = 24 + random() * (FIELD.width - 48);
    item.y = -24;
    item.vy = COIN.speed;
    item.alive = true;
  }

  return {
    get player() { return state.player; },
    get items() { return state.items; },
    get score() { return state.score; },
    get lives() { return state.lives; },
    get level() { return state.level; },
    get over() { return state.over; },

    step(dir, dt) {
      if (state.over) return 0;
      state.time += dt;
      state.player.x += dir * PLAYER.speed * dt;
      state.player.x = Math.max(36, Math.min(FIELD.width - 36, state.player.x));

      const speedScale = 1 + (state.level - LEVEL.start) * LEVEL.speedScale;
      state.blockTimer -= dt;
      if (state.blockTimer <= 0) { spawnBlock(); state.blockTimer = BLOCK.spawnInterval / speedScale; }
      state.coinTimer -= dt;
      if (state.coinTimer <= 0) { spawnCoin(); state.coinTimer = COIN.spawnInterval; }

      let events = 0;
      const alive = [];
      for (const item of state.items) {
        item.y += item.vy * speedScale * dt;
        if (item.kind === KIND_COIN && item.y > FIELD.groundY - 20 && Math.abs(item.x - state.player.x) < 48) {
          state.score += 5;
          events |= EVENT_COIN;
          continue;
        }
        if (item.kind === KIND_BLOCK && item.y > FIELD.groundY - 24 && Math.abs(item.x - state.player.x) < 50) {
          state.lives -= 1;
          events |= EVENT_HIT;
          if (state.lives <= 0) { state.over = true; events |= EVENT_OVER; }
          continue;
        }
        if (item.y < FIELD.height + 40) alive.push(item);
      }
      state.items = alive;

      const nextLevel = LEVEL.start + Math.floor(state.score / LEVEL.stepEvery);
      if (nextLevel > state.level) state.level = nextLevel;
      return events;
    },
  };
}
