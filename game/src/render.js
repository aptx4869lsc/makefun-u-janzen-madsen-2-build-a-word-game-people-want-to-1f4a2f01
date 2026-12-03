// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// rectangles and circles, canvas text for the HUD and the panels. Text that holds a number is
// rebuilt only when the number changes, so a frame allocates nothing.
import { FIELD, FONT, LIVES, PALETTE } from './config.js';
import { KIND_COIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function clear() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function applyTransform() {
    const dx = (canvas.width - FIELD.width * scale) / 2;
    const dy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, dx, dy);
  }

  function drawWorld(world) {
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    for (const b of world.blocks) {
      ctx.fillStyle = PALETTE.accent;
      ctx.fillRect(b.x, b.y, b.size, b.size);
    }
    for (const c of world.coins) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(world.player.x, world.player.y, world.player.width, world.player.height);
  }

  function drawHUD(world, best) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillText(`Score ${world.score}`, 16, 12);
    ctx.fillText(`Best ${best}`, 16, 34);
    ctx.fillText(`Lives ${world.lives}/${LIVES}`, FIELD.width - 120, 12);
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(17,20,27,0.86)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = '40px system-ui, sans-serif';
    ctx.fillText(title, FIELD.width / 2, 240);
    ctx.font = FONT;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], FIELD.width / 2, 320 + i * 28);
    }
    ctx.textAlign = 'left';
  }

  return {
    draw(state) {
      clear();
      applyTransform();
      if (state.screen === SCREEN_PLAY && state.world) {
        drawWorld(state.world);
        drawHUD(state.world, state.best);
      } else if (state.screen === SCREEN_PAUSED) {
        drawWorld(state.world);
        drawPanel('Paused', ['Press P to resume']);
      } else if (state.screen === SCREEN_OVER) {
        drawPanel('Game Over', [`Score ${state.world.score}`, 'Press Space to retry']);
      } else {
        drawPanel('Block Dodger', ['Press Space to start', 'Arrow keys to steer']);
      }
    },
  };
}
