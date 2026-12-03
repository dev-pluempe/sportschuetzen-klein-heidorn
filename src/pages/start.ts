import type { PageDef, Ctx } from '../layout.ts';
import { logoPicture, icon, absUrl } from '../layout.ts';
import { text } from '../lib/content.ts';
import { txt, esc, isPlaceholder, plain } from '../lib/html.ts';
import { sectionHead, terminItem, newsCard, galleryGrid, ctaBand, img } from '../components.ts';

const pillarIcons = {
  tradition: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 6c6 6 9 12 9 18s-4 12-9 18c-5-6-9-12-9-18s3-12 9-18z"/><path d="M24 12v30M24 22l-5-4M24 28l6-5M24 34l-5-4"/></svg>',
  sport: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="1.5" fill="currentColor"/></svg>',
  gemeinschaft: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="5"/><circle cx="32" cy="16" r="5"/><circle cx="24" cy="22" r="5.5"/><path d="M8 36c0-6 4-10 8-10M40 36c0-6-4-10-8-10M14 40c0-7 4.5-11 10-11s10 4 10 11"/></svg>',
};

export const startseite: PageDef = {
  path: '/',
  title: 'Startseite',
  description: 'Sportschützen Klein Heidorn e. V. – Ihr Schießsportverein in Klein Heidorn, Stadt Wunstorf. Tradition, Sport und Gemeinschaft seit 1962. Termine, Neuigkeiten und Informationen zur Mitgliedschaft.',
  priority: 1.0,
  jsonld: undefined,
  render(ctx: Ctx) {
    const { c, u } = ctx;
    const v = c.verein;
    const begr = text(c, 'start-begruessung');
    const vorst = text(c, 'start-vorstellung');
    const leben = text(c, 'start-vereinsleben');
    const upcoming = c.termine.filter((t) => t.ende.getTime() >= ctx.now.getTime()).slice(0, 6);
    const news = c.nachrichten.slice(0, 3);
    const titel = plain(begr.titel);
    const titelHtml = titel.includes(v.name)
      ? esc(titel).replace(esc(v.name), `<span class="hero__name">${esc(v.name)}</span>`)
      : txt(begr.titel);

    return `
<section class="hero">
  <div class="hero__rings" aria-hidden="true"></div>
  <div class="container hero__inner">
    <div class="hero__crest">
      ${logoPicture(ctx, { size: 520, sizes: '(min-width: 1000px) 440px, (min-width: 600px) 340px, 68vw', className: 'hero__logo', eager: true, alt: `Vereinswappen der ${v.name} mit Adler, Schießscheibe, Eichenlaub und der Jahreszahl 1962` })}
    </div>
    <div class="hero__content">
      <p class="eyebrow eyebrow--light">Schießsportverein in ${esc(v.ortsteil)} · ${esc(v.stadt)}</p>
      <h1>${titelHtml}</h1>
      <div class="hero__lead">${begr.html}</div>
      <div class="hero__actions">
        <a class="btn btn--gold btn--large" href="${u('/mitglied-werden/')}">Mitglied werden</a>
        <a class="btn btn--ghost-light btn--large" href="${u('/termine/')}">Termine &amp; Neuigkeiten</a>
      </div>
    </div>
  </div>
  <div class="hero__band">
    <ul class="container hero__facts">
      <li><span class="hero__fact-value">1962</span><span class="hero__fact-label">Jahreszahl in unserem Wappen</span></li>
      <li><span class="hero__fact-value">${esc(v.ortsteil)}</span><span class="hero__fact-label">Stadt ${esc(v.stadt)}, ${esc(v.region)}</span></li>
      <li><span class="hero__fact-value">e. V.</span><span class="hero__fact-label">Eingetragener Verein</span></li>
    </ul>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: 'Wofür wir stehen', title: 'Tradition, Sport und Gemeinschaft', center: true })}
    <ul class="pillars">
      <li class="pillar reveal">${pillarIcons.tradition}<h3>Tradition</h3><p>Wir pflegen, was unseren Verein ausmacht – und geben es an die nächste Generation weiter.</p></li>
      <li class="pillar reveal">${pillarIcons.sport}<h3>Schießsport</h3><p>Präzision, Konzentration und Ruhe: Sport, der Kopf und Körper gleichermaßen fordert.</p></li>
      <li class="pillar reveal">${pillarIcons.gemeinschaft}<h3>Gemeinschaft</h3><p>Ein lebendiges Vereinsleben, in dem Jung und Alt zusammenkommen.</p></li>
    </ul>
  </div>
</section>

<section class="section section--alt">
  <div class="container split">
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Unser Verein', title: vorst.titel })}
      <div class="prose">${vorst.html}</div>
      <p><a class="link-arrow" href="${u('/verein/')}">Mehr über unseren Verein ${icon('arrow')}</a></p>
    </div>
    <aside class="year-card reveal" aria-label="Jahreszahl 1962">
      <span class="year-card__label">Seit</span>
      <span class="year-card__year">1962</span>
      <span class="year-card__text">Die Jahreszahl auf unserem Vereinswappen</span>
      <a class="link-arrow link-arrow--light" href="${u('/verein/#geschichte')}">Zur Vereinsgeschichte ${icon('arrow')}</a>
    </aside>
  </div>
</section>

<section class="section">
  <div class="container split split--media">
    <div class="mosaic reveal">
      ${c.seitenbilder.startseite_vereinsleben.slice(0, 3).map((b, i) => img(ctx, b.datei, b.alt, { className: 'mosaic__' + 'abc'[i] })).join('\n      ')}
    </div>
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Vereinsleben', title: leben.titel })}
      <div class="prose">${leben.html}</div>
      <p><a class="link-arrow" href="${u('/vereinsleben/')}">Einblicke ins Vereinsleben ${icon('arrow')}</a></p>
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="neuigkeiten">
  <div class="container">
    <div class="section-head-row">
      ${sectionHead({ eyebrow: 'Aktuelles', title: 'Neuigkeiten aus dem Verein', id: 'neuigkeiten' })}
      <a class="btn btn--outline" href="${u('/neuigkeiten/')}">Alle Neuigkeiten</a>
    </div>
    ${news.length ? `<div class="grid grid--3">${news.map((n) => newsCard(ctx, n)).join('')}</div>` : '<p class="empty">Derzeit gibt es keine Neuigkeiten.</p>'}
  </div>
</section>

<section class="section" aria-labelledby="termine">
  <div class="container split split--events">
    <div>
      ${sectionHead({ eyebrow: 'Kalender', title: 'Kommende Veranstaltungen', id: 'termine' })}
      <p>Hier finden Sie die nächsten Termine unseres Vereins. Alle Veranstaltungen und Rückblicke gibt es im Terminkalender.</p>
      <p><a class="btn btn--outline" href="${u('/termine/')}">Zum Terminkalender</a></p>
    </div>
    <div>
      <ul class="events" data-events-upcoming data-limit="3">${upcoming.map((t) => terminItem(ctx, t, { compact: true })).join('')}</ul>
      <p class="empty" data-events-empty${upcoming.length ? ' hidden' : ''}>Derzeit sind keine kommenden Termine eingetragen.</p>
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="fotos">
  <div class="container">
    <div class="section-head-row">
      ${sectionHead({ eyebrow: 'Fotos', title: 'Eindrücke aus unserem Verein', id: 'fotos' })}
      <a class="btn btn--outline" href="${u('/galerie/')}">Zur Bildergalerie</a>
    </div>
    ${galleryGrid(ctx, c.galerie.bilder, c.galerie.kategorien, { limit: 6 })}
  </div>
</section>

${ctaBand(ctx, {
  title: 'Werde Teil unserer Gemeinschaft!',
  text: 'Sie möchten den Schießsport kennenlernen oder suchen einen Verein mit Tradition und gutem Miteinander? Wir freuen uns auf Sie.',
  button: 'Mitglied werden',
  href: '/mitglied-werden/',
  secondary: { label: 'Kontakt aufnehmen', href: '/kontakt/' },
})}
`;
  },
};

export function startJsonLd(ctx: Ctx): Record<string, unknown> {
  const v = ctx.c.verein;
  const address: Record<string, string> = { '@type': 'PostalAddress', addressLocality: 'Wunstorf', addressRegion: v.bundesland, addressCountry: 'DE' };
  if (!isPlaceholder(v.adresse.strasse)) address.streetAddress = plain(v.adresse.strasse);
  if (!isPlaceholder(v.adresse.plz)) address.postalCode = plain(v.adresse.plz);
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SportsClub',
    name: v.name,
    url: absUrl(ctx.c, '/'),
    logo: absUrl(ctx.c, '/bilder/logo/wappen-384.webp'),
    image: absUrl(ctx.c, '/bilder/og-bild.jpg'),
    sport: 'Sportschießen',
    address,
  };
  if (!isPlaceholder(v.kontakt.email)) data.email = plain(v.kontakt.email);
  if (!isPlaceholder(v.kontakt.telefon)) data.telephone = plain(v.kontakt.telefon);
  const same = v.socialMedia.filter((s) => s.aktiv && !isPlaceholder(s.url)).map((s) => plain(s.url));
  if (same.length) data.sameAs = same;
  return data;
}
