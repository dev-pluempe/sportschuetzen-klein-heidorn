import type { PageDef, Ctx } from '../layout.ts';
import { icon } from '../layout.ts';
import { esc } from '../lib/html.ts';
import { text } from '../lib/content.ts';
import { pageHero, sectionHead, personCard, downloadList, figure, valuesList } from '../components.ts';
import { subnav } from './verein.ts';

export const mitglied: PageDef = {
  path: '/mitglied-werden/',
  title: 'Mitglied werden',
  description: 'Werde Teil unserer Gemeinschaft! So werden Sie Mitglied bei den Sportschützen Klein Heidorn e. V.: Kennenlernen, Ablauf der Mitgliedschaft, Ansprechpartner und Mitgliedsantrag.',
  priority: 0.9,
  render(ctx: Ctx) {
    const { c, u } = ctx;
    const t = (k: string) => text(c, k);
    const warum = t('mitglied-warum');
    const erw = t('mitglied-erwartung');
    const kenn = t('mitglied-kennenlernen');
    const ablauf = t('mitglied-ablauf');
    const kontakt = c.verein.ansprechpartner[0];
    const docs = c.downloads.filter((d) => d.kategorie.toLowerCase() === 'mitgliedschaft');
    const contactBtn = `<a class="btn btn--gold btn--large" href="${u('/kontakt/')}?betreff=Mitgliedschaft#formular">Jetzt Kontakt aufnehmen</a>`;
    return `
${pageHero(ctx, { eyebrow: 'Mitglied werden', title: 'Werde Teil unserer Gemeinschaft!', lead: 'Ob Neueinsteiger oder erfahrener Schütze: Bei den Sportschützen Klein Heidorn sind Sie herzlich willkommen.', crumbs: [{ label: 'Mitglied werden' }] })}
<div class="join-cta-bar"><div class="container join-cta-bar__inner"><p>Fragen zur Mitgliedschaft? Wir sind gerne für Sie da.</p>${contactBtn}</div></div>
${subnav([['warum', 'Warum Mitglied werden?'], ['erwartung', 'Was erwartet Sie?'], ['kennenlernen', 'Kennenlernen'], ['ablauf', 'Ablauf'], ['ansprechpartner', 'Ansprechpartner'], ['unterlagen', 'Mitgliedsantrag']])}

<section class="section" aria-labelledby="warum">
  <div class="container">
    ${sectionHead({ eyebrow: 'Ihre Vorteile', title: warum.titel, id: 'warum', center: true })}
    ${valuesList(warum.html)}
  </div>
</section>

<section class="section section--alt" aria-label="Was erwartet neue Mitglieder und wie lernt man den Verein kennen">
  <div class="container grid grid--2">
    <div class="reveal">
      ${sectionHead({ eyebrow: 'Für Neue', title: erw.titel, id: 'erwartung' })}
      <div class="prose">${erw.html}</div>
    </div>
    <div class="reveal">
      ${sectionHead({ eyebrow: 'Unverbindlich', title: kenn.titel, id: 'kennenlernen' })}
      <div class="prose">${kenn.html}</div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="ablauf">
  <div class="container split split--top">
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Schritt für Schritt', title: ablauf.titel, id: 'ablauf' })}
      <div class="steps">${ablauf.html}</div>
    </div>
    ${figure(ctx, c.seitenbilder.mitglied_werden)}
  </div>
</section>

<section class="section section--alt" aria-labelledby="ansprechpartner">
  <div class="container split split--top">
    <div class="reveal">
      ${sectionHead({ eyebrow: 'Persönlich', title: 'Ihr Ansprechpartner', id: 'ansprechpartner' })}
      ${kontakt ? personCard(ctx, kontakt) : ''}
    </div>
    <div class="reveal">
      ${sectionHead({ eyebrow: 'Unterlagen', title: 'Mitgliedsantrag & Dokumente', id: 'unterlagen' })}
      ${downloadList(ctx, docs)}
      <p><a class="link-arrow" href="${u('/downloads/')}">Alle Downloads ${icon('arrow')}</a></p>
    </div>
  </div>
</section>

<section class="section">
  <div class="container container--narrow center reveal">
    <h2>Wir freuen uns auf Sie!</h2>
    <p>Schreiben Sie uns, rufen Sie an oder besuchen Sie uns – der erste Schritt ist ganz einfach.</p>
    <p>${contactBtn}</p>
  </div>
</section>
`;
  },
};

export const downloads: PageDef = {
  path: '/downloads/',
  title: 'Downloads',
  description: 'Vereinsdokumente der Sportschützen Klein Heidorn e. V. zum Herunterladen: Mitgliedsantrag, Satzung und weitere Unterlagen.',
  priority: 0.6,
  render(ctx: Ctx) {
    const { c } = ctx;
    const kats = [...new Set(c.downloads.map((d) => d.kategorie || 'Allgemein'))];
    return `
${pageHero(ctx, { eyebrow: 'Service', title: 'Downloads', lead: 'Formulare und Vereinsdokumente zum Herunterladen.', crumbs: [{ label: 'Downloads' }] })}
<section class="section">
  <div class="container container--mid">
    ${kats.map((k) => `<h2 class="downloads-group">${esc(k)}</h2>${downloadList(ctx, c.downloads.filter((d) => (d.kategorie || 'Allgemein') === k))}`).join('')}
    <p class="hint">Die Dokumente liegen im PDF-Format vor. Zum Öffnen benötigen Sie einen PDF-Betrachter, der auf den meisten Geräten bereits installiert ist.</p>
  </div>
</section>`;
  },
};
