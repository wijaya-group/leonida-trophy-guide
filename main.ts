// Leonida Trophy Guide — entrypoint (Node 22, standard library only).
//
// What this program does, in three steps:
//   1. Stage the guide into the output directory: copy the app/ folder
//      (the offline guide itself) and the screenshots/ folder (its cover
//      and detail shots) from beside this file.
//   2. Build the dossier the judge reads, from those staged folders, with
//      the vendored make.fun library, and write it as dossier.json.
//   3. Nothing else. The guide is plain static files; it needs no build
//      step and makes no network request, here or at run time.
//
// The output directory is MAKEFUN_OUTPUT_DIR when that is set (handy for a
// local trial run), and /output otherwise, which is where the grader
// expects the entry.
//
// Usage, from this directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { buildDossier } from './vendor/makefun-frontend.ts';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The folder this file lives in, and the folder the entry goes to.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy one top-level folder of the repo into the output directory, when
// the repo actually has it. cpSync with recursive set mirrors the whole
// tree, files and subfolders alike.
function stageFolder(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) return;
  cpSync(source, join(targetDir, name), { recursive: true });
}

// The gate's limits for this bounty (RULES.txt, "The gate"): the text the
// dossier may carry, how many screenshots and how big each may be, and the
// app's file, byte and path limits. Only the text cap shapes the dossier's
// bytes; the rest refuse an entry the scorer would refuse.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 50331648,
  app_path_max_bytes: 1000,
};

mkdirSync(targetDir, { recursive: true });
stageFolder('app');
stageFolder('screenshots');

const dossier = buildDossier(targetDir, dossierCaps);
writeFileSync(join(targetDir, 'dossier.json'), dossier);

console.log(`staged the trophy guide into ${targetDir} (dossier.json ${dossier.length} bytes)`);
