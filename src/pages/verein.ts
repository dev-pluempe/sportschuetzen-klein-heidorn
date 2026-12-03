import type { PageDef, Ctx } from '../layout.ts';
import { logoPicture, icon } from '../layout.ts';
import { text } from '../lib/content.ts';
import { txt, esc } from '../lib/html.ts';
import { pageHero, sectionHead, ctaBand, notice, figure, valuesList } from '../components.ts';

export function subnav(items: Array<[string, string]>, label = 'Auf dieser Seite'): string {
  return `<nav class="subnav" aria-label="${esc(label)}"><div class="container"><ul>${items
    .map(([id, l]) => `<li><a href="#${id}">${esc(l)}</a></li>`)
    .join('')}</ul></div></nav>`;
}

export const verein: PageDef = {
  path: '/verein/',
  title: 'Unser Verein',
  description: 'Lernen Sie die Sportschützen Klein Heidorn e. V. kennen: wer wir sind, unsere Geschichte seit 1962, unsere Tradition, Werte und unser Vereinsleben in Wunstorf-Klein Heidorn.',
  priority: 0.9,
  render(ctx: Ctx) {
    const { c, u } = ctx;
    const t = (k: string) => text(c, k);
    const wer = t('verein-wer-wir-sind');
    const ges = t('verein-geschichte');
    const tra = t('verein-tradition');
    const wer2 = t('verein-werte');
    const gem = t('verein-gemeinschaft');
    const leb = t('verein-vereinsleben');

    return `
${pageHero(ctx, { eyebrow: 'Unser Verein', title: 'Tradition trifft Gemeinschaft', lead: 'Die Sportschützen Klein Heidorn e. V. – ein Schießsportverein aus dem Wunstorfer Ortsteil Klein Heidorn.', crumbs: [{ label: 'Unser Verein' }] })}
${subnav([['wer-wir-sind', 'Wer wir sind'], ['geschichte', 'Geschichte'], ['tradition', 'Tradition'], ['werte', 'Werte'], ['gemeinschaft', 'Gemeinschaft'], ['vereinsleben', 'Vereinsleben']])}

<section class="section" aria-labelledby="wer-wir-sind">
  <div class="container split">
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Über uns', title: wer.titel, id: 'wer-wir-sind' })}
      <div class="prose">${wer.html}</div>
    </div>
    ${figure(ctx, c.seitenbilder.verein_wer_wir_sind)}
  </div>
</section>

<section class="section section--green history" aria-labelledby="geschichte">
  <div class="history__rings" aria-hidden="true"></div>
  <div class="container history__inner">
    <div class="history__intro reveal">
      ${sectionHead({ eyebrow: 'Vereinsgeschichte', title: ges.titel, id: 'geschichte', light: true })}
      <div class="year-mark" aria-hidden="true"><span>1</span><span>9</span><span>6</span><span>2</span></div>
      <div class="prose prose--light">${ges.html}</div>
    </div>
    <div class="history__chronik">
      <h3 class="history__chronik-title">Chronik <span class="badge badge--light">in Vorbereitung</span></h3>
      <ol class="timeline">
        ${c.chronik.map((e) => `<li class="timeline__item reveal"><span class="timeline__year">${txt(e.jahr)}</span><div class="timeline__body"><h4>${txt(e.titel)}</h4><p>${txt(e.text)}</p></div></li>`).join('')}
      </ol>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="tradition">
  <div class="container split split--media">
    <div class="crest-feature reveal">
      ${logoPicture(ctx, { size: 384, sizes: '(min-width: 900px) 360px, 70vw', alt: 'Vereinswappen der Sportschützen Klein Heidorn e. V.' })}
    </div>
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Unser Wappen', title: tra.titel, id: 'tradition' })}
      <div class="prose">${tra.html}</div>
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="werte">
  <div class="container">
    ${sectionHead({ eyebrow: 'Was uns wichtig ist', title: wer2.titel, id: 'werte', center: true })}
    ${valuesList(wer2.html)}
  </div>
</section>

<section class="section" aria-labelledby="gemeinschaft">
  <div class="container split">
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Miteinander', title: gem.titel, id: 'gemeinschaft' })}
      <div class="prose">${gem.html}</div>
    </div>
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Mehr als Sport', title: leb.titel, id: 'vereinsleben' })}
      <div class="prose">${leb.html}</div>
      <p><a class="link-arrow" href="${u('/vereinsleben/')}">Zum Vereinsleben ${icon('arrow')}</a></p>
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="vorstand">
  <div class="container">
    ${sectionHead({ eyebrow: 'Ansprechpartner', title: 'Vorstand und Kontakt', id: 'vorstand' })}
    ${notice(`<p>Die Mitglieder des Vorstands und alle Kontaktmöglichkeiten finden Sie auf unserer <a href="${u('/kontakt/#vorstand')}">Kontaktseite</a>.</p>`)}
  </div>
</section>

${ctaBand(ctx, { title: 'Lernen Sie uns kennen', text: 'Am besten erleben Sie unseren Verein persönlich. Nehmen Sie Kontakt mit uns auf!', button: 'Mitglied werden', href: '/mitglied-werden/', secondary: { label: 'Kontakt', href: '/kontakt/' } })}
`;
  },
};
