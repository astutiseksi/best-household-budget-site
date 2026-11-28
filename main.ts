// KasKeluarga — entry program for the make.fun "best household budget site"
// bounty (Node 22, standard library only). The site itself is this
// repository's app/ folder: plain static files (index.html, style.css and
// ES modules) that a browser opens with no build step and no network. This
// program hands the entry in: it copies app/ and screenshots/ from beside
// this file to the output directory and writes dossier.json there with
// buildDossier from vendor/makefun-frontend.ts, exactly as the kit's
// starter does. vendor/makefun-frontend.ts stays byte for byte the kit's
// copy, because the scorer rebuilds the dossier with its own copy and
// compares the two.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: the site must live in app/ beside main.ts');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The dossier limits mirror the scorer's own caps, as in the starter:
// at most 4 screenshots of at most 256 KiB each, at most 993 files and
// directories in app/, at most 16 MiB of app files, dossier text capped
// at 163,840 bytes.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`KasKeluarga handed in: app/ + screenshots/ + dossier.json written to ${out}`);
