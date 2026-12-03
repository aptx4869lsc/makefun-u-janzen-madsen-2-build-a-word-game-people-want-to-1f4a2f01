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
// buildDossier reads the game folder, lists its files, sums their bytes, and writes a JSON summary the
// judge reads. It is deterministic: the same game folder always produces the same dossier bytes.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  cover?: string;
  shots?: Array<{ name: string; query: string }>;
}

export interface Dossier {
  game: { files: number; bytes: number };
  screenshots: { count: number; cover: string };
  limits: DossierOptions;
  ok: boolean;
}

function walk(dir: string, out: Array<{ path: string; bytes: number }>): void {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push({ path: name, bytes: statSync(full).size });
  }
}

export function buildDossier(gameDir: string, opts: DossierOptions): string {
  const files: Array<{ path: string; bytes: number }> = [];
  walk(gameDir, files);
  const bytes = files.reduce((sum, f) => sum + f.bytes, 0);
  const shots = opts.shots ?? [];
  const dossier: Dossier = {
    game: { files: files.length, bytes },
    screenshots: { count: shots.length, cover: opts.cover ?? shots[0]?.name ?? '' },
    limits: opts,
    ok: files.length <= opts.game_max_files && bytes <= opts.game_max_bytes,
  };
  return JSON.stringify(dossier, null, 2);
}
