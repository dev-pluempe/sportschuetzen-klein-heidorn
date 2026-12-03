/**
 * Erzeugt die fertige Website im Ordner dist/.
 *
 *   npm run build      →  einmalig bauen
 *   npm run dev        →  bauen, lokal anzeigen und bei Änderungen automatisch neu bauen
 *
 * Benötigt nur Node.js (Version 22.18 oder neuer) – keine weiteren Pakete.
 */
import { rmSync, mkdirSync, writeFileSync, cpSync, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from './lib/content.ts';
import type { Content } from './lib/content.ts';
import { renderPage, relLink, absUrl, typography } from './layout.ts';
import type { PageDef, Ctx } from './layout.ts';
import { ics } from './lib/ics.ts';
import { plain, isPlaceholder } from './lib/html.ts';
import { startseite, startJsonLd } from './pages/start.ts';
import { verein } from './pages/verein.ts';
import { schiesssport } from './pages/schiesssport.ts';
import { vereinsleben, galerie } from './pages/vereinsleben.ts';
import { termine, termineJsonLd, neuigkeitenIndex, newsPage } from './pages/termine.ts';
import { mitglied, downloads } from './pages/mitglied.ts';
import { kontakt, formularAktiv } from './pages/kontakt.ts';
import { impressum, datenschutz, cookies, fehlerseite } from './pages/rechtliches.ts';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Absolute Pfade (href="/…", src="/…") in relative Pfade umwandeln – z. B. Links aus Markdown-Texten. */
function relativize(html: string, from: string, u: (p: string) => string): string {
  return html.replace(/\b(href|src)="(\/(?!\/)[^"]*)"/g, (_m, a: string, p: string) => `${a}="${u(p)}"`);
}

function basePath(c: Content): string {
  try {
    const p = new URL(plain(c.einstellungen.websiteUrl)).pathname;
    return p.endsWith('/') ? p : p + '/';
  } catch {
    return '/';
  }
}

export interface BuildResult { pages: number; placeholders: number; ms: number; warnings: string[] }

export function build(opts: { quiet?: boolean } = {}): BuildResult {
  const t0 = Date.now();
  const log = (...a: unknown[]) => { if (!opts.quiet) console.log(...a); };
  const warnings: string[] = [];
  const c = loadContent(ROOT);
  const dist = join(ROOT, 'dist');
  const now = new Date();

  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  cpSync(join(ROOT, 'public'), dist, {
    recursive: true,
    filter: (src) => !/(^|[\\/])(\.gitkeep|LIESMICH\.txt|\.DS_Store)$/.test(src),
  });

  // Kontaktformular-Backend nur ausliefern, wenn es aktiviert ist
  const apiDir = join(dist, 'api');
  if (formularAktiv({ c } as Ctx)) {
    const f = c.einstellungen.kontaktformular;
    const phpStr = (s: string) => "'" + plain(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
    let host = 'localhost';
    try { host = new URL(plain(c.einstellungen.websiteUrl)).hostname; } catch { /* Platzhalter */ }
    writeFileSync(join(apiDir, 'konfiguration.php'), `<?php
// Automatisch erzeugt aus content/einstellungen.json – bitte dort ändern.
return [
  'empfaenger' => ${phpStr(f.empfaengerEmail)},
  'absender' => ${phpStr(f.absenderEmail || 'noreply@' + host)},
  'betreff_praefix' => ${phpStr(f.betreffPraefix || '[Website]')},
  'vereinsname' => ${phpStr(c.verein.name)},
  'erfolgsseite' => ${phpStr(basePath(c) + 'kontakt/?status=gesendet#formular')},
  'fehlerseite' => ${phpStr(basePath(c) + 'kontakt/?status=fehler#formular')},
];
`);
  } else {
    rmSync(apiDir, { recursive: true, force: true });
  }

  // Optionales Redaktionssystem (Decap CMS)
  if (c.einstellungen.cms.aktiv) {
    cpSync(join(ROOT, 'cms', 'admin'), join(dist, 'admin'), { recursive: true });
    const cfgPath = join(dist, 'admin', 'config.yml');
    const cfg = readFileSync(cfgPath, 'utf8')
      .replaceAll('__GITHUB_REPO__', c.einstellungen.cms.githubRepo || 'BENUTZER/REPOSITORY')
      .replaceAll('__BRANCH__', c.einstellungen.cms.branch || 'main')
      .replaceAll('__SITE_URL__', plain(c.einstellungen.websiteUrl));
    writeFileSync(cfgPath, cfg);
  }

  // Seiten zusammenstellen
  const pages: PageDef[] = [
    { ...startseite, jsonld: undefined },
    verein, schiesssport, vereinsleben, termine, neuigkeitenIndex,
    ...c.nachrichten.map(newsPage),
    galerie, mitglied, kontakt, downloads, impressum, datenschutz, cookies, fehlerseite,
  ];

  const base = basePath(c);
  for (const page of pages) {
    const is404 = page.path === '/404.html';
    // Die Fehlerseite kann unter jeder Adresse erscheinen → dort absolute Pfade verwenden.
    const u = is404 ? (p: string) => base + p.replace(/^\//, '') : (p: string) => relLink(page.path, p);
    const ctx: Ctx = { c, path: page.path, u, now };
    const def: PageDef = page.path === '/' ? { ...page, jsonld: startJsonLd(ctx) } : page.path === '/termine/' ? { ...page, jsonld: termineJsonLd(c, now) } : page;
    const rendered = renderPage(def, ctx);
    // Die Fehlerseite erzeugt bereits vollständige Pfade (inkl. Unterordner) – nicht erneut umwandeln.
    const html = typography(is404 ? rendered : relativize(rendered, page.path, u));
    const out = page.path.endsWith('/') ? join(dist, page.path, 'index.html') : join(dist, page.path);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, html);
  }

  // Kalenderdateien
  let domain = 'sportschuetzen-klein-heidorn.local';
  try { domain = new URL(plain(c.einstellungen.websiteUrl)).hostname || domain; } catch { /* Platzhalter */ }
  mkdirSync(join(dist, 'termine'), { recursive: true });
  for (const t of c.termine) {
    writeFileSync(join(dist, 'termine', `${t.slug}.ics`), ics(t, { domain, vereinsname: c.verein.name, url: absUrl(c, '/termine/') }));
  }

  // sitemap.xml & robots.txt
  const today = now.toISOString().slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${absUrl(c, p.path)}</loc><lastmod>${today}</lastmod><priority>${(p.priority ?? 0.5).toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`;
  writeFileSync(join(dist, 'sitemap.xml'), sitemap);
  const vorschau = c.einstellungen.vorschau?.aktiv === true;
  writeFileSync(join(dist, 'robots.txt'), vorschau
    ? `# Vorschau-Modus: Suchmaschinen bitte nicht aufnehmen
User-agent: *
Disallow: /
`
    : `User-agent: *
Allow: /
Disallow: ${base}admin/
Disallow: ${base}api/

Sitemap: ${absUrl(c, '/sitemap.xml')}
`);
  writeFileSync(join(dist, 'site.webmanifest'), JSON.stringify({
    name: c.verein.name, short_name: 'SpS Klein Heidorn', lang: 'de', start_url: './', display: 'browser',
    background_color: '#ffffff', theme_color: '#12321a',
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }],
  }, null, 2));

  if (isPlaceholder(c.einstellungen.websiteUrl)) warnings.push('websiteUrl ist noch ein Platzhalter (content/einstellungen.json) – Sitemap, Open-Graph-Links und Canonical-URLs verwenden ihn.');
  if (vorschau) warnings.push('Vorschau-Modus ist aktiv (Wasserzeichen „In Vorbereitung“, Suchmaschinen ausgesperrt). Zum Start in content/einstellungen.json → vorschau.aktiv auf false setzen.');
  if (!formularAktiv({ c } as Ctx)) warnings.push('Kontaktformular ist nicht aktiv – Besucher sehen einen deutlichen Hinweis, dass keine Nachrichten übermittelt werden.');

  const count = writePlaceholderReport(c, warnings);
  const ms = Date.now() - t0;
  log(`✔ Website erstellt: ${pages.length} Seiten, ${c.termine.length} Termine, ${c.nachrichten.length} Nachrichten in ${ms} ms → dist/`);
  log(`✎ Offene Platzhalter: ${count} (Übersicht: docs/PLATZHALTER.md)`);
  for (const w of warnings) log(`⚠ ${w}`);
  return { pages: pages.length, placeholders: count, ms, warnings };
}

/** Sucht alle [[Platzhalter]] in content/ und schreibt docs/PLATZHALTER.md. */
function writePlaceholderReport(c: Content, warnings: string[]): number {
  const rows: Array<{ file: string; line: number; text: string }> = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(json|md)$/.test(name) && !name.startsWith('_')) {
        readFileSync(p, 'utf8').split('\n').forEach((l, i) => {
          for (const m of l.matchAll(/\[\[([^\]]+?)\]\]/g)) rows.push({ file: relative(c.root, p).split('\\').join('/'), line: i + 1, text: m[1] });
        });
      }
    }
  };
  walk(join(c.root, 'content'));
  // Platzhalter, die direkt in Seitenvorlagen stehen
  const srcPages = join(c.root, 'src', 'pages');
  for (const name of readdirSync(srcPages)) {
    readFileSync(join(srcPages, name), 'utf8').split('\n').forEach((l, i) => {
      for (const m of l.matchAll(/txt\('\[\[([^\]]+?)\]\]'\)/g)) rows.push({ file: `src/pages/${name}`, line: i + 1, text: m[1] });
    });
  }
  const missingDocs = c.downloads.filter((d) => !existsSync(join(c.root, 'public', plain(d.datei).replace(/^\//, ''))));
  const rel = (f: string) => relative(c.root, f).split('\\').join('/');
  const beispiele = [...c.termine.filter((t) => t.beispiel).map((t) => rel(t.file)), ...c.nachrichten.filter((n) => n.beispiel).map((n) => rel(n.file))];
  const platzhalterBilder = c.galerie.bilder.filter((b) => b.datei.includes('/platzhalter/')).length;

  const byFile = new Map<string, typeof rows>();
  for (const r of rows) byFile.set(r.file, [...(byFile.get(r.file) ?? []), r]);

  const md = `# Offene Platzhalter

> Diese Datei wird bei jedem \`npm run build\` automatisch neu erstellt. Bitte nicht von Hand bearbeiten.
> Stand: ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}

**${rows.length} Textplatzhalter** · **${missingDocs.length} fehlende Dokumente** · **${beispiele.length} Beispieleinträge** · **${platzhalterBilder} Platzhalterbilder in der Galerie**

Platzhalter stehen in den Inhaltsdateien in doppelten eckigen Klammern, z. B. \`[[Telefonnummer]]\`.
Ersetzen Sie den gesamten Ausdruck einschließlich der Klammern durch die echte Angabe.

## Technische Einstellungen

${warnings.map((w) => `- ⚠ ${w}`).join('\n') || '- Keine offenen Punkte.'}
${typeof c.einstellungen.karte.breitengrad !== 'number' ? '- ⚠ Kartenkoordinaten fehlen (content/einstellungen.json → karte). Bis dahin wird ein Hinweis statt der Karte angezeigt.' : ''}

## Textplatzhalter nach Datei

${[...byFile.entries()].map(([file, list]) => `### \`${file}\`\n\n| Zeile | Platzhalter |\n|---:|---|\n${list.map((r) => `| ${r.line} | ${r.text.replace(/\|/g, '\\|')} |`).join('\n')}`).join('\n\n')}

## Fehlende Dokumente (Downloadbereich)

Legen Sie die PDF-Dateien unter dem angegebenen Pfad im Ordner \`public/\` ab. Bis dahin erscheint „Dokument folgt“.

${missingDocs.map((d) => `- **${plain(d.titel)}** → \`public${plain(d.datei)}\``).join('\n') || '- Alle Dokumente vorhanden.'}

## Beispieleinträge (ersetzen oder löschen)

${beispiele.map((b) => `- \`${b}\``).join('\n') || '- Keine.'}

## Bilder

- ${platzhalterBilder} Galerie-Einträge zeigen noch Platzhalterbilder (\`content/galerie.json\`).
- Weitere Platzhalterbilder werden auf Startseite, „Unser Verein“, „Schießsport“, „Vereinsleben“ und „Mitglied werden“ verwendet (Dateien in \`public/bilder/platzhalter/\`). Am einfachsten ersetzen Sie sie, indem Sie in \`content/vereinsleben.json\` bzw. \`content/schiesssport.json\` auf eigene Fotos verweisen – siehe docs/INHALTSPFLEGE.md.
`;
  writeFileSync(join(c.root, 'docs', 'PLATZHALTER.md'), md.replace(/\n{3,}/g, '\n\n'));
  return rows.length;
}

// Direkt aufgerufen? → bauen
const sameFile = (a: string, b: string) => (process.platform === 'win32' ? resolve(a).toLowerCase() === resolve(b).toLowerCase() : resolve(a) === resolve(b));
if (process.argv[1] && sameFile(fileURLToPath(import.meta.url), process.argv[1])) {
  try {
    build();
  } catch (e) {
    console.error('\n✖ Die Website konnte nicht erstellt werden:\n');
    console.error((e as Error).message);
    process.exit(1);
  }
}
