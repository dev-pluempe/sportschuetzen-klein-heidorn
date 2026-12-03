import type { PageDef, Ctx } from '../layout.ts';
import { icon, absUrl } from '../layout.ts';
import type { Content, Nachricht } from '../lib/content.ts';
import { txt, plain, isPlaceholder } from '../lib/html.ts';
import { pageHero, sectionHead, terminItem, newsCard, img, datumLang, badge, notice } from '../components.ts';
import { subnav } from './verein.ts';

export const termine: PageDef = {
  path: '/termine/',
  title: 'Termine & Neuigkeiten',
  description: 'Veranstaltungskalender und Vereinsnachrichten der Sportschützen Klein Heidorn e. V.: kommende Termine mit Datum, Uhrzeit und Ort sowie Rückblicke auf vergangene Veranstaltungen.',
  priority: 0.9,
  render(ctx: Ctx) {
    const { c, u, now } = ctx;
    const upcoming = c.termine.filter((t) => t.ende.getTime() >= now.getTime());
    const past = c.termine.filter((t) => t.ende.getTime() < now.getTime()).reverse();
    return `
${pageHero(ctx, { eyebrow: 'Kalender', title: 'Termine & Neuigkeiten', lead: 'Was im Verein ansteht – und was zuletzt los war.', crumbs: [{ label: 'Termine & Neuigkeiten' }] })}
${subnav([['kommende-termine', 'Kommende Termine'], ['nachrichten', 'Vereinsnachrichten'], ['vergangene-termine', 'Vergangene Veranstaltungen']])}

<section class="section" aria-labelledby="kommende-termine">
  <div class="container container--mid">
    ${sectionHead({ eyebrow: 'Veranstaltungskalender', title: 'Kommende Termine', id: 'kommende-termine' })}
    <ul class="events events--full" data-events-upcoming>${upcoming.map((t) => terminItem(ctx, t)).join('')}</ul>
    <p class="empty" data-events-empty${upcoming.length ? ' hidden' : ''}>Derzeit sind keine kommenden Termine eingetragen. Schauen Sie bald wieder vorbei!</p>
    <p class="hint">Tipp: Über „In meinen Kalender eintragen“ übernehmen Sie einen Termin direkt in Ihren Kalender (z. B. Outlook, Google- oder Apple-Kalender).</p>
  </div>
</section>

<section class="section section--alt" aria-labelledby="nachrichten">
  <div class="container">
    <div class="section-head-row">
      ${sectionHead({ eyebrow: 'Aktuelles', title: 'Vereinsnachrichten', id: 'nachrichten' })}
      <a class="btn btn--outline" href="${u('/neuigkeiten/')}">Alle Nachrichten</a>
    </div>
    ${c.nachrichten.length ? `<div class="grid grid--3">${c.nachrichten.slice(0, 6).map((n) => newsCard(ctx, n)).join('')}</div>` : '<p class="empty">Derzeit gibt es keine Neuigkeiten.</p>'}
  </div>
</section>

<section class="section" aria-labelledby="vergangene-termine">
  <div class="container container--mid">
    ${sectionHead({ eyebrow: 'Rückblick', title: 'Vergangene Veranstaltungen', id: 'vergangene-termine' })}
    <ul class="events events--full events--past" data-events-past>${past.map((t) => terminItem(ctx, t)).join('')}</ul>
    <p class="empty" data-events-past-empty${past.length ? ' hidden' : ''}>Noch keine vergangenen Veranstaltungen eingetragen.</p>
  </div>
</section>
`;
  },
};

export function termineJsonLd(c: Content, now: Date): Record<string, unknown> | undefined {
  const events = c.termine
    .filter((t) => !t.beispiel && t.ende.getTime() >= now.getTime() && !isPlaceholder(t.titel))
    .map((t) => ({
      '@type': 'Event',
      name: plain(t.titel),
      startDate: t.ganztags ? t.datum : t.start.toISOString(),
      endDate: t.ganztags ? t.endeDatum : t.ende.toISOString(),
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      location: { '@type': 'Place', name: plain(t.ort) || c.verein.name, address: { '@type': 'PostalAddress', addressLocality: 'Wunstorf', addressCountry: 'DE' } },
      organizer: { '@type': 'SportsClub', name: c.verein.name, url: absUrl(c, '/') },
      url: absUrl(c, '/termine/'),
    }));
  return events.length ? { '@context': 'https://schema.org', '@graph': events } : undefined;
}

export const neuigkeitenIndex: PageDef = {
  path: '/neuigkeiten/',
  title: 'Neuigkeiten',
  description: 'Alle Vereinsnachrichten der Sportschützen Klein Heidorn e. V. im Überblick.',
  priority: 0.7,
  nav: '/termine/',
  render(ctx: Ctx) {
    const { c } = ctx;
    return `
${pageHero(ctx, { eyebrow: 'Aktuelles', title: 'Neuigkeiten', lead: 'Berichte und Nachrichten aus unserem Verein.', crumbs: [{ label: 'Termine & Neuigkeiten', path: '/termine/' }, { label: 'Neuigkeiten' }] })}
<section class="section">
  <div class="container">
    ${c.nachrichten.length ? `<div class="grid grid--3">${c.nachrichten.map((n) => newsCard(ctx, n, 2)).join('')}</div>` : '<p class="empty">Derzeit gibt es keine Neuigkeiten.</p>'}
  </div>
</section>`;
  },
};

export function newsPage(n: Nachricht): PageDef {
  return {
    path: `/neuigkeiten/${n.slug}/`,
    title: plain(n.titel) || 'Nachricht',
    description: plain(n.teaser) || `Neuigkeiten der Sportschützen Klein Heidorn e. V. vom ${n.datum}.`,
    nav: '/termine/',
    ogType: 'article',
    ogImage: n.bild && /\.(jpe?g|png|webp)$/i.test(n.bild) ? plain(n.bild) : undefined,
    priority: 0.5,
    render(ctx: Ctx) {
      const { c, u } = ctx;
      const idx = c.nachrichten.indexOf(n);
      const newer = idx > 0 ? c.nachrichten[idx - 1] : undefined;
      const older = idx < c.nachrichten.length - 1 ? c.nachrichten[idx + 1] : undefined;
      return `
${pageHero(ctx, { eyebrow: datumLang(n.datum), title: n.titel, crumbs: [{ label: 'Termine & Neuigkeiten', path: '/termine/' }, { label: 'Neuigkeiten', path: '/neuigkeiten/' }, { label: plain(n.titel) || 'Nachricht' }] })}
<article class="section">
  <div class="container container--narrow">
    ${n.beispiel ? notice('<p>Dies ist ein Beispieleintrag. Bitte ersetzen oder löschen Sie ihn (Ordner <code>content/neuigkeiten</code>).</p>', 'warn') : ''}
    ${n.teaser ? `<p class="article__lead">${txt(n.teaser)} ${n.beispiel ? badge('Beispiel', 'sample') : ''}</p>` : ''}
    ${n.bild ? `<figure class="article__image">${img(ctx, n.bild, n.bildAlt, { eager: true })}${n.bildAlt ? `<figcaption>${txt(n.bildAlt)}</figcaption>` : ''}</figure>` : ''}
    <div class="prose">${n.html}</div>
    <nav class="article__nav" aria-label="Weitere Nachrichten">
      ${newer ? `<a href="${u(`/neuigkeiten/${newer.slug}/`)}" rel="prev">← Neuere Nachricht</a>` : '<span></span>'}
      <a href="${u('/neuigkeiten/')}">Alle Nachrichten</a>
      ${older ? `<a href="${u(`/neuigkeiten/${older.slug}/`)}" rel="next">Ältere Nachricht →</a>` : '<span></span>'}
    </nav>
    <p><a class="link-arrow" href="${u('/termine/')}">Zu den Terminen ${icon('arrow')}</a></p>
  </div>
</article>`;
    },
  };
}
