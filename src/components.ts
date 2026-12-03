/** Wiederverwendbare Bausteine für alle Seiten. */
import type { Ctx } from './layout.ts';
import { icon } from './layout.ts';
import type { Termin, Nachricht, Person, GalerieBild, Dokument, Seitenbild } from './lib/content.ts';
import { esc, txt, attr, isPlaceholder, plain, telHref, safeUrl } from './lib/html.ts';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MONATE_KURZ = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

export function datumLang(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
  return `${WOCHENTAGE[wd]}, ${d}. ${MONATE[m - 1]} ${y}`;
}
export function datumKurz(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`;
}

/** Kopfbereich für Unterseiten */
export function pageHero(ctx: Ctx, o: { eyebrow?: string; title: string; lead?: string; crumbs?: Array<{ label: string; path?: string }> }): string {
  const crumbs = [{ label: 'Start', path: '/' }, ...(o.crumbs ?? [{ label: plain(o.title) }])];
  return `<section class="page-hero">
  <div class="page-hero__rings" aria-hidden="true"></div>
  <div class="container page-hero__inner">
    <nav aria-label="Brotkrümelnavigation" class="breadcrumb"><ol>${crumbs
      .map((c, i) => (c.path && i < crumbs.length - 1 ? `<li><a href="${ctx.u(c.path)}">${esc(c.label)}</a></li>` : `<li aria-current="page">${esc(c.label)}</li>`))
      .join('')}</ol></nav>
    ${o.eyebrow ? `<p class="eyebrow eyebrow--light">${esc(o.eyebrow)}</p>` : ''}
    <h1>${txt(o.title)}</h1>
    ${o.lead ? `<p class="page-hero__lead">${txt(o.lead)}</p>` : ''}
  </div>
</section>`;
}

export function sectionHead(o: { eyebrow?: string; title: string; lead?: string; id?: string; center?: boolean; light?: boolean; level?: 2 | 3 }): string {
  const h = o.level ?? 2;
  return `<header class="section-head${o.center ? ' section-head--center' : ''}">
  ${o.eyebrow ? `<p class="eyebrow${o.light ? ' eyebrow--light' : ''}">${esc(o.eyebrow)}</p>` : ''}
  <h${h}${o.id ? ` id="${o.id}"` : ''}>${txt(o.title)}</h${h}>
  ${o.lead ? `<p class="section-head__lead">${txt(o.lead)}</p>` : ''}
</header>`;
}

/** Bild mit Lazy-Loading; Pfade aus den Inhaltsdateien beginnen mit /bilder/… */
export function img(ctx: Ctx, src: string, alt: string, o: { w?: number; h?: number; className?: string; eager?: boolean; sizes?: string } = {}): string {
  const s = plain(src);
  const href = /^https?:/i.test(s) ? s : ctx.u(s.startsWith('/') ? s : '/' + s);
  return `<img src="${esc(href)}" alt="${attr(alt)}" width="${o.w ?? 1200}" height="${o.h ?? 900}"${o.className ? ` class="${o.className}"` : ''}${o.eager ? '' : ' loading="lazy"'} decoding="async">`;
}

export function badge(label: string, kind = ''): string {
  return `<span class="badge${kind ? ' badge--' + kind : ''}">${esc(label)}</span>`;
}

export function terminItem(ctx: Ctx, t: Termin, o: { compact?: boolean; level?: 2 | 3 } = {}): string {
  const [y, m, d] = t.datum.split('-').map(Number);
  const h = o.level ?? 3;
  const zeit = t.uhrzeit ? `${t.uhrzeit}${t.endeUhrzeit ? '–' + t.endeUhrzeit : ''} Uhr` : 'ganztägig';
  const mehrtaegig = t.endeDatum !== t.datum ? ` bis ${datumKurz(t.endeDatum)}` : '';
  return `<li class="event${o.compact ? ' event--compact' : ''}" data-event data-end="${t.ende.toISOString()}" data-start="${t.start.toISOString()}">
  <div class="event__date" aria-hidden="true"><span class="event__day">${d}</span><span class="event__month">${MONATE_KURZ[m - 1]}</span><span class="event__year">${y}</span></div>
  <div class="event__body">
    <h${h} class="event__title">${txt(t.titel)} ${t.beispiel ? badge('Beispiel', 'sample') : ''}</h${h}>
    <p class="event__meta">
      <span><span class="sr-only">Datum: </span><time datetime="${t.start.toISOString()}">${datumLang(t.datum)}</time>${mehrtaegig}</span>
      <span><span class="sr-only">Uhrzeit: </span>${zeit}</span>
      ${t.ort ? `<span>${icon('pin')}<span class="sr-only">Ort: </span>${txt(t.ort)}</span>` : ''}
    </p>
    ${o.compact ? '' : `<div class="event__text prose">${t.html}</div>`}
    ${o.compact ? '' : `<p class="event__actions"><a class="link-arrow" href="${ctx.u(`/termine/${t.slug}.ics`)}" download>In meinen Kalender eintragen <span class="sr-only">(${attr(t.titel)})</span>${icon('arrow')}</a></p>`}
  </div>
</li>`;
}

export function newsCard(ctx: Ctx, n: Nachricht, level: 2 | 3 = 3): string {
  const bild = n.bild || '/bilder/platzhalter/allgemein-1.svg';
  return `<article class="card news-card">
  <a class="news-card__media" href="${ctx.u(`/neuigkeiten/${n.slug}/`)}" tabindex="-1" aria-hidden="true">${img(ctx, bild, '', { w: 1200, h: 900 })}</a>
  <div class="card__body">
    <p class="news-card__date"><time datetime="${n.datum}">${datumKurz(n.datum)}</time> ${n.beispiel ? badge('Beispiel', 'sample') : ''}</p>
    <h${level} class="news-card__title"><a href="${ctx.u(`/neuigkeiten/${n.slug}/`)}">${txt(n.titel)}</a></h${level}>
    ${n.teaser ? `<p>${txt(n.teaser)}</p>` : ''}
    <p class="news-card__more" aria-hidden="true">Weiterlesen ${icon('arrow')}</p>
  </div>
</article>`;
}

export function personCard(ctx: Ctx, p: Person): string {
  const tel = p.telefon && !isPlaceholder(p.telefon) ? `<a href="${telHref(p.telefon)}">${esc(p.telefon)}</a>` : p.telefon ? txt(p.telefon) : '';
  const mail = p.email && !isPlaceholder(p.email) ? `<a href="mailto:${attr(p.email)}">${esc(p.email)}</a>` : p.email ? txt(p.email) : '';
  return `<article class="person">
  ${img(ctx, p.foto || '/bilder/platzhalter/person.svg', p.foto ? plain(p.name) : '', { w: 400, h: 400, className: 'person__photo' })}
  <div>
    <p class="person__role">${txt(p.funktion)}</p>
    <h3 class="person__name">${txt(p.name)}</h3>
    <ul class="person__contact">
      ${tel ? `<li>${icon('phone')}<span class="sr-only">Telefon: </span>${tel}</li>` : ''}
      ${mail ? `<li>${icon('mail')}<span class="sr-only">E-Mail: </span>${mail}</li>` : ''}
    </ul>
    ${p.hinweis ? `<p class="person__note">${txt(p.hinweis)}</p>` : ''}
  </div>
</article>`;
}

export function galleryGrid(ctx: Ctx, bilder: GalerieBild[], kategorien: Array<{ id: string; name: string }>, o: { filter?: boolean; limit?: number } = {}): string {
  const list = o.limit ? bilder.slice(0, o.limit) : bilder;
  const name = (id: string) => kategorien.find((k) => k.id === id)?.name ?? id;
  const used = kategorien.filter((k) => bilder.some((b) => b.kategorie === k.id));
  const filter = o.filter
    ? `<div class="gallery-filter" role="group" aria-label="Galerie nach Kategorie filtern" data-gallery-filter>
    <button type="button" class="chip" aria-pressed="true" data-filter="alle">Alle</button>
    ${kategorien.map((k) => `<button type="button" class="chip" aria-pressed="false" data-filter="${esc(k.id)}"${used.includes(k) ? '' : ' data-empty'}>${esc(k.name)}</button>`).join('')}
  </div>
  <p class="sr-only" aria-live="polite" data-gallery-status></p>`
    : '';
  return `${filter}<ul class="gallery" data-gallery>
  ${list
    .map((b) => {
      const s = plain(b.datei);
      const href = ctx.u(s.startsWith('/') ? s : '/' + s);
      const caption = `${plain(b.titel)}${b.jahr ? ' (' + plain(b.jahr) + ')' : ''}`;
      return `<li class="gallery__item" data-category="${esc(b.kategorie)}">
    <a href="${esc(href)}" data-lightbox data-caption="${attr(caption)}" data-category-label="${attr(name(b.kategorie))}">
      ${img(ctx, b.datei, b.alt || b.titel, { w: 1200, h: 900 })}
      <span class="gallery__caption"><span class="gallery__cat">${esc(name(b.kategorie))}</span>${txt(b.titel)}</span>
    </a>
  </li>`;
    })
    .join('')}
</ul>`;
}

export function downloadList(ctx: Ctx, docs: Dokument[]): string {
  return `<ul class="downloads">${docs
    .map((d) => {
      const file = plain(d.datei);
      const exists = !!file && !isPlaceholder(d.datei) && existsSync(join(ctx.c.root, 'public', file.replace(/^\//, '')));
      const ext = (file.split('.').pop() || '').toUpperCase();
      return `<li class="download${exists ? '' : ' download--missing'}">
    <div class="download__icon" aria-hidden="true">${exists ? esc(ext || 'DOC') : '…'}</div>
    <div class="download__body">
      <h3 class="download__title">${txt(d.titel)}</h3>
      ${d.beschreibung ? `<p>${txt(d.beschreibung)}</p>` : ''}
    </div>
    ${exists
      ? `<a class="btn btn--outline btn--small" href="${esc(ctx.u(file))}" download>Herunterladen<span class="sr-only">: ${attr(d.titel)} (${esc(ext)})</span></a>`
      : `<span class="download__state">Dokument folgt</span>`}
  </li>`;
    })
    .join('')}</ul>`;
}

export function ctaBand(ctx: Ctx, o: { title: string; text: string; button: string; href: string; secondary?: { label: string; href: string } }): string {
  return `<section class="cta-band">
  <div class="cta-band__rings" aria-hidden="true"></div>
  <div class="container cta-band__inner reveal">
    <div>
      <h2>${txt(o.title)}</h2>
      <p>${txt(o.text)}</p>
    </div>
    <div class="cta-band__actions">
      <a class="btn btn--gold btn--large" href="${ctx.u(o.href)}">${esc(o.button)}</a>
      ${o.secondary ? `<a class="btn btn--ghost-light" href="${ctx.u(o.secondary.href)}">${esc(o.secondary.label)}</a>` : ''}
    </div>
  </div>
</section>`;
}

export function notice(html: string, kind: 'info' | 'warn' = 'info', title?: string): string {
  return `<div class="notice notice--${kind}" role="note">${title ? `<p class="notice__title">${esc(title)}</p>` : ''}${html}</div>`;
}

export function contactLines(ctx: Ctx): string {
  const v = ctx.c.verein;
  return `<ul class="contact-lines">
  <li>${icon('pin')}<div><strong>Anschrift</strong><br>${esc(v.name)}<br>${txt(v.adresse.strasse)}<br>${txt(v.adresse.plz)} ${txt(v.adresse.ort)}${v.adresse.zusatz ? '<br>' + txt(v.adresse.zusatz) : ''}</div></li>
  <li>${icon('phone')}<div><strong>Telefon</strong><br>${isPlaceholder(v.kontakt.telefon) ? txt(v.kontakt.telefon) : `<a href="${telHref(v.kontakt.telefon)}">${esc(v.kontakt.telefon)}</a>`}${v.kontakt.erreichbarkeit ? `<br><span class="muted">${txt(v.kontakt.erreichbarkeit)}</span>` : ''}</div></li>
  <li>${icon('mail')}<div><strong>E-Mail</strong><br>${isPlaceholder(v.kontakt.email) ? txt(v.kontakt.email) : `<a href="mailto:${attr(v.kontakt.email)}">${esc(v.kontakt.email)}</a>`}</div></li>
</ul>`;
}

export { safeUrl };

/** Bild aus content/seitenbilder.json mit optionaler Bildunterschrift */
export function figure(ctx: Ctx, b: Seitenbild, o: { w?: number; h?: number } = {}): string {
  return `<figure class="feature-image reveal">
  ${img(ctx, b.datei, b.alt, o)}
  ${b.bildunterschrift ? `<figcaption>${txt(b.bildunterschrift)}</figcaption>` : ''}
</figure>`;
}

/** Aufzählung "**Titel** – Text" als Karten: Gedankenstrich nach dem Titel entfernen */
export function valuesList(html: string): string {
  return `<div class="values reveal">${html.replace(/<\/strong>\s*[–-]\s*/g, '</strong>')}</div>`;
}
