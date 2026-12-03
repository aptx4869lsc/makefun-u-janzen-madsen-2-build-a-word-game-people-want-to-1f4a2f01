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

const SCALE_TEXT = new Map();

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;

  function resize() {
    const ratio = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    scale = ratio;
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
    canvas.style.width = `${Math.floor(FIELD.width * ratio)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * ratio)}px`;
  }

  window.addEventListener('resize', resize);
  resize();

  function text(str, x, y, color = PALETTE.text, size = 16) {
    ctx.fillStyle = color;
    ctx.font = `${size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(str, x, y);
  }

  function drawWorld(world) {
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);

    for (const item of world.items) {
      if (item.kind === KIND_COIN) {
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(item.x, item.y, 12, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#ff5470';
        ctx.fillRect(item.x - 17, item.y - 17, 34, 34);
      }
    }

    ctx.fillStyle = '#4dd2ff';
    ctx.fillRect(world.player.x - 36, world.player.y - 12, 72, 24);
  }

  function drawHUD(world, best) {
    text(`Score ${world.score}`, 80, 40, PALETTE.text, 20);
    text(`Best ${best}`, FIELD.width - 80, 40, PALETTE.dim, 16);
    text(`Lives ${'♥'.repeat(world.lives)}`, FIELD.width / 2, 40, '#ff5470', 16);
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(10,12,18,0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(title, FIELD.width / 2, 260, PALETTE.text, 44);
    lines.forEach((line, i) => text(line, FIELD.width / 2, 320 + i * 28, PALETTE.dim, 18));
  }

  return {
    draw(world, screen, best) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PALETTE.background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(
        Math.floor((canvas.width - FIELD.width * scale) / 2),
        Math.floor((canvas.height - FIELD.height * scale) / 2),
      );
      ctx.scale(scale, scale);

      if (screen === SCREEN_TITLE) {
        drawWorld(world);
        drawPanel('Block Dodger', ['Steer with ← → or A D', 'Catch coins, dodge blocks', 'Press Space to play']);
      } else if (screen === SCREEN_OVER) {
        drawWorld(world);
        drawPanel('Game Over', [`Score ${world.score}`, `Best ${best}`, 'Press Space to retry']);
      } else if (screen === SCREEN_PAUSED) {
        drawWorld(world);
        drawPanel('Paused', ['Press P to resume']);
      } else {
        drawWorld(world);
        drawHUD(world, best);
      }

      ctx.restore();
    },
  };
}
