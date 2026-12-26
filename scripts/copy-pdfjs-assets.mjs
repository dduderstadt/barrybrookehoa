// Copies the data files that PDF.js loads on demand (fonts, character maps, image
// decoders) into public/pdfjs, so that the site serves them itself instead of a CDN.
// Runs automatically before `npm run dev` and `npm run build`. The output is git-ignored
// and always matches the installed pdfjs-dist version.
import { cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "pdfjs-dist");
const target = join(root, "public", "pdfjs");

rmSync(target, { recursive: true, force: true });
for (const folder of ["cmaps", "iccs", "standard_fonts", "wasm"]) {
  cpSync(join(source, folder), join(target, folder), { recursive: true });
}
