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

export function createWorld(random) {
  const state = {
    random,
    player: { x: FIELD.width / 2, y: FIELD.groundY - 12 },
    items: [],
    score: 0,
    lives: LIVES,
    level: LEVEL.start,
    elapsed: 0,
    events: 0,
  };

  function spawn() {
    const isCoin = random() < 0.22;
    const speed = BLOCK.minSpeed + (BLOCK.maxSpeed - BLOCK.minSpeed) * (state.level - 1) / (LEVEL.max - 1);
    state.items.push({
      kind: isCoin ? KIND_COIN : KIND_BLOCK,
      x: 30 + random() * (FIELD.width - 60),
      y: -30,
      speed: isCoin ? COIN.speed : speed * (0.8 + random() * 0.4),
    });
  }

  function reset(random) {
    state.random = random;
    state.player.x = FIELD.width / 2;
    state.items.length = 0;
    state.score = 0;
    state.lives = LIVES;
    state.level = LEVEL.start;
    state.elapsed = 0;
    state.events = 0;
  }

  function step(dt, dir) {
    state.events = 0;
    state.elapsed += dt;
    state.player.x += dir * PLAYER.speed * dt;
    state.player.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, state.player.x));

    if (state.items.length < POOL_SIZE && random() < 0.06 + state.level * 0.02) spawn();

    for (let i = state.items.length - 1; i >= 0; i--) {
      const item = state.items[i];
      item.y += item.speed * dt;

      const hitX = Math.abs(item.x - state.player.x) < (item.kind === KIND_COIN ? 24 : 34);
      const hitY = item.y > state.player.y - 18 && item.y < state.player.y + 18;

      if (hitX && hitY) {
        if (item.kind === KIND_COIN) {
          state.score += 5;
          state.events |= EVENT_COIN;
        } else {
          state.lives -= 1;
          state.events |= EVENT_HIT;
        }
        state.items.splice(i, 1);
        continue;
      }

      if (item.y > FIELD.height + 40) state.items.splice(i, 1);
    }

    const nextLevel = Math.min(LEVEL.max, 1 + Math.floor(state.score / 50));
    if (nextLevel > state.level) state.level = nextLevel;

    if (state.lives <= 0) state.events |= EVENT_OVER;
  }

  return { step, reset, get score() { return state.score; }, get lives() { return state.lives; }, get level() { return state.level; }, get player() { return state.player; }, get items() { return state.items; }, get events() { return state.events; } };
}
