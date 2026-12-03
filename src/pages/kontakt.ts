import type { PageDef, Ctx } from '../layout.ts';
import { icon } from '../layout.ts';
import { text } from '../lib/content.ts';
import { esc, attr, isPlaceholder, plain } from '../lib/html.ts';
import { pageHero, sectionHead, personCard, contactLines, notice } from '../components.ts';

export function formularAktiv(ctx: Ctx): boolean {
  const f = ctx.c.einstellungen.kontaktformular;
  return f.aktiv === true && !isPlaceholder(f.empfaengerEmail) && /@/.test(f.empfaengerEmail);
}

function mapBlock(ctx: Ctx): string {
  const k = ctx.c.einstellungen.karte;
  const search = 'https://www.openstreetmap.org/search?query=' + encodeURIComponent('Klein Heidorn, Wunstorf');
  if (typeof k.breitengrad !== 'number' || typeof k.laengengrad !== 'number') {
    return `<div class="map map--placeholder">
  <div class="map__inner">
    ${icon('pin')}
    <p class="map__title">Kartenausschnitt folgt</p>
    <p>Sobald die genaue Anschrift des Schießstands feststeht, wird hier eine Karte angezeigt.</p>
    <a class="btn btn--outline btn--small" href="${search}" rel="noopener" target="_blank">Klein Heidorn bei OpenStreetMap ansehen<span class="sr-only"> (öffnet in neuem Tab)</span></a>
  </div>
</div>`;
  }
  const lat = k.breitengrad, lon = k.laengengrad;
  const d = 0.0045;
  const bbox = [lon - d * 1.8, lat - d, lon + d * 1.8, lat + d].map((n) => n.toFixed(5)).join('%2C');
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(5)}%2C${lon.toFixed(5)}`;
  const link = `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=${k.zoom}/${lat.toFixed(5)}/${lon.toFixed(5)}`;
  return `<div class="map" data-map data-src="${esc(embed)}" data-title="${attr(k.beschriftung)}">
  <div class="map__inner map__consent" data-map-consent>
    ${icon('pin')}
    <p class="map__title">Karte anzeigen?</p>
    <p>Zum Schutz Ihrer Daten wird die Karte erst nach Ihrer Zustimmung geladen. Dabei wird Ihre IP-Adresse an die OpenStreetMap Foundation übermittelt. Weitere Informationen in unserer <a href="${ctx.u('/datenschutz/#karte')}">Datenschutzerklärung</a>.</p>
    <button type="button" class="btn btn--gold btn--small" data-map-load>Karte laden</button>
    <a class="map__link" href="${link}" rel="noopener" target="_blank">Stattdessen bei OpenStreetMap öffnen<span class="sr-only"> (öffnet in neuem Tab)</span></a>
  </div>
</div>`;
}

export const kontakt: PageDef = {
  path: '/kontakt/',
  title: 'Kontakt & Anfahrt',
  description: 'Kontakt zu den Sportschützen Klein Heidorn e. V. in Wunstorf: Anschrift, Vorstand, Telefon, E-Mail, Kontaktformular und Anfahrt.',
  priority: 0.8,
  render(ctx: Ctx) {
    const { c, u } = ctx;
    const v = c.verein;
    const anf = text(c, 'kontakt-anfahrt');
    const aktiv = formularAktiv(ctx);
    const mail = isPlaceholder(v.kontakt.email) ? '' : plain(v.kontakt.email);
    const prefix = c.einstellungen.kontaktformular.betreffPraefix;
    const inactiveNotice = notice(
      `<p>Der Online-Versand über dieses Formular ist <strong>noch nicht eingerichtet</strong>. Nachrichten werden derzeit <strong>nicht übermittelt</strong>. ${mail ? `Bitte schreiben Sie uns vorerst eine E-Mail an <a href="mailto:${attr(mail)}">${esc(mail)}</a>.` : 'Bitte nutzen Sie vorerst die oben genannten Kontaktmöglichkeiten.'}</p>`,
      'warn',
      'Hinweis zum Kontaktformular',
    );
    return `
${pageHero(ctx, { eyebrow: 'Kontakt', title: 'Kontakt & Anfahrt', lead: 'Wir freuen uns auf Ihre Nachricht – ob Fragen zur Mitgliedschaft, zum Training oder zu Veranstaltungen.', crumbs: [{ label: 'Kontakt' }] })}

<section class="section" aria-labelledby="kontaktdaten">
  <div class="container contact-layout">
    <div class="contact-card reveal">
      ${sectionHead({ eyebrow: 'So erreichen Sie uns', title: 'Kontaktdaten', id: 'kontaktdaten', level: 2 })}
      ${contactLines(ctx)}
      <p class="contact-card__loc">Standort: Klein Heidorn, Stadt Wunstorf (${esc(v.region)})</p>
    </div>
    <div class="reveal" id="formular-bereich">
      ${sectionHead({ eyebrow: 'Schreiben Sie uns', title: 'Kontaktformular', id: 'formular', level: 2 })}
      ${aktiv ? '' : inactiveNotice}
      <form class="form" data-contact-form data-active="${aktiv ? 'true' : 'false'}" data-mail="${attr(mail)}" data-prefix="${attr(prefix)}" ${aktiv ? `action="${u('/api/kontakt.php')}" method="post"` : 'action="#formular" method="post"'} novalidate>
        <div class="form__row">
          <div class="field">
            <label for="f-name">Name <span aria-hidden="true">*</span></label>
            <input id="f-name" name="name" type="text" autocomplete="name" required maxlength="100">
            <p class="field__error" id="f-name-err" hidden></p>
          </div>
          <div class="field">
            <label for="f-email">E-Mail-Adresse <span aria-hidden="true">*</span></label>
            <input id="f-email" name="email" type="email" autocomplete="email" required maxlength="200">
            <p class="field__error" id="f-email-err" hidden></p>
          </div>
        </div>
        <div class="field">
          <label for="f-betreff">Betreff <span aria-hidden="true">*</span></label>
          <input id="f-betreff" name="betreff" type="text" required maxlength="150" list="betreff-vorschlaege">
          <datalist id="betreff-vorschlaege"><option value="Mitgliedschaft"><option value="Training und Schießsport"><option value="Veranstaltungen"><option value="Allgemeine Anfrage"></datalist>
          <p class="field__error" id="f-betreff-err" hidden></p>
        </div>
        <div class="field">
          <label for="f-nachricht">Nachricht <span aria-hidden="true">*</span></label>
          <textarea id="f-nachricht" name="nachricht" rows="6" required minlength="10" maxlength="5000"></textarea>
          <p class="field__error" id="f-nachricht-err" hidden></p>
        </div>
        <div class="field field--hp" aria-hidden="true">
          <label for="f-website">Bitte leer lassen</label>
          <input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off">
        </div>
        <div class="field field--check">
          <input id="f-datenschutz" name="datenschutz" type="checkbox" value="ja" required>
          <label for="f-datenschutz">Ich habe die <a href="${u('/datenschutz/#kontakt')}">Datenschutzerklärung</a> gelesen und bin damit einverstanden, dass meine Angaben zur Bearbeitung meiner Anfrage verwendet werden. Die Daten werden nicht an Dritte weitergegeben und gelöscht, sobald sie für die Bearbeitung nicht mehr benötigt werden. <span aria-hidden="true">*</span></label>
          <p class="field__error" id="f-datenschutz-err" hidden></p>
        </div>
        <p class="form__required"><span aria-hidden="true">*</span> Pflichtfeld</p>
        <div class="form__status" role="status" aria-live="polite" data-form-status hidden></div>
        <button type="submit" class="btn btn--gold btn--large" data-form-submit${aktiv ? '' : ' disabled'}>Nachricht senden</button>
        ${aktiv ? '' : '<noscript><p class="form__noscript">Das Formular benötigt JavaScript. Bitte nutzen Sie die oben genannten Kontaktmöglichkeiten.</p></noscript>'}
      </form>
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="vorstand">
  <div class="container">
    ${sectionHead({ eyebrow: 'Ansprechpartner', title: 'Vorstand', id: 'vorstand' })}
    <div class="people">${v.vorstand.map((p) => personCard(ctx, p)).join('')}</div>
    ${v.ansprechpartner.length ? `<h3 class="people-title">Weitere Ansprechpartner</h3><div class="people">${v.ansprechpartner.map((p) => personCard(ctx, p)).join('')}</div>` : ''}
  </div>
</section>

<section class="section" aria-labelledby="anfahrt">
  <div class="container split split--top">
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Anreise', title: anf.titel, id: 'anfahrt' })}
      <div class="prose">${anf.html}</div>
    </div>
    <div class="reveal">${mapBlock(ctx)}</div>
  </div>
</section>
`;
  },
};
