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
// It walks the output directory, measures the game files and screenshots, and writes the dossier the
// judge reads. Deterministic: the same tree yields the same JSON, byte for byte.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

function walk(dir: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
}

function bytes(path: string): number {
  return statSync(path).size;
}

export function buildDossier(outDir: string, limits: {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  readme?: string;
}): string {
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'screenshots');
  const gameFiles: string[] = [];
  const screenshots: string[] = [];
  let gameBytes = 0;
  let shotBytes = 0;

  if (statSync(gameDir).isDirectory()) {
    walk(gameDir, gameFiles);
    for (const f of gameFiles) gameBytes += bytes(f);
  }
  if (statSync(shotsDir).isDirectory()) {
    walk(shotsDir, screenshots);
    for (const f of screenshots) shotBytes += bytes(f);
  }

  const dossier = {
    entry: 'best-game-01',
    game_files: gameFiles.length,
    game_bytes: gameBytes,
    screenshot_files: screenshots.length,
    screenshot_bytes: shotBytes,
    limits,
    readme: limits.readme ?? '',
  };
  return JSON.stringify(dossier, null, 2) + '\n';
}
