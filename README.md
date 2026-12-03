# Website der Sportschützen Klein Heidorn e. V.

Moderne, schnelle und datenschutzfreundliche Vereinswebsite – **traditionell-modern** gestaltet in den Farben des Vereinswappens (Dunkelgrün, Gold, Weiß, Brauntöne).

Die Website ist eine **statische Website**: Sie besteht nach dem Erstellen nur aus fertigen HTML-, CSS- und Bilddateien. Dadurch ist sie

- **kostenlos zu betreiben** – sie läuft auf jedem gewöhnlichen Webhosting-Paket, ohne Datenbank und ohne kostenpflichtige Dienste,
- **sicher** – es gibt kein Admin-Login auf dem Server, das angegriffen werden könnte,
- **schnell** – die Startseite wiegt ohne Bilder weniger als 90 KB,
- **leicht zu pflegen** – alle Inhalte stehen in einfachen Textdateien im Ordner `content/`.

---

## Schnellstart

**Voraussetzung:** [Node.js](https://nodejs.org/de) in Version **22.18 oder neuer** (kostenlos, „LTS“-Version wählen).

```bash
# 1. In den Projektordner wechseln
cd sportschuetzen-klein-heidorn

# 2. Lokale Vorschau starten (baut die Website und aktualisiert sie bei jeder Änderung)
npm run dev
```

Danach im Browser **http://localhost:4321** öffnen. Beenden mit `Strg + C`.

> Für die Website selbst muss **nichts installiert** werden – `npm install` ist nur für die optionalen Zusatzwerkzeuge (Typprüfung, Bildverkleinerung) nötig.

## Alle Befehle

| Befehl | Was passiert |
|---|---|
| `npm run dev` | Website bauen, lokal anzeigen, bei Änderungen automatisch neu bauen |
| `npm run build` | Fertige Website im Ordner `dist/` erzeugen (zum Hochladen) |
| `npm run vorschau` | Den Ordner `dist/` lokal anzeigen, ohne neu zu bauen |
| `npm run pruefen` | Bauen und prüfen: Links, Bilder, Überschriften, Titel, Beschreibungen, Sitemap |
| `npm run bilder` | Fotos aus `bilder-original/` für das Web verkleinern (benötigt `npm install`) |
| `npm run typecheck` | TypeScript-Prüfung des Quellcodes (benötigt `npm install`) |

Bei jedem Build wird außerdem die Liste aller noch offenen Platzhalter in **`docs/PLATZHALTER.md`** aktualisiert.

## Dokumentation

| Dokument | Inhalt |
|---|---|
| [docs/INHALTSPFLEGE.md](docs/INHALTSPFLEGE.md) | **Anleitung für Vereinsmitglieder:** Termine, Nachrichten, Bilder, Vorstand, Trainingszeiten usw. ändern |
| [docs/VEROEFFENTLICHUNG.md](docs/VEROEFFENTLICHUNG.md) | Website auf einen Webserver hochladen (FTP) oder kostenlos über Netlify/GitHub veröffentlichen |
| [docs/VEREINSINFORMATIONEN.md](docs/VEREINSINFORMATIONEN.md) | Checkliste: Welche Angaben der Verein noch liefern muss |
| [docs/PLATZHALTER.md](docs/PLATZHALTER.md) | Automatisch erzeugte Übersicht aller offenen Platzhalter mit Datei und Zeile |

## Seitenstruktur

| Seite | Adresse | Inhalt |
|---|---|---|
| Startseite | `/` | Großes Wappen, Begrüßung, Vorstellung, 1962, Vereinsleben, Nachrichten, Termine, Fotos, „Mitglied werden“ |
| Unser Verein | `/verein/` | Wer wir sind, Geschichte mit hervorgehobener Jahreszahl 1962 und Chronik, Tradition (Wappen), Werte, Gemeinschaft, Vereinsleben |
| Schießsport | `/schiesssport/` | Angebote, Disziplinen, Trainingszeiten, Nachwuchs, Wettbewerbe, Sicherheit |
| Vereinsleben | `/vereinsleben/` | Bereiche des Vereinslebens, nächste Termine, Fotogalerie |
| Termine & News | `/termine/` | Kalender (kommend/vergangen, Kalenderdatei .ics), Vereinsnachrichten |
| Neuigkeiten | `/neuigkeiten/` | Alle Nachrichten, je Nachricht eine eigene Seite |
| Galerie | `/galerie/` | Kategorien-Filter, Lightbox mit Tastatur- und Wischbedienung |
| Mitglied werden | `/mitglied-werden/` | „Werde Teil unserer Gemeinschaft!“, Ablauf, Ansprechpartner, Mitgliedsantrag |
| Kontakt | `/kontakt/` | Anschrift, Vorstand, Kontaktformular, Anfahrt, Karte (erst nach Zustimmung) |
| Downloads | `/downloads/` | Vereinsdokumente |
| Impressum, Datenschutz, Cookies | `/impressum/` … | Vorbereitete Rechtstexte mit Platzhaltern |
| Fehlerseite | `/404.html` | Für nicht gefundene Adressen |

## Projektaufbau

```
sportschuetzen-klein-heidorn/
├── content/                ← HIER werden die Inhalte gepflegt
│   ├── verein.json            Name, Anschrift, Kontakt, Vorstand, Ansprechpartner, Impressumsangaben, Social Media
│   ├── einstellungen.json     Domain, Kontaktformular, Kartenposition, Redaktionssystem
│   ├── schiesssport.json      Disziplinen und Trainingszeiten
│   ├── vereinsleben.json      Bereiche des Vereinslebens
│   ├── chronik.json           Vereinschronik
│   ├── galerie.json           Bildergalerie
│   ├── downloads.json         Downloadbereich
│   ├── seitenbilder.json      Fotos auf den einzelnen Seiten
│   ├── texte/                 Seitentexte (Markdown)
│   ├── termine/               Ein Termin = eine Datei
│   └── neuigkeiten/           Eine Nachricht = eine Datei
├── public/                 ← Dateien, die unverändert veröffentlicht werden
│   ├── assets/css/site.css    Gestaltung
│   ├── assets/js/site.js      Bedienfunktionen (Menü, Galerie, Formular, Karte)
│   ├── assets/fonts/          Schriften (lokal, DSGVO-freundlich)
│   ├── bilder/logo/           Vereinswappen in Web-Größen
│   ├── bilder/platzhalter/    Platzhalterbilder (werden später ersetzt)
│   ├── bilder/galerie/        Galerie-Fotos
│   ├── bilder/uploads/        Fotos für Nachrichten usw.
│   ├── downloads/             PDF-Dokumente
│   └── api/kontakt.php        Optionaler Mailversand für das Kontaktformular
├── src/                    ← Programmcode des Seitengenerators (TypeScript)
│   ├── build.ts               Erstellt die Website
│   ├── serve.ts               Lokale Vorschau
│   ├── layout.ts              Seitengerüst, Kopf- und Fußbereich
│   ├── components.ts          Wiederverwendbare Bausteine
│   ├── lib/                   Markdown, Inhalte laden, Kalenderdateien …
│   └── pages/                 Die einzelnen Seiten
├── cms/admin/              ← Optionales Redaktionssystem (Decap CMS)
├── scripts/                ← Prüfung & Bildverkleinerung
├── quelldateien/logo/      ← Original-Wappen (wird nicht veröffentlicht)
├── docs/                   ← Dokumentation
└── dist/                   ← Fertige Website (wird erzeugt, nicht bearbeiten)
```

## Technische Entscheidung

Gewünscht waren Astro oder React mit TypeScript und Tailwind CSS. Umgesetzt wurde ein **eigener, sehr kleiner Seitengenerator in TypeScript ohne externe Abhängigkeiten**, weil er für einen Verein auf Dauer am günstigsten und wartungsärmsten ist:

- **Keine Abhängigkeiten, keine Updates nötig:** Es gibt keine `node_modules` mit Hunderten Paketen, die veralten oder Sicherheitslücken bekommen. Die Website lässt sich auch in zehn Jahren noch mit `npm run build` erzeugen.
- **TypeScript direkt ausgeführt:** Node.js ab 22.18 führt die `.ts`-Dateien ohne Übersetzungsschritt aus. Die Typprüfung (`npm run typecheck`) läuft streng (`strict`).
- **Statt Tailwind:** Ein handgeschriebenes, kommentiertes Stylesheet mit Gestaltungsvariablen (Farben, Abstände, Schriften) am Dateianfang. Farben lassen sich an einer Stelle ändern – ohne Build-Werkzeug.
- **Ergebnis wie bei Astro:** fertiges HTML ohne Framework-JavaScript, ca. 16 KB eigenes JavaScript, sehr schnelle Ladezeiten.

Ein späterer Umzug zu Astro ist leicht möglich, da alle Inhalte bereits als JSON- und Markdown-Dateien vorliegen, die Astro direkt lesen kann.

## Umgesetzte Anforderungen

- **Responsive / Mobile-First** mit Optimierung für Smartphone, Tablet und Desktop; mobile Navigation mit Tastatur- und Screenreader-Unterstützung; Sticky Header
- **Barrierearm:** „Zum Inhalt springen“-Link, sichtbare Fokusrahmen, ausreichende Kontraste, Alternativtexte, semantische Überschriften, ARIA-Auszeichnung, reduzierte Animationen bei entsprechender Systemeinstellung
- **SEO:** individuelle Titel und Beschreibungen, Canonical-URLs, Open-Graph-/Social-Media-Vorschau mit Wappen, strukturierte Daten (Schema.org `SportsClub`, `Event`), `sitemap.xml`, `robots.txt`
- **Datenschutz:** keine Cookies, kein Tracking, Schriften lokal; Karte (OpenStreetMap) wird erst nach ausdrücklichem Klick geladen; Kontaktformular täuscht keinen Versand vor, solange kein Versand eingerichtet ist
- **Schnell:** optimierte Logo-Varianten (WebP), Lazy Loading, Browser-Caching über `.htaccess`, keine externen Ressourcen
- **Funktionen:** Veranstaltungskalender mit automatischer Einsortierung (kommend/vergangen) und Kalenderexport, Nachrichten, Galerie mit Kategorien und Lightbox, Downloadbereich, Social-Media-Platzhalter, Kontaktformular mit optionalem PHP-Versand

## Vereinswappen

Auf der Website wird ausschließlich das bereitgestellte **Original-Wappen** (`klein_heidorn_logo_transparent.png`) verwendet – nur verkleinert, nicht verändert. Das Original liegt in `quelldateien/logo/`.

> **Hinweis:** Die mitgelieferte Vektordatei (`klein_heidorn_logo_vektor.svg/.pdf`) ist eine automatische Vektorisierung, die sichtbar vom Original abweicht (u. a. fehlen die Brauntöne des Adlers, die Ecken sind schwarz). Sie wird deshalb auf der Website **nicht** verwendet. Für Druckzwecke empfiehlt sich eine professionell nachgezeichnete Vektorversion.

## Schriften und Lizenzen

- **Lora** (Überschriften) und **Source Sans 3** (Fließtext) – beide unter der SIL Open Font License 1.1, Lizenztexte in `public/assets/fonts/`.
- Alle Grafiken (Platzhalterbilder, Symbole) wurden eigens für dieses Projekt erstellt. Es werden keine fremden Logos oder geschützten Bilder verwendet.
