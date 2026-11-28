// Hearthbook entrypoint (Node 22, standard library only).
// Hands the entry in: copies app/ and screenshots/ into the output folder
// and writes dossier.json with the vendored make.fun frontend library.
// The grader runs this twice and expects identical bytes, so it reads
// nothing from the clock, the network, or outside this repository.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(root, "app"), join(outDir, "app"), { recursive: true });

const shotsIn = join(root, "screenshots");
const shotsOut = join(outDir, "screenshots");
mkdirSync(shotsOut, { recursive: true });
if (existsSync(shotsIn)) {
  cpSync(shotsIn, shotsOut, { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log("Hearthbook: wrote app/, screenshots/ and dossier.json to", outDir);
