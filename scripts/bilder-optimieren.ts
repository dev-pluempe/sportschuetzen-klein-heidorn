/**
 * Fotos für die Website verkleinern:  npm run bilder
 *
 * 1. Originalfotos (JPG, PNG, HEIC aus dem Smartphone usw.) in den Ordner  bilder-original/  legen.
 * 2. npm run bilder  ausführen.
 * 3. Die verkleinerten Bilder liegen danach in  public/bilder/galerie/  (WebP, max. 1600 px breit)
 *    und können in content/galerie.json eingetragen werden, z. B. "/bilder/galerie/sommerfest-2027.webp".
 *
 * Benötigt das Zusatzpaket "sharp" (wird mit "npm install" automatisch installiert).
 * Alternative ohne Installation: https://squoosh.app im Browser (Format WebP, Breite 1600 px).
 */
import { readdirSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'bilder-original');
const OUT = join(ROOT, 'public', 'bilder', 'galerie');

type SharpFn = (input: string) => {
  rotate(): ReturnType<SharpFn>;
  resize(o: { width: number; height: number; fit: string; withoutEnlargement: boolean }): ReturnType<SharpFn>;
  webp(o: { quality: number }): ReturnType<SharpFn>;
  toFile(p: string): Promise<{ width: number; height: number; size: number }>;
};

let sharp: SharpFn;
try {
  const paket = 'sharp'; // optionales Paket – nur für dieses Skript nötig
  sharp = ((await import(paket)) as { default: SharpFn }).default;
} catch {
  console.error('Das Paket "sharp" ist nicht installiert. Bitte einmalig "npm install" ausführen.\nAlternative: Bilder auf https://squoosh.app verkleinern (WebP, 1600 px Breite).');
  process.exit(1);
}

if (!existsSync(SRC)) {
  mkdirSync(SRC, { recursive: true });
  console.log('Ordner "bilder-original" wurde angelegt. Bitte Fotos hineinlegen und den Befehl erneut ausführen.');
  process.exit(0);
}
mkdirSync(OUT, { recursive: true });

const files = readdirSync(SRC).filter((f) => /\.(jpe?g|png|webp|tiff?|heic|heif|avif)$/i.test(f));
if (!files.length) console.log('Keine Bilder in "bilder-original" gefunden.');
for (const f of files) {
  const name = parse(f).name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const target = join(OUT, `${name}.webp`);
  // rotate() übernimmt die Ausrichtung des Smartphones; Metadaten (z. B. GPS-Standort) werden dabei entfernt.
  const info = await sharp(join(SRC, f)).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(target);
  const before = statSync(join(SRC, f)).size;
  console.log(`✔ ${f} → bilder/galerie/${name}.webp  (${info.width}×${info.height}, ${(before / 1024).toFixed(0)} KB → ${(info.size / 1024).toFixed(0)} KB)`);
}
