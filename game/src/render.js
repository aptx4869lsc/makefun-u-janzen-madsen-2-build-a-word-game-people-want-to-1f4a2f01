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

const cache = { hud: '', score: -1, lives: -1 };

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

  function drawBackground() {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const w = FIELD.width * scale;
    const h = FIELD.height * scale;
    const ox = (canvas.width - w) / 2;
    const oy = (canvas.height - h) / 2;
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(ox, oy, w, h);
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(ox, oy + FIELD.groundY * scale, w, (FIELD.height - FIELD.groundY) * scale);
    return { ox, oy, w, h };
  }

  function drawWorld(world) {
    const { ox, oy, w, h } = drawBackground();
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    for (const item of world.items) {
      if (item.kind === KIND_COIN) {
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(item.x, item.y, 12, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#ff5d73';
        ctx.fillRect(item.x - 17, item.y - 17, 34, 34);
      }
    }
    ctx.fillStyle = '#5ad1ff';
    ctx.fillRect(world.player.x - 36, FIELD.groundY - 24, 72, 24);
    ctx.restore();
  }

  function drawHUD(world) {
    const text = `score ${world.score}   lives ${world.lives}   best ${cache.best ?? ''}`;
    if (cache.hud !== text) {
      cache.hud = text;
      cache.score = world.score;
      cache.lives = world.lives;
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(text, 20 * scale, 16 * scale);
  }

  function drawPanel(title, subtitle) {
    const { ox, oy, w, h } = drawBackground();
    ctx.fillStyle = 'rgba(10,12,20,0.72)';
    ctx.fillRect(ox, oy, w, h);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, ox + w / 2, oy + h / 2 - 24);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(subtitle, ox + w / 2, oy + h / 2 + 24);
  }

  return {
    draw(state) {
      if (state.screen === SCREEN_PLAY) {
        drawWorld(state.world);
        drawHUD(state.world);
      } else if (state.screen === SCREEN_PAUSED) {
        drawWorld(state.world);
        drawPanel('Paused', 'press P to resume');
      } else if (state.screen === SCREEN_OVER) {
        drawWorld(state.world);
        drawPanel('Game over', `score ${state.world.score} — press Space to retry`);
      } else {
        drawPanel('Block Dodger', 'press Space to start');
      }
    },
  };
}
