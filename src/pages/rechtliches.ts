/**
 * Impressum, Datenschutzerklärung, Cookie-Informationen und Fehlerseite.
 *
 * WICHTIG: Diese Texte sind sorgfältig vorbereitete Vorlagen, ersetzen aber keine
 * Rechtsberatung. Bitte vor der Veröffentlichung vollständig ausfüllen und prüfen lassen
 * (z. B. über den Landessportbund / Schützenverband oder eine Fachanwältin bzw. einen Fachanwalt).
 */
import type { PageDef, Ctx } from '../layout.ts';
import { txt, esc, attr, isPlaceholder, plain, telHref } from '../lib/html.ts';
import { pageHero, notice } from '../components.ts';
import { formularAktiv } from './kontakt.ts';

function legalNotice(ctx: Ctx, values: string[]): string {
  return values.some((v) => isPlaceholder(v))
    ? notice('<p>Diese Seite ist vorbereitet, enthält aber noch <strong>Platzhalter</strong>. Bitte vor der Veröffentlichung vollständig ausfüllen und rechtlich prüfen lassen.</p>', 'warn', 'Hinweis für die Vereinsredaktion')
    : '';
}

function mail(v: string): string {
  return isPlaceholder(v) ? txt(v) : `<a href="mailto:${attr(v)}">${esc(v)}</a>`;
}
function tel(v: string): string {
  return isPlaceholder(v) ? txt(v) : `<a href="${telHref(v)}">${esc(v)}</a>`;
}

export const impressum: PageDef = {
  path: '/impressum/',
  title: 'Impressum',
  description: 'Impressum der Sportschützen Klein Heidorn e. V. – Angaben gemäß § 5 DDG.',
  priority: 0.3,
  render(ctx: Ctx) {
    const v = ctx.c.verein;
    const r = v.rechtliches;
    return `
${pageHero(ctx, { title: 'Impressum', crumbs: [{ label: 'Impressum' }] })}
<section class="section">
  <div class="container container--narrow prose legal">
    ${legalNotice(ctx, [v.adresse.strasse, v.adresse.plz, v.kontakt.telefon, v.kontakt.email, r.registergericht, r.registernummer, r.vertretung, r.verantwortlichInhalt])}
    <h2>Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG)</h2>
    <p><strong>${esc(v.name)}</strong><br>
    ${txt(v.adresse.strasse)}<br>
    ${txt(v.adresse.plz)} ${txt(v.adresse.ort)}</p>

    <h3>Vertreten durch</h3>
    <p>${txt(r.vertretung)}</p>

    <h3>Kontakt</h3>
    <p>Telefon: ${tel(v.kontakt.telefon)}<br>
    E-Mail: ${mail(v.kontakt.email)}</p>

    <h3>Registereintrag</h3>
    <p>Eintragung im Vereinsregister<br>
    Registergericht: ${txt(r.registergericht)}<br>
    Registernummer: ${txt(r.registernummer)}</p>

    <h3>Verantwortlich für den Inhalt nach § 18 Abs. 2 Medienstaatsvertrag (MStV)</h3>
    <p>${txt(r.verantwortlichInhalt)}</p>

    <h2>Haftung für Inhalte</h2>
    <p>Die Inhalte dieser Website wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen. Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Wir sind jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen. Sobald uns eine Rechtsverletzung bekannt wird, entfernen wir die betreffenden Inhalte umgehend.</p>

    <h2>Haftung für Links</h2>
    <p>Unsere Website enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Für diese fremden Inhalte ist stets der jeweilige Anbieter oder Betreiber verantwortlich. Zum Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar. Sollten uns Rechtsverletzungen bekannt werden, entfernen wir derartige Links umgehend.</p>

    <h2>Urheberrecht und Bildnachweise</h2>
    <p>Die Inhalte dieser Website, insbesondere Texte, Fotos und das Vereinswappen, unterliegen dem Urheberrecht. Eine Verwendung außerhalb dieser Website bedarf der vorherigen Zustimmung des Vereins.</p>
    ${r.bildnachweise ? `<p>Bildnachweise: ${txt(r.bildnachweise)}</p>` : ''}
    <p>Verwendete Schriftarten: Lora und Source Sans 3, jeweils unter der SIL Open Font License 1.1, lokal auf diesem Server gespeichert.</p>
  </div>
</section>`;
  },
};

export const datenschutz: PageDef = {
  path: '/datenschutz/',
  title: 'Datenschutzerklärung',
  description: 'Datenschutzerklärung der Sportschützen Klein Heidorn e. V. – Informationen zur Verarbeitung personenbezogener Daten nach der DSGVO.',
  priority: 0.3,
  render(ctx: Ctx) {
    const { c, u } = ctx;
    const v = c.verein;
    const r = v.rechtliches;
    const formAktiv = formularAktiv(ctx);
    const karteAktiv = typeof c.einstellungen.karte.breitengrad === 'number';
    return `
${pageHero(ctx, { title: 'Datenschutzerklärung', crumbs: [{ label: 'Datenschutz' }] })}
<section class="section">
  <div class="container container--narrow prose legal">
    ${legalNotice(ctx, [v.adresse.strasse, v.kontakt.email, r.vertretung, r.hoster, r.logSpeicherdauer, r.fotoRechtsgrundlage, r.datenschutzStand])}
    <p>Der Schutz Ihrer personenbezogenen Daten ist uns wichtig. Mit dieser Datenschutzerklärung informieren wir Sie gemäß Art. 13 der Datenschutz-Grundverordnung (DSGVO) darüber, welche Daten beim Besuch dieser Website verarbeitet werden, zu welchem Zweck und auf welcher Rechtsgrundlage dies geschieht und welche Rechte Sie haben.</p>

    <h2 id="verantwortlicher">1. Verantwortlicher</h2>
    <p><strong>${esc(v.name)}</strong><br>
    ${txt(v.adresse.strasse)}<br>
    ${txt(v.adresse.plz)} ${txt(v.adresse.ort)}<br>
    Vertreten durch: ${txt(r.vertretung)}<br>
    Telefon: ${tel(v.kontakt.telefon)}<br>
    E-Mail: ${mail(v.kontakt.email)}</p>
    ${r.datenschutzbeauftragter ? `<p>Datenschutzbeauftragte/r: ${txt(r.datenschutzbeauftragter)}</p>` : ''}

    <h2 id="hosting">2. Bereitstellung der Website und Server-Logdateien</h2>
    <p>Diese Website wird bei folgendem Anbieter betrieben: ${txt(r.hoster)}. Bei jedem Aufruf der Website erfasst der Server automatisch Informationen, die Ihr Browser übermittelt (sogenannte Server-Logdateien). Dies sind insbesondere:</p>
    <ul>
      <li>IP-Adresse des anfragenden Geräts,</li>
      <li>Datum und Uhrzeit des Zugriffs,</li>
      <li>aufgerufene Seite bzw. Datei und übertragene Datenmenge,</li>
      <li>Meldung, ob der Abruf erfolgreich war,</li>
      <li>verwendeter Browser und Betriebssystem sowie die zuvor besuchte Seite (Referrer), sofern übermittelt.</li>
    </ul>
    <p>Die Verarbeitung ist erforderlich, um die Website auszuliefern und ihre Sicherheit und Stabilität zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt im sicheren und fehlerfreien Betrieb der Website. Die Logdateien werden nach ${txt(r.logSpeicherdauer)} gelöscht, sofern sie nicht zur Aufklärung eines Sicherheitsvorfalls benötigt werden. Mit dem Hosting-Anbieter besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO. ${r.auftragsverarbeitung ? txt(r.auftragsverarbeitung) : ''}</p>

    <h2 id="cookies">3. Cookies, Analyse und Schriftarten</h2>
    <p>Diese Website setzt <strong>keine Cookies</strong>, verwendet <strong>keine Analyse- oder Tracking-Werkzeuge</strong> und speichert keine Informationen auf Ihrem Endgerät. Alle Schriftarten und Grafiken werden direkt von unserem Server geladen; es findet beim normalen Seitenbesuch keine Verbindung zu Servern Dritter statt. Weitere Informationen finden Sie in unseren <a href="${u('/cookies/')}">Cookie-Informationen</a>.</p>

    <h2 id="kontakt">4. Kontaktaufnahme</h2>
    <p>Wenn Sie uns per E-Mail, Telefon${formAktiv ? ' oder über das Kontaktformular' : ''} kontaktieren, verarbeiten wir die von Ihnen mitgeteilten Daten (z. B. Name, E-Mail-Adresse, Betreff und Inhalt Ihrer Nachricht), um Ihre Anfrage zu bearbeiten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit Ihre Anfrage auf eine Mitgliedschaft oder eine andere vertragliche Beziehung abzielt, und im Übrigen Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Beantwortung von Anfragen). Ihre Daten werden gelöscht, sobald sie für die Bearbeitung nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.</p>
    ${formAktiv
      ? `<p>Die über das Kontaktformular eingegebenen Daten werden verschlüsselt an unseren Server übertragen und von dort per E-Mail an den Verein weitergeleitet. Eine Speicherung in einer Datenbank findet nicht statt.</p>`
      : `<p>Das Kontaktformular dieser Website ist derzeit nicht aktiv; über das Formular werden keine Daten übermittelt.</p>`}

    <h2 id="karte">5. Kartendarstellung (OpenStreetMap)</h2>
    ${karteAktiv
      ? `<p>Auf unserer Kontaktseite können Sie eine Karte des Dienstes OpenStreetMap einblenden. Die Karte wird <strong>erst geladen, wenn Sie auf „Karte laden“ klicken</strong>. Erst dann stellt Ihr Browser eine Verbindung zu den Servern der OpenStreetMap Foundation (OSMF) her; dabei werden insbesondere Ihre IP-Adresse sowie technische Angaben zu Ihrem Browser übermittelt. Rechtsgrundlage ist Ihre Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO, die Sie durch das Laden der Karte erteilen. Die Einwilligung gilt nur für den jeweiligen Seitenaufruf und wird nicht gespeichert. Die OSMF hat ihren Sitz im Vereinigten Königreich. Weitere Informationen finden Sie in der <a href="https://osmfoundation.org/wiki/Privacy_Policy" rel="noopener" target="_blank">Datenschutzerklärung der OpenStreetMap Foundation</a>. ${txt('[[Bitte prüfen: Rechtsgrundlage der Datenübermittlung in das Vereinigte Königreich (Angemessenheitsbeschluss) aktuell halten.]]')}</p>`
      : `<p>Derzeit ist auf dieser Website keine Karte eingebunden. Ein Link zu OpenStreetMap öffnet lediglich die Website des Anbieters in einem neuen Fenster; dabei gelten die Datenschutzbestimmungen der OpenStreetMap Foundation.</p>`}

    <h2 id="links">6. Links zu anderen Websites und sozialen Netzwerken</h2>
    <p>Unsere Website enthält Links zu anderen Websites und gegebenenfalls zu unseren Auftritten in sozialen Netzwerken. Es handelt sich um einfache Links, keine eingebundenen „Plug-ins“. Daten werden erst übertragen, wenn Sie einen Link anklicken und die jeweilige Website aufrufen. Für die Datenverarbeitung dort ist der jeweilige Anbieter verantwortlich.</p>

    <h2 id="fotos">7. Fotos auf dieser Website</h2>
    <p>Fotos von Vereinsveranstaltungen veröffentlichen wir im Rahmen unserer Öffentlichkeitsarbeit. ${txt(r.fotoRechtsgrundlage)} Wenn Sie auf einem Foto zu sehen sind und dessen Entfernung wünschen, wenden Sie sich bitte an uns.</p>

    <h2 id="mitglieder">8. Mitgliederdaten</h2>
    <p>Informationen zur Verarbeitung personenbezogener Daten im Rahmen der Mitgliedschaft erhalten Sie mit dem Mitgliedsantrag bzw. in unseren <a href="${u('/downloads/')}">Datenschutzhinweisen für Mitglieder</a>.</p>

    <h2 id="rechte">9. Ihre Rechte</h2>
    <p>Sie haben nach der DSGVO folgende Rechte hinsichtlich Ihrer personenbezogenen Daten:</p>
    <ul>
      <li>Recht auf Auskunft (Art. 15 DSGVO),</li>
      <li>Recht auf Berichtigung (Art. 16 DSGVO),</li>
      <li>Recht auf Löschung (Art. 17 DSGVO),</li>
      <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
      <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO),</li>
      <li>Recht auf Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO).</li>
    </ul>
    <p><strong>Widerspruchsrecht:</strong> Soweit wir Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO verarbeiten, können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit Widerspruch gegen die Verarbeitung einlegen (Art. 21 DSGVO).</p>
    <p>Zur Ausübung Ihrer Rechte genügt eine formlose Mitteilung an die oben genannten Kontaktdaten.</p>

    <h2 id="beschwerde">10. Beschwerderecht bei der Aufsichtsbehörde</h2>
    <p>Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO). Zuständig für den Verein ist:</p>
    <p>Der Landesbeauftragte für den Datenschutz Niedersachsen<br>Prinzenstraße 5<br>30159 Hannover<br><a href="https://www.lfd.niedersachsen.de" rel="noopener" target="_blank">www.lfd.niedersachsen.de</a></p>

    <h2 id="stand">11. Stand dieser Datenschutzerklärung</h2>
    <p>Stand: ${txt(r.datenschutzStand)}. Wir passen diese Datenschutzerklärung an, sobald sich die Website oder die rechtlichen Anforderungen ändern.</p>
  </div>
</section>`;
  },
};

export const cookies: PageDef = {
  path: '/cookies/',
  title: 'Cookie-Informationen',
  description: 'Cookie-Informationen der Sportschützen Klein Heidorn e. V.: Diese Website verwendet keine Cookies und kein Tracking.',
  priority: 0.2,
  render(ctx: Ctx) {
    const { u, c } = ctx;
    const karteAktiv = typeof c.einstellungen.karte.breitengrad === 'number';
    return `
${pageHero(ctx, { title: 'Cookie-Informationen', crumbs: [{ label: 'Cookie-Informationen' }] })}
<section class="section">
  <div class="container container--narrow prose legal">
    <h2>Keine Cookies, kein Tracking</h2>
    <p>Diese Website verwendet <strong>keine Cookies</strong> und keine vergleichbaren Techniken (wie Local Storage oder Fingerprinting), um Informationen auf Ihrem Endgerät zu speichern oder auszulesen. Es kommen keine Analyse-, Werbe- oder Social-Media-Dienste zum Einsatz. Deshalb benötigt diese Website auch kein Cookie-Banner.</p>

    <h2>Inhalte von Drittanbietern</h2>
    ${karteAktiv
      ? `<p>Auf der <a href="${u('/kontakt/#anfahrt')}">Kontaktseite</a> kann eine Karte von OpenStreetMap eingeblendet werden. Sie wird nur geladen, wenn Sie dies ausdrücklich per Klick auf „Karte laden“ wünschen. Dabei kann der Anbieter eigene Cookies setzen. Ihre Entscheidung wird nicht gespeichert – beim nächsten Seitenaufruf werden Sie erneut gefragt.</p>`
      : '<p>Derzeit werden keine Inhalte von Drittanbietern eingebunden.</p>'}

  </div>
</section>`;
  },
};

export const fehlerseite: PageDef = {
  path: '/404.html',
  title: 'Seite nicht gefunden',
  description: 'Die angeforderte Seite wurde nicht gefunden.',
  noindex: true,
  render(ctx: Ctx) {
    const { u } = ctx;
    return `
<section class="section error-page">
  <div class="container container--narrow center">
    <p class="error-page__code" aria-hidden="true">404</p>
    <h1>Diese Seite haben wir leider nicht gefunden</h1>
    <p>Möglicherweise wurde die Seite verschoben oder die Adresse falsch eingegeben.</p>
    <p class="error-page__actions"><a class="btn btn--gold" href="${u('/')}">Zur Startseite</a> <a class="btn btn--outline" href="${u('/kontakt/')}">Kontakt</a></p>
  </div>
</section>`;
  },
};

export { plain };
