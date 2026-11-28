// Deal Lantern — hand-in program for black-friday-deal-finder-01.
// Node 22, standard library only. The site is the app/ folder beside this
// file: plain static files, no build step, nothing it runs, styles or shows
// loads over the network. This program copies app/ and screenshots/ into the
// output directory and writes dossier.json with the vendored make.fun
// library, byte for byte the way the scorer's own copy writes it.
// Leave vendor/makefun-frontend.ts untouched.
//
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site with:  node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The caps are the scorer's own: at most 4 screenshots, none over 256 KiB;
// at most 993 files and directories in app/, at most 16 MiB of app files;
// dossier text at most 163,840 bytes.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
