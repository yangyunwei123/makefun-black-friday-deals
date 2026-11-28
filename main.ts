// PriceChecked hand-in program (Node 22, standard library only).
//
// The site itself is the static app/ folder next to this file: plain HTML, CSS
// and ES modules with the deals held in app/data.js, so it opens in a browser
// with no build step and no network request. This program's one job is to hand
// it in the way make.fun's grader expects: copy app/ and screenshots/ into the
// output directory and write dossier.json there with the vendored library in
// vendor/makefun-frontend.ts (that file is the kit's own copy, kept unchanged,
// because the scorer rebuilds the dossier with its copy and compares bytes).
//
// Run it locally the same way the grader does, with an output directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// With no MAKEFUN_OUTPUT_DIR set it writes to /output, as in the grader.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, "app"), join(outDir, "app"), { recursive: true });

const shotsDir = join(repoDir, "screenshots");
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// The caps below are the gate's own (at most 4 screenshots of 256 KiB each,
// at most 993 entries and 16 MiB under app/, dossier text capped at 160 KiB):
// passing them here means the output cannot be refused for size.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log("PriceChecked handed in: app/ + screenshots/ + dossier.json ->", outDir);
