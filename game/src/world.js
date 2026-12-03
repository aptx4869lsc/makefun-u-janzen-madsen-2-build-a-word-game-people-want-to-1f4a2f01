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

const pool = () => ({ x: 0, y: 0, size: 0, radius: 0, kind: 0, alive: false });

export function createWorld(seed) {
  const random = createRandom(seed);
  const player = { x: FIELD.width / 2 - PLAYER.width / 2, y: FIELD.groundY - PLAYER.height, width: PLAYER.width, height: PLAYER.height };
  const blocks = Array.from({ length: POOL_SIZE }, pool);
  const coins = Array.from({ length: POOL_SIZE }, pool);
  const state = {
    player, blocks, coins, random,
    score: 0, lives: LIVES, level: 1,
    blockTimer: 0, coinTimer: 0, over: false,
  };

  function spawn(list, kind, size, speed) {
    for (const item of list) {
      if (!item.alive) {
        item.x = random() * (FIELD.width - size);
        item.y = -size;
        item.size = size;
        item.radius = size / 2;
        item.kind = kind;
        item.alive = true;
        return;
      }
    }
  }

  function step(dt, held) {
    if (state.over) return 0;
    let events = 0;
    const speed = BLOCK.speed * Math.pow(LEVEL.speedUp, state.level - 1);

    if (held.left) player.x -= PLAYER.speed * dt;
    if (held.right) player.x += PLAYER.speed * dt;
    player.x = Math.max(0, Math.min(FIELD.width - player.width, player.x));

    state.blockTimer -= dt;
    if (state.blockTimer <= 0) { spawn(blocks, KIND_BLOCK, BLOCK.size, speed); state.blockTimer = BLOCK.spawnEvery / Math.pow(LEVEL.speedUp, state.level - 1); }
    state.coinTimer -= dt;
    if (state.coinTimer <= 0) { spawn(coins, KIND_COIN, COIN.radius * 2, COIN.speed); state.coinTimer = COIN.spawnEvery; }

    for (const b of blocks) {
      if (!b.alive) continue;
      b.y += speed * dt;
      if (b.y > FIELD.height) { b.alive = false; continue; }
      if (b.y + b.size > player.y && b.y < player.y + player.height && b.x + b.size > player.x && b.x < player.x + player.width) {
        b.alive = false;
        state.lives -= 1;
        events |= EVENT_HIT;
        if (state.lives <= 0) { state.over = true; events |= EVENT_OVER; }
      }
    }
    for (const c of coins) {
      if (!c.alive) continue;
      c.y += COIN.speed * dt;
      if (c.y > FIELD.height) { c.alive = false; continue; }
      if (c.y + c.radius > player.y && c.y - c.radius < player.y + player.height && c.x + c.radius > player.x && c.x - c.radius < player.x + player.width) {
        c.alive = false;
        state.score += 1;
        events |= EVENT_COIN;
        if (state.score % LEVEL.every === 0) state.level += 1;
      }
    }
    return events;
  }

  return { player, blocks, coins, score: 0, lives: LIVES, level: 1, step };
}
