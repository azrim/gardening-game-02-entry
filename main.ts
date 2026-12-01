// Sunny Acres: Four Seasons — the entry program.
//
// Copies the game and its screenshots into the output directory and writes
// the dossier the judge reads. It touches nothing outside the output
// directory, and it never removes the output directory itself: the grader
// owns that directory, so we only clear what lives inside our two folders.

import { mkdirSync, rmSync, cpSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearInside(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
clearInside(join(outDir, 'game'));
clearInside(join(outDir, 'screenshots'));

cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

let dossier: Uint8Array;
try {
  dossier = buildDossier(outDir, caps);
} catch (err) {
  if (err instanceof DossierError) {
    throw new Error(`dossier refused: ${err.message} (limit: ${err.limit ?? 'n/a'})`);
  }
  throw err;
}
if (dossier.length > 1572864) {
  throw new Error(`dossier too large: ${dossier.length} bytes exceeds the 1.5 MiB gate cap`);
}
writeFileSync(join(outDir, 'dossier.json'), dossier);

// A short summary so a human running this by hand sees what went in.
const countFiles = (dir: string): number =>
  readdirSync(dir, { withFileTypes: true }).reduce(
    (n, e) => n + (e.isDirectory() ? countFiles(join(dir, e.name)) : 1),
    0,
  );
console.log(
  `Sunny Acres dossier written: ${dossier.length} bytes -> ${join(outDir, 'dossier.json')} ` +
  `(${countFiles(join(outDir, 'game'))} game files, ` +
  `${readdirSync(join(outDir, 'screenshots')).length} screenshots)`,
);
