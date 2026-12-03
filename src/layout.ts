/**
 * Seitengerüst: <head>, Kopfbereich mit Navigation, Fußbereich.
 * Alle Links werden relativ erzeugt – die Website funktioniert dadurch auch in einem Unterordner.
 */
import type { Content } from './lib/content.ts';
import { attr, esc, txt, plain, isPlaceholder, safeUrl, telHref } from './lib/html.ts';

export interface Ctx {
  c: Content;
  /** aktueller Pfad, z. B. "/verein/" */
  path: string;
  /** relativen Link vom aktuellen Pfad zu einem Zielpfad erzeugen */
  u: (target: string) => string;
  /** Erstellungszeitpunkt des Builds */
  now: Date;
}

export interface PageDef {
  path: string;
  title: string;
  description: string;
  nav?: string;
  noindex?: boolean;
  ogImage?: string;
  ogType?: string;
  priority?: number;
  bodyClass?: string;
  jsonld?: Record<string, unknown>;
  render: (ctx: Ctx) => string;
}

export const NAV: Array<{ path: string; label: string }> = [
  { path: '/', label: 'Start' },
  { path: '/verein/', label: 'Unser Verein' },
  { path: '/schiesssport/', label: 'Schießsport' },
  { path: '/vereinsleben/', label: 'Vereinsleben' },
  { path: '/termine/', label: 'Termine & News' },
  { path: '/galerie/', label: 'Galerie' },
  { path: '/kontakt/', label: 'Kontakt' },
];

export function relLink(from: string, to: string): string {
  const [toPath, hash = ''] = to.split('#');
  const fromParts = from.split('/').filter(Boolean);
  // "from" ist immer ein Verzeichnis ("/verein/") oder eine Datei auf Root-Ebene ("/404.html")
  const fromDir = from.endsWith('/') ? fromParts : fromParts.slice(0, -1);
  const toParts = toPath.split('/').filter(Boolean);
  let i = 0;
  while (i < fromDir.length && i < toParts.length && fromDir[i] === toParts[i]) i++;
  const up = fromDir.slice(i).map(() => '..');
  const down = toParts.slice(i);
  let rel = [...up, ...down].join('/');
  if (rel === '') rel = '.';
  if (toPath.endsWith('/') || down.length === 0) rel += '/';
  if (!rel.startsWith('.')) rel = './' + rel;
  return rel + (hash ? '#' + hash : '');
}

export function absUrl(c: Content, path: string): string {
  const base = plain(c.einstellungen.websiteUrl).replace(/\/+$/, '');
  return base + path;
}

function icon(name: 'menu' | 'close' | 'phone' | 'mail' | 'pin' | 'arrow' | 'external' | 'facebook' | 'instagram' | 'youtube' | 'link'): string {
  const paths: Record<string, string> = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  };
  return `<svg class="icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
export { icon };

export function logoPicture(ctx: Ctx, opts: { size: number; sizes: string; className?: string; eager?: boolean; alt?: string }): string {
  const { u } = ctx;
  return `<picture class="${opts.className ?? ''}">
  <source type="image/webp" srcset="${u('/bilder/logo/wappen-96.webp')} 96w, ${u('/bilder/logo/wappen-192.webp')} 192w, ${u('/bilder/logo/wappen-384.webp')} 384w, ${u('/bilder/logo/wappen-768.webp')} 768w" sizes="${opts.sizes}">
  <img src="${u('/bilder/logo/wappen-192.png')}" width="${opts.size}" height="${opts.size}" alt="${esc(opts.alt ?? '')}"${opts.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">
</picture>`;
}

function header(ctx: Ctx, active: string): string {
  const { u, c } = ctx;
  const items = NAV.map((n) => {
    const isActive = n.path === active;
    return `<li><a href="${u(n.path)}"${isActive ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`;
  }).join('');
  return `<a class="skip-link" href="#inhalt">Zum Inhalt springen</a>
<header class="site-header" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="${u('/')}">
      ${logoPicture(ctx, { size: 52, sizes: '52px', className: 'brand__logo', eager: true })}
      <span class="brand__text"><span class="brand__name">Sportschützen</span><span class="brand__sub">${esc(c.verein.ortsteil)} e. V.</span></span>
      <span class="sr-only"> – zur Startseite</span>
    </a>
    <nav class="main-nav" aria-label="Hauptnavigation">
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="hauptmenue" data-nav-toggle>
        <span class="nav-toggle__open">${icon('menu')}</span><span class="nav-toggle__close">${icon('close')}</span>
        <span class="nav-toggle__label">Menü</span>
      </button>
      <div class="nav-panel" id="hauptmenue" data-nav-panel>
        <ul class="nav-list">${items}</ul>
        <a class="btn btn--gold nav-panel__cta" href="${u('/mitglied-werden/')}"${active === '/mitglied-werden/' ? ' aria-current="page"' : ''}>Mitglied werden</a>
      </div>
    </nav>
  </div>
</header>`;
}

function footer(ctx: Ctx): string {
  const { u, c } = ctx;
  const v = c.verein;
  const socials = v.socialMedia.filter((s) => s.aktiv && !isPlaceholder(s.url));
  const socialIcon = (n: string) => {
    const k = n.toLowerCase();
    return k.includes('face') ? icon('facebook') : k.includes('insta') ? icon('instagram') : k.includes('you') ? icon('youtube') : icon('link');
  };
  const socialHtml = socials.length
    ? `<ul class="social">${socials.map((s) => `<li><a href="${esc(safeUrl(s.url))}" rel="noopener" target="_blank">${socialIcon(s.name)}<span>${esc(s.name)}</span><span class="sr-only"> (öffnet in neuem Tab)</span></a></li>`).join('')}</ul>`
    : `<p class="footer__muted"><span class="ph"><span class="ph__icon" aria-hidden="true">✎</span>Social-Media-Links folgen</span></p>`;
  return `<footer class="site-footer">
  <div class="footer__ornament" aria-hidden="true"></div>
  <div class="container footer__grid">
    <div class="footer__brand">
      ${logoPicture(ctx, { size: 96, sizes: '96px', className: 'footer__logo' })}
      <p class="footer__name">${esc(v.name)}</p>
      <p class="footer__tagline">${txt(v.leitspruch)}</p>
    </div>
    <div>
      <h2 class="footer__title">Kontakt</h2>
      <address class="footer__address">
        ${txt(v.adresse.strasse)}<br>
        ${txt(v.adresse.plz)} ${txt(v.adresse.ort)}<br>
        <span class="footer__muted">Ortsteil ${esc(v.ortsteil)}, Stadt ${esc(v.stadt)}</span>
      </address>
      <ul class="footer__contact">
        <li>${icon('phone')} ${isPlaceholder(v.kontakt.telefon) ? txt(v.kontakt.telefon) : `<a href="${telHref(v.kontakt.telefon)}">${esc(v.kontakt.telefon)}</a>`}</li>
        <li>${icon('mail')} ${isPlaceholder(v.kontakt.email) ? txt(v.kontakt.email) : `<a href="mailto:${attr(v.kontakt.email)}">${esc(v.kontakt.email)}</a>`}</li>
      </ul>
    </div>
    <div>
      <h2 class="footer__title">Schnellzugriff</h2>
      <ul class="footer__links">
        <li><a href="${u('/mitglied-werden/')}">Mitglied werden</a></li>
        <li><a href="${u('/termine/')}">Termine &amp; Neuigkeiten</a></li>
        <li><a href="${u('/schiesssport/#training')}">Trainingszeiten</a></li>
        <li><a href="${u('/downloads/')}">Downloads</a></li>
        <li><a href="${u('/kontakt/')}">Kontakt &amp; Anfahrt</a></li>
      </ul>
    </div>
    <div>
      <h2 class="footer__title">Folgen Sie uns</h2>
      ${socialHtml}
    </div>
  </div>
  <div class="footer__bottom">
    <div class="container footer__bottom-inner">
      <p>© ${ctx.now.getFullYear()} ${esc(v.name)}</p>
      <ul class="footer__legal">
        <li><a href="${u('/impressum/')}">Impressum</a></li>
        <li><a href="${u('/datenschutz/')}">Datenschutz</a></li>
        <li><a href="${u('/cookies/')}">Cookie-Informationen</a></li>
      </ul>
    </div>
  </div>
</footer>`;
}

export function renderPage(page: PageDef, ctx: Ctx): string {
  const { c, u } = ctx;
  const fullTitle = page.path === '/' ? `${c.verein.name} – Tradition, Sport und Gemeinschaft` : `${page.title} | ${c.verein.name}`;
  const canonical = absUrl(c, page.path);
  const ogImage = absUrl(c, page.ogImage ?? '/bilder/og-bild.jpg');
  const jsonld = page.jsonld ? `<script type="application/ld+json">${JSON.stringify(page.jsonld).replace(/</g, '\\u003c')}</script>` : '';
  const body = page.render(ctx);
  const vorschau = c.einstellungen.vorschau?.aktiv === true;
  const noindex = page.noindex || vorschau;
  const previewBar = vorschau
    ? `<div class="preview-bar" role="note"><div class="container preview-bar__inner"><span class="preview-bar__badge">In Vorbereitung</span><span>${txt(c.einstellungen.vorschau?.text || 'Diese Website befindet sich noch in Vorbereitung.')}</span></div></div>
<div class="preview-watermark" aria-hidden="true"></div>`
    : '';
  return `<!doctype html>
<html lang="de" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attr(fullTitle)}</title>
<meta name="description" content="${attr(page.description)}">
${noindex ? `<meta name="robots" content="noindex, ${vorschau ? 'nofollow' : 'follow'}">` : '<meta name="robots" content="index, follow">'}
<link rel="canonical" href="${attr(canonical)}">
<meta name="theme-color" content="#12321a">
<meta property="og:type" content="${page.ogType ?? 'website'}">
<meta property="og:locale" content="de_DE">
<meta property="og:site_name" content="${attr(c.verein.name)}">
<meta property="og:title" content="${attr(page.path === '/' ? c.verein.name : page.title)}">
<meta property="og:description" content="${attr(page.description)}">
<meta property="og:url" content="${attr(canonical)}">
<meta property="og:image" content="${attr(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Vereinswappen der ${attr(c.verein.name)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u('/favicon.ico')}" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${u('/favicon-32.png')}">
<link rel="apple-touch-icon" href="${u('/apple-touch-icon.png')}">
<link rel="manifest" href="${u('/site.webmanifest')}">
<link rel="preload" href="${u('/assets/fonts/source-sans-3-var.woff')}" as="font" type="font/woff" crossorigin>
<link rel="preload" href="${u('/assets/fonts/lora-var.woff')}" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="${u('/assets/css/site.css')}?v=${BUILD_ID}">
<script>document.documentElement.classList.replace('no-js','js')</script>
${jsonld}
</head>
<body class="${[page.bodyClass, vorschau ? 'is-preview' : ''].filter(Boolean).join(' ')}">
${previewBar}
${header(ctx, page.nav ?? page.path)}
<main id="inhalt" tabindex="-1">
${body}
</main>
${footer(ctx)}
<script src="${u('/assets/js/site.js')}?v=${BUILD_ID}" defer></script>
</body>
</html>
`;
}

export const BUILD_ID = Date.now().toString(36);

/** Typografie: „e. V.“ nicht umbrechen (außerhalb von <script>-Blöcken). */
export function typography(html: string): string {
  return html.split(/(<script[\s\S]*?<\/script>)/).map((part) => (part.startsWith('<script') ? part : part.replace(/e\. V\./g, 'e.&nbsp;V.'))).join('');
}
export { telHref };
