// Gobble Run hand-in program (Node 22, standard library only).
//
// The entry is the static game under game/ (game/index.html plus its ES
// modules — no libraries, no network requests, everything drawn on a
// canvas) and the maker's screenshots under screenshots/. This program
// copies both folders into the output directory (/output in the grader,
// MAKEFUN_OUTPUT_DIR when run locally) and writes dossier.json with the
// vendored make.fun library so the judge reads exactly what was handed in.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyIntoOutput(name) {
  cpSync(join(repoRoot, name), join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
if (!existsSync(join(repoRoot, 'game'))) {
  throw new Error('Missing game/ folder: expected static game files under game/');
}
copyIntoOutput('game');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyIntoOutput('screenshots');
}

// Caps mirror the scorer's gate: at most 4 screenshots of 256 KiB, at most
// 993 entries / 48 MiB under game/, paths under game/ at most 1000 bytes.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
