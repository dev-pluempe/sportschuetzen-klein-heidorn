import type { PageDef, Ctx } from '../layout.ts';
import { text } from '../lib/content.ts';
import { txt } from '../lib/html.ts';
import { pageHero, sectionHead, ctaBand, img, figure } from '../components.ts';
import { subnav } from './verein.ts';

export const schiesssport: PageDef = {
  path: '/schiesssport/',
  title: 'Schießsport',
  description: 'Schießsport bei den Sportschützen Klein Heidorn e. V.: Disziplinen, Trainingszeiten, Nachwuchsförderung, Wettbewerbe sowie Sicherheit und Verantwortung am Schießstand.',
  priority: 0.9,
  render(ctx: Ctx) {
    const { c } = ctx;
    const s = c.schiesssport;
    const t = (k: string) => text(c, k);
    const ein = t('schiesssport-einleitung');
    const tra = t('schiesssport-training');
    const nach = t('schiesssport-nachwuchs');
    const wett = t('schiesssport-wettbewerbe');
    const sich = t('schiesssport-sicherheit');

    return `
${pageHero(ctx, { eyebrow: 'Schießsport', title: 'Präzision, Ruhe und Konzentration', lead: 'Unser sportliches Angebot – vom ersten Kennenlernen bis zum Wettbewerb.', crumbs: [{ label: 'Schießsport' }] })}
${subnav([['angebote', 'Angebote'], ['disziplinen', 'Disziplinen'], ['training', 'Training'], ['nachwuchs', 'Nachwuchs'], ['wettbewerbe', 'Wettbewerbe'], ['sicherheit', 'Sicherheit']])}

<section class="section" aria-labelledby="angebote">
  <div class="container split">
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Unser Angebot', title: ein.titel, id: 'angebote' })}
      <div class="prose">${ein.html}</div>
    </div>
    ${figure(ctx, c.seitenbilder.schiesssport_angebote, { w: 1600, h: 900 })}
  </div>
</section>

<section class="section section--alt" aria-labelledby="disziplinen">
  <div class="container">
    ${sectionHead({ eyebrow: 'Disziplinen', title: 'Unsere Disziplinen', id: 'disziplinen', lead: 'Diese Disziplinen können Sie bei uns ausüben.' })}
    <div class="grid grid--3">
      ${s.disziplinen.map((d) => `<article class="card discipline reveal">
        ${d.bild ? img(ctx, d.bild, '', { className: 'card__media' }) : ''}
        <div class="card__body">
          <h3>${txt(d.name)}</h3>
          <p>${txt(d.beschreibung)}</p>
          ${d.hinweis ? `<p class="discipline__note">${txt(d.hinweis)}</p>` : ''}
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="training">
  <div class="container split split--top">
    <div class="split__text reveal">
      ${sectionHead({ eyebrow: 'Training', title: tra.titel, id: 'training' })}
      <div class="prose">${tra.html}</div>
    </div>
    <div class="reveal">
      <h3 class="table-title">Trainingszeiten</h3>
      <div class="table-wrap">
        <table class="table">
          <caption class="sr-only">Trainingszeiten der Sportschützen Klein Heidorn e. V.</caption>
          <thead><tr><th scope="col">Tag</th><th scope="col">Uhrzeit</th><th scope="col">Angebot</th><th scope="col">Ort</th></tr></thead>
          <tbody>
            ${s.trainingszeiten.map((z) => `<tr><th scope="row">${txt(z.tag)}</th><td>${txt(z.uhrzeit)}</td><td>${txt(z.angebot)}${z.hinweis ? `<br><small>${txt(z.hinweis)}</small>` : ''}</td><td>${txt(z.ort ?? '')}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      ${s.trainingshinweis ? `<p class="table-note">${txt(s.trainingshinweis)}</p>` : ''}
    </div>
  </div>
</section>

<section class="section section--alt" aria-label="Nachwuchs und Wettbewerbe">
  <div class="container grid grid--2">
    <article class="card card--plain reveal">
      <div class="card__body">
        ${sectionHead({ eyebrow: 'Nachwuchs', title: nach.titel, id: 'nachwuchs', level: 2 })}
        <div class="prose">${nach.html}</div>
      </div>
    </article>
    <article class="card card--plain reveal">
      <div class="card__body">
        ${sectionHead({ eyebrow: 'Wettkampf', title: wett.titel, id: 'wettbewerbe', level: 2 })}
        <div class="prose">${wett.html}</div>
      </div>
    </article>
  </div>
</section>

<section class="section" aria-labelledby="sicherheit">
  <div class="container">
    <div class="safety reveal">
      <svg class="safety__icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z"/><path d="M17 24l5 5 9-10"/></svg>
      <div>
        ${sectionHead({ eyebrow: 'Verantwortung', title: sich.titel, id: 'sicherheit', light: true })}
        <div class="prose prose--light">${sich.html}</div>
      </div>
    </div>
  </div>
</section>

${ctaBand(ctx, { title: 'Lust, es selbst auszuprobieren?', text: 'Sprechen Sie uns an – wir zeigen Ihnen gerne, wie Schießsport bei uns funktioniert.', button: 'Kontakt aufnehmen', href: '/kontakt/', secondary: { label: 'Mitglied werden', href: '/mitglied-werden/' } })}
`;
  },
};
