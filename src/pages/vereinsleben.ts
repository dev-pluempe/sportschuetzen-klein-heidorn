import type { PageDef, Ctx } from '../layout.ts';
import { icon } from '../layout.ts';
import { text } from '../lib/content.ts';
import { txt } from '../lib/html.ts';
import { pageHero, sectionHead, ctaBand, img, galleryGrid, terminItem } from '../components.ts';

export const vereinsleben: PageDef = {
  path: '/vereinsleben/',
  title: 'Vereinsleben',
  description: 'Vereinsleben bei den Sportschützen Klein Heidorn e. V.: Veranstaltungen, Feste, Wettbewerbe, Ausflüge und gemeinsame Aktivitäten in Wunstorf-Klein Heidorn.',
  priority: 0.8,
  render(ctx: Ctx) {
    const { c, u } = ctx;
    const ein = text(c, 'vereinsleben-einleitung');
    const fotos = c.galerie.bilder.filter((b) => ['vereinsleben', 'veranstaltungen'].includes(b.kategorie));
    const upcoming = c.termine.filter((t) => t.ende.getTime() >= ctx.now.getTime()).slice(0, 6);
    return `
${pageHero(ctx, { eyebrow: 'Vereinsleben', title: 'Gemeinsam mehr erleben', lead: 'Einblicke in das Miteinander bei den Sportschützen Klein Heidorn.', crumbs: [{ label: 'Vereinsleben' }] })}

<section class="section">
  <div class="container container--narrow center reveal">
    ${sectionHead({ eyebrow: 'Miteinander', title: ein.titel, center: true })}
    <div class="prose prose--center">${ein.html}</div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="bereiche">
  <div class="container">
    ${sectionHead({ eyebrow: 'Rund ums Vereinsjahr', title: 'Das erwartet Sie bei uns', id: 'bereiche' })}
    <div class="grid grid--3">
      ${c.vereinsleben.bereiche.map((b) => `<article class="card reveal">
        ${img(ctx, b.bild, b.bildAlt, { className: 'card__media' })}
        <div class="card__body"><h3>${txt(b.titel)}</h3><p>${txt(b.text)}</p></div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="termine-vl">
  <div class="container split split--events">
    <div>
      ${sectionHead({ eyebrow: 'Termine', title: 'Die nächsten Veranstaltungen', id: 'termine-vl' })}
      <p><a class="link-arrow" href="${u('/termine/')}">Zum vollständigen Terminkalender ${icon('arrow')}</a></p>
    </div>
    <div>
      <ul class="events" data-events-upcoming data-limit="3">${upcoming.map((t) => terminItem(ctx, t, { compact: true })).join('')}</ul>
      <p class="empty" data-events-empty${upcoming.length ? ' hidden' : ''}>Derzeit sind keine kommenden Termine eingetragen.</p>
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="fotogalerie">
  <div class="container">
    <div class="section-head-row">
      ${sectionHead({ eyebrow: 'Fotos', title: 'Momente aus dem Vereinsleben', id: 'fotogalerie' })}
      <a class="btn btn--outline" href="${u('/galerie/')}">Gesamte Galerie</a>
    </div>
    ${galleryGrid(ctx, fotos, c.galerie.kategorien)}
  </div>
</section>

${ctaBand(ctx, { title: 'Machen Sie mit!', text: 'Unser Vereinsleben wird von seinen Mitgliedern gestaltet – vielleicht schon bald auch von Ihnen.', button: 'Mitglied werden', href: '/mitglied-werden/' })}
`;
  },
};

export const galerie: PageDef = {
  path: '/galerie/',
  title: 'Bildergalerie',
  description: 'Bildergalerie der Sportschützen Klein Heidorn e. V.: Fotos aus dem Vereinsleben, von Veranstaltungen, aus dem Schießsport, von Mannschaften und historische Aufnahmen.',
  priority: 0.7,
  render(ctx: Ctx) {
    const { c, u } = ctx;
    return `
${pageHero(ctx, { eyebrow: 'Galerie', title: 'Bildergalerie', lead: 'Eindrücke aus Vereinsleben, Veranstaltungen und Schießsport – und Blicke in die Vergangenheit.', crumbs: [{ label: 'Galerie' }] })}
<section class="section">
  <div class="container">
    ${galleryGrid(ctx, c.galerie.bilder, c.galerie.kategorien, { filter: true })}
    <p class="empty" data-gallery-empty hidden>In dieser Kategorie sind noch keine Bilder vorhanden.</p>
    <p class="gallery-note">Sie sind auf einem Foto zu sehen und möchten, dass es entfernt wird? <a href="${u('/kontakt/')}">Schreiben Sie uns</a> – wir kümmern uns umgehend darum.</p>
  </div>
</section>
`;
  },
};
