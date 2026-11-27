// Deal Radar entrypoint (Node 22, standard library only).
//
// The site lives in app/ next to this file: plain static files, no build step,
// its deals in app/deals.js. This program hands the site in: it copies app/
// and screenshots/ into the output directory and writes dossier.json there,
// the summary the judge reads (screenshots, first-load files and bytes, and
// the source), built with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts untouched: the scorer rebuilds the dossier with
// its own copy and requires the two to match byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

// Caps from the scorer's own limits (reference/gate.json): the text cap shapes
// the dossier's bytes; the others refuse an entry the scorer would refuse —
// more than 4 screenshots or one over 256 KiB, more than 993 files and
// directories in app/ or 16 MiB of app files. app/ counts beside /output's
// own 1,000-entry cap, its screenshots/ and dossier.json.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
