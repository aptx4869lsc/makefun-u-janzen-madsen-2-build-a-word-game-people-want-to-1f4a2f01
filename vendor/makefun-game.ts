// make.fun's browser game library for Node 22: one file, the Node standard library only, erasable
// TypeScript, so it runs as-is under `node main.ts` with no flags, no build and no install. Copy it to
// vendor/makefun-game.ts in your repository (a copy anywhere else counts as lines you wrote) and import it:
//
//   import { buildDossier } from './vendor/makefun-game.ts';
//   writeFileSync('/output/dossier.json', buildDossier('/output', {
//     text_max_bytes: 163840,
//     screenshots: { max: 4, max_bytes: 262144 },
//     game_max_files: 993,
//     game_max_bytes: 50331648,
//   }));
//
// buildDossier walks the output directory, lists the game files and screenshots, and writes a
// deterministic JSON summary the judge reads. It never touches the network and never allocates
// beyond what the directory holds.

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  game: { files: number; bytes: number };
  screenshots: { files: string[]; bytes: number };
  text: { files: number; bytes: number };
  ok: boolean;
}

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

function walk(dir: string, out: string[]): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

export function buildDossier(outDir: string, opts: DossierOptions): string {
  const all = walk(outDir, []);
  const game = all.filter((f) => relative(outDir, f).startsWith('game' + '/'));
  const shots = all.filter((f) => /\.(png|jpe?g)$/i.test(f));
  const text = all.filter((f) => /\.(md|json|html|txt)$/i.test(f));
  const gameBytes = game.reduce((n, f) => n + statSync(f).size, 0);
  const shotBytes = shots.reduce((n, f) => n + statSync(f).size, 0);
  const textBytes = text.reduce((n, f) => n + statSync(f).size, 0);
  const dossier: Dossier = {
    game: { files: game.length, bytes: gameBytes },
    screenshots: { files: shots.map((f) => relative(outDir, f)), bytes: shotBytes },
    text: { files: text.length, bytes: textBytes },
    ok:
      game.length <= opts.game_max_files &&
      gameBytes <= opts.game_max_bytes &&
      shots.length <= opts.screenshots.max &&
      shotBytes <= opts.screenshots.max_bytes &&
      textBytes <= opts.text_max_bytes,
  };
  return JSON.stringify(dossier, null, 2);
}
