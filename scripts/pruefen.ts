/**
 * Qualitätsprüfung der fertigen Website (Ordner dist/):  npm run pruefen
 *
 * Prüft u. a.: interne Links und Sprungmarken, eingebundene Bilder/Dateien,
 * Seitentitel und Beschreibungen, Alternativtexte, Überschriften-Struktur,
 * doppelte IDs, Sitemap und robots.txt.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const errors: string[] = [];
// Unterordner aus der Website-Adresse (z. B. GitHub Pages: /sportschuetzen-klein-heidorn/)
let BASE = '/';
try {
  const url = JSON.parse(readFileSync(join(ROOT, 'content', 'einstellungen.json'), 'utf8')).websiteUrl.replace(/\[\[|\]\]/g, '');
  BASE = new URL(url).pathname.replace(/\/?$/, '/');
} catch { /* Platzhalter → Wurzelverzeichnis */ }
const fromBase = (p: string) => join(DIST, p.startsWith(BASE) ? p.slice(BASE.length) : p);
const warnings: string[] = [];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const idsByFile = new Map<string, Set<string>>();
for (const f of htmlFiles) {
  const html = readFileSync(f, 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) errors.push(`${relative(DIST, f)}: doppelte IDs ${[...new Set(dup)].join(', ')}`);
  idsByFile.set(f, new Set(ids));
}

let linkCount = 0;
for (const f of htmlFiles) {
  const rel = relative(DIST, f);
  const html = readFileSync(f, 'utf8');
  const is404 = rel === '404.html';

  // Grundlegende SEO- und Barrierefreiheits-Prüfungen
  const title = (/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '').replace(/&[a-z]+;|&#\d+;/g, ' ');
  if (!title.trim()) errors.push(`${rel}: <title> fehlt`);
  else if (title.length > 90) warnings.push(`${rel}: Seitentitel ist lang (${title.length} Zeichen)`);
  const desc = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '';
  if (!desc) errors.push(`${rel}: Meta-Beschreibung fehlt`);
  if (!/<html lang="de"/.test(html)) errors.push(`${rel}: Sprachangabe lang="de" fehlt`);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) errors.push(`${rel}: ${h1} Hauptüberschriften (<h1>) – erwartet genau 1`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) errors.push(`${rel}: Bild ohne alt-Attribut: ${m[0].slice(0, 80)}`);
  // Überschriftenebenen nicht überspringen (z. B. h2 → h4)
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) { warnings.push(`${rel}: Überschriftenebene springt von h${levels[i - 1]} auf h${levels[i]}`); break; }

  // Links und eingebundene Dateien
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(url)) {
      if (/^javascript:/i.test(url)) errors.push(`${rel}: javascript:-Link gefunden`);
      continue;
    }
    linkCount++;
    const [pathPart, hash] = url.split('#');
    const clean = pathPart.split('?')[0];
    let target: string;
    if (clean === '') target = f;
    else if (is404 && clean.startsWith('/')) target = fromBase(clean);
    else target = resolve(dirname(f), clean);
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    if (!existsSync(target)) { errors.push(`${rel}: Link-Ziel fehlt → ${url}`); continue; }
    if (hash && target.endsWith('.html')) {
      const ids = idsByFile.get(target);
      if (ids && !ids.has(hash)) errors.push(`${rel}: Sprungmarke #${hash} existiert nicht in ${relative(DIST, target)}`);
    }
  }
  // srcset
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const u = part.trim().split(/\s+/)[0];
      const sp = u.split('?')[0];
      if (!existsSync(is404 && sp.startsWith('/') ? fromBase(sp) : resolve(dirname(f), sp))) errors.push(`${rel}: srcset-Datei fehlt → ${u}`);
    }
  }
}

// Sitemap & robots.txt
const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : '';
if (!sitemap.includes('<urlset')) errors.push('sitemap.xml fehlt oder ist ungültig');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].length;
if (!existsSync(join(DIST, 'robots.txt'))) errors.push('robots.txt fehlt');

// Dateigrößen (Ladezeit)
let total = 0;
for (const f of files) {
  const size = statSync(f).size;
  total += size;
  if (/\.(jpe?g|png|webp)$/i.test(f) && size > 400 * 1024) warnings.push(`${relative(DIST, f)} ist ${(size / 1024).toFixed(0)} KB groß – bitte verkleinern (npm run bilder)`);
}
const home = statSync(join(DIST, 'index.html')).size + statSync(join(DIST, 'assets/css/site.css')).size + statSync(join(DIST, 'assets/js/site.js')).size;

console.log(`Geprüft: ${htmlFiles.length} HTML-Seiten, ${linkCount} interne Verweise, ${locs} Einträge in der Sitemap.`);
console.log(`Gesamtgröße: ${(total / 1024 / 1024).toFixed(2)} MB · Startseite (HTML+CSS+JS, ohne Bilder/Schriften): ${(home / 1024).toFixed(0)} KB`);
for (const w of warnings) console.log('⚠ ' + w);
if (errors.length) {
  for (const e of errors) console.log('✖ ' + e);
  console.log(`\n${errors.length} Fehler gefunden.`);
  process.exit(1);
}
console.log('✔ Keine Fehler gefunden.');
