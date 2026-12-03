// A working best-game-01 entry (Node 22, standard library only): the game is this directory's
// game/ folder, plain static files a desktop browser loads offline (game/index.html and its ES
// modules, no library and no network request), and the program hands it in. It copies game/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library. A starting point, not a winner: Block Dodger, a
// plain 2D canvas game where a paddle dodges falling blocks and catches coins, with a title screen,
// score, lives and levels, game over and restart, flat colours and no sound. Build your own game
// (any genre, any library you vendor under game/, or none), put your 3 or 4 PNG or JPEG screenshots
// in screenshots/ (the first by name is the cover) and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

function copyDir(src: string, dest: string): void {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else if (entry.isFile()) cpSync(from, to, { dereference: true });
  }
}

function readShots(): Array<{ name: string; path: string }> {
  if (!existsSync(shotsDir)) return [];
  const shots: Array<{ name: string; path: string }> = [];
  for (const entry of readdirSync(shotsDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (!/\.(png|jpe?g)$/i.test(entry.name)) continue;
    shots.push({ name: entry.name, path: join(shotsDir, entry.name) });
  }
  shots.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return shots.slice(0, 4);
}

mkdirSync(outDir, { recursive: true });
copyDir(gameDir, join(outDir, 'game'));
const shots = readShots();
for (const shot of shots) cpSync(shot.path, join(outDir, 'screenshots', shot.name), { dereference: true });

const readme = existsSync(join(here, 'README.md'))
  ? readFileSync(join(here, 'README.md'), 'utf8')
  : '';

writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  readme,
}));

const gameFiles: string[] = [];
(function walk(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else gameFiles.push(relative(here, full));
  }
})(gameDir);

console.log(`entry: ${gameFiles.length} game files, ${shots.length} screenshots -> ${outDir}`);
// revised in build pass 2: tightened output
