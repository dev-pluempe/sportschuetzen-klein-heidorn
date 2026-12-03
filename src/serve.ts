/**
 * Lokale Vorschau:  npm run dev
 * Baut die Website, startet einen kleinen Webserver und baut bei jeder Änderung
 * in content/, public/ oder src/ automatisch neu. Danach im Browser die Seite neu laden.
 *
 *   npm run vorschau   →  nur anzeigen (ohne erneutes Bauen)
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { watch } from 'node:fs';
import { join, extname, resolve, sep, posix } from 'node:path';
import { build, ROOT } from './build.ts';

const PORT = Number(process.env.PORT ?? 4321);
const DIST = join(ROOT, 'dist');
const watchMode = !process.argv.includes('--no-watch');

/** Unterordner der echten Website (z. B. GitHub Pages: /sportschuetzen-klein-heidorn/) – wird lokal ebenfalls bedient. */
function basePath(): string {
  try {
    const url = JSON.parse(readFileSync(join(ROOT, 'content', 'einstellungen.json'), 'utf8')).websiteUrl.replace(/\[\[|\]\]/g, '');
    return new URL(url).pathname.replace(/\/?$/, '/');
  } catch { return '/'; }
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.pdf': 'application/pdf', '.ics': 'text/calendar; charset=utf-8', '.yml': 'text/yaml; charset=utf-8',
};

function safeBuild(): void {
  try { build(); } catch (e) { console.error('\n✖ Fehler beim Erstellen:\n' + (e as Error).message + '\n'); }
}

if (watchMode) safeBuild();

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    // URL-Pfade immer mit "/" auswerten – unabhängig vom Betriebssystem (Windows nutzt "\\")
    const base = basePath();
    let pathname = url.pathname;
    if (base !== '/' && (pathname + '/').startsWith(base)) pathname = '/' + pathname.slice(base.length);
    const p = posix.normalize(decodeURIComponent(pathname));
    let file = resolve(DIST, '.' + p);
    if (file !== DIST && !file.startsWith(DIST + sep)) { res.writeHead(403).end(); return; }
    try {
      const s = await stat(file);
      if (s.isDirectory()) {
        if (!url.pathname.endsWith('/')) { res.writeHead(301, { Location: url.pathname + '/' + url.search }).end(); return; }
        file = join(file, 'index.html');
      }
    } catch { /* weiter unten 404 */ }
    if (req.method === 'POST' && p.endsWith('.php')) {
      res.writeHead(501, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, fehler: 'PHP wird in der lokalen Vorschau nicht ausgeführt. Bitte auf dem Webserver testen.' }));
      return;
    }
    const body = await readFile(file).catch(() => null);
    if (!body) {
      res.writeHead(404, { 'Content-Type': TYPES['.html'] });
      res.end(await readFile(join(DIST, '404.html')).catch(() => 'Nicht gefunden'));
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
}).listen(PORT, () => {
  console.log(`\n➜ Vorschau läuft:  http://localhost:${PORT}/   (beenden mit Strg+C)\n`);
});

if (watchMode) {
  let timer: NodeJS.Timeout | undefined;
  for (const dir of ['content', 'public', 'src', 'cms']) {
    watch(join(ROOT, dir), { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => { console.log('↻ Änderung erkannt – baue neu …'); safeBuild(); }, 200);
    });
  }
}
