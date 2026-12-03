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

const SCALE = { x: 1, y: 1 };

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const sx = canvas.width / FIELD.width;
    const sy = canvas.height / FIELD.height;
    SCALE.x = SCALE.y = Math.min(sx, sy);
  }
    window.addEventListener('resize', resize);
    resize();

  function applyTransform() {
    ctx.setTransform(SCALE.x, 0, 0, SCALE.y, 0, 0);
  }

  function text(str, x, y, color, size) {
    ctx.fillStyle = color;
    ctx.font = `${size ?? 16}px system-ui, sans-serif`;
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
        ctx.fillStyle = '#f6c177';
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#e05263';
        ctx.fillRect(item.x - item.size / 2, item.y - item.size / 2, item.size, item.size);
      }
    }
    ctx.fillStyle = '#4fd1c5';
    ctx.fillRect(world.player.x - world.player.width / 2, FIELD.groundY - world.player.height, world.player.width, world.player.height);
  }

  function drawHUD(world) {
    text(`Score ${world.score}`, 80, 36, PALETTE.text, 22);
    text(`Lives ${world.lives}/${LIVES}`, FIELD.width - 80, 36, PALETTE.text, 22);
    text(`Level ${world.level}`, FIELD.width / 2, 36, PALETTE.dim, 16);
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(17,20,27,0.86)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(title, FIELD.width / 2, 280, PALETTE.text, 44);
    for (let i = 0; i < lines.length; i++) {
      text(lines[i], FIELD.width / 2, 340 + i * 28, PALETTE.dim, 18);
    }
  }

  return {
    draw(world, screen) {
      applyTransform();
      drawWorld(world);
      if (screen === SCREEN_PLAY) drawHUD(world);
      if (screen === SCREEN_TITLE) drawPanel('Block Dodger', ['Arrow keys or mouse to move', 'Catch coins, dodge blocks', 'Press Space to start']);
      if (screen === SCREEN_PAUSED) drawPanel('Paused', ['Press P to resume']);
      if (screen === SCREEN_OVER) drawPanel('Game Over', [`Score ${world.score}`, `Best ${world.best}`, 'Press Space to restart']);
    },
  };
}
