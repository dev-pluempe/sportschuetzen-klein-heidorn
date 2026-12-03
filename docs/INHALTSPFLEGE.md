# Inhalte pflegen – Anleitung für Vereinsmitglieder

Diese Anleitung erklärt Schritt für Schritt, wie Sie Termine, Nachrichten, Bilder und Vereinsangaben ändern. Programmierkenntnisse sind nicht nötig.

**Kurz gesagt:** Alle Inhalte stehen im Ordner `content/`. Sie ändern dort eine Datei, speichern sie – und erstellen die Website neu.

---

## Inhalt

1. [So funktioniert die Pflege](#1-so-funktioniert-die-pflege)
2. [Das richtige Werkzeug](#2-das-richtige-werkzeug)
3. [Platzhalter ersetzen](#3-platzhalter-ersetzen)
4. [Einen Termin eintragen](#4-einen-termin-eintragen)
5. [Eine Nachricht veröffentlichen](#5-eine-nachricht-veröffentlichen)
6. [Vereinsangaben, Vorstand und Ansprechpartner](#6-vereinsangaben-vorstand-und-ansprechpartner)
7. [Trainingszeiten und Disziplinen](#7-trainingszeiten-und-disziplinen)
8. [Seitentexte ändern](#8-seitentexte-ändern)
9. [Bilder und Galerie](#9-bilder-und-galerie)
10. [Dokumente zum Herunterladen](#10-dokumente-zum-herunterladen)
11. [Chronik, Vereinsleben und Social Media](#11-chronik-vereinsleben-und-social-media)
12. [Kontaktformular und Karte einschalten](#12-kontaktformular-und-karte-einschalten)
13. [Textformatierung (Markdown)](#13-textformatierung-markdown)
14. [Wenn etwas nicht klappt](#14-wenn-etwas-nicht-klappt)
15. [Bequemer: Redaktionssystem im Browser (optional)](#15-bequemer-redaktionssystem-im-browser-optional)

---

## 1. So funktioniert die Pflege

```
 Datei in content/ ändern  →  npm run dev (Vorschau prüfen)  →  npm run build  →  dist/ hochladen
```

1. Öffnen Sie die passende Datei im Ordner `content/` (siehe Abschnitte unten).
2. Ändern Sie den Text und speichern Sie die Datei.
3. Starten Sie die Vorschau mit `npm run dev` und schauen Sie sich die Änderung unter http://localhost:4321 an. Die Vorschau aktualisiert sich bei jedem Speichern automatisch – im Browser einfach die Seite neu laden.
4. Wenn alles passt: `npm run build` ausführen und den Inhalt des Ordners `dist/` auf den Webserver hochladen (siehe [VEROEFFENTLICHUNG.md](VEROEFFENTLICHUNG.md)).

> **Tipp:** Mit `npm run pruefen` lässt sich vor dem Hochladen prüfen, ob alle Links und Bilder funktionieren.

## 2. Das richtige Werkzeug

Verwenden Sie einen **einfachen Texteditor**, keinen Word-Prozessor:

- **Empfohlen (kostenlos):** [Visual Studio Code](https://code.visualstudio.com/) – zeigt Fehler in JSON-Dateien farbig an.
- Alternativ: Notepad++ (Windows), TextEdit im Modus „Reiner Text“ (Mac).
- Dateien immer im Format **UTF-8** speichern (Standard in den genannten Editoren), damit Umlaute korrekt erscheinen.

Es gibt zwei Arten von Inhaltsdateien:

| Dateityp | Wofür | Worauf achten |
|---|---|---|
| `.json` | Listen und Angaben (Vorstand, Trainingszeiten, Galerie …) | Text steht immer in `"Anführungszeichen"`, Einträge werden durch **Komma** getrennt – nach dem letzten Eintrag **kein** Komma |
| `.md` | Texte, Termine, Nachrichten | Oben steht zwischen `---` ein Kopfbereich mit Angaben, darunter der Text |

## 3. Platzhalter ersetzen

Alle noch fehlenden Angaben stehen als Platzhalter in **doppelten eckigen Klammern** in den Dateien, zum Beispiel:

```json
"telefon": "[[Telefonnummer]]",
```

Auf der Website erscheinen Platzhalter **gelb gestrichelt markiert** mit einem ✎-Zeichen. So ersetzen Sie einen Platzhalter – die Klammern werden mit entfernt:

```json
"telefon": "05031 123456",
```

**Welche Platzhalter gibt es noch?** Die Datei [`docs/PLATZHALTER.md`](PLATZHALTER.md) wird bei jedem Build automatisch aktualisiert und listet jeden offenen Platzhalter mit Datei und Zeilennummer auf.

Termine und Nachrichten, die mit `beispiel: true` gekennzeichnet sind, sind reine Musterbeiträge mit dem Etikett „Beispiel“. Bitte ersetzen oder löschen Sie diese vor dem Start der Website.

## 4. Einen Termin eintragen

Jeder Termin ist eine eigene Datei im Ordner **`content/termine/`**.

1. Kopieren Sie die Vorlage [`docs/vorlagen/termin-vorlage.md`](vorlagen/termin-vorlage.md) in den Ordner `content/termine/`.
2. Benennen Sie die Datei sinnvoll um, am besten mit Datum, z. B. `2027-06-12-sommerfest.md` (nur Kleinbuchstaben, Zahlen und Bindestriche, keine Umlaute oder Leerzeichen).
3. Füllen Sie die Angaben aus:

```markdown
---
titel: "Sommerfest"
datum: 2027-06-12
uhrzeit: "15:00"
ende_uhrzeit: "22:00"
ort: "Schießstand Klein Heidorn"
kategorie: "Vereinsleben"
beispiel: false
---
Wir feiern gemeinsam mit Familien und Freunden. Für Essen und Getränke ist gesorgt.
```

| Angabe | Bedeutung | Format |
|---|---|---|
| `titel` | Name der Veranstaltung | Text in Anführungszeichen |
| `datum` | Tag der Veranstaltung | **JJJJ-MM-TT**, z. B. `2027-06-12` |
| `uhrzeit` | Beginn (leer lassen = ganztägig) | `"SS:MM"`, z. B. `"15:00"` |
| `ende_datum` | Nur bei mehrtägigen Veranstaltungen | JJJJ-MM-TT |
| `ende_uhrzeit` | Ende (optional) | `"SS:MM"` |
| `ort` | Veranstaltungsort | Text |
| `kategorie` | z. B. Vereinsleben, Schießsport, Verein | Text |
| `beispiel` | Nur für Mustereinträge `true`, sonst `false` | true / false |

Unter dem zweiten `---` steht die Beschreibung (beliebig lang, Formatierung siehe [Abschnitt 13](#13-textformatierung-markdown)).

**Automatisch:** Termine werden nach Datum sortiert. Ist ein Termin vorbei, rutscht er von selbst in „Vergangene Veranstaltungen“ – auch ohne neuen Build. Für jeden Termin wird eine Kalenderdatei erzeugt („In meinen Kalender eintragen“). Auf der Startseite erscheinen die nächsten drei Termine.

**Termin absagen oder löschen:** Datei löschen. Alternativ den Titel ändern, z. B. `"ABGESAGT: Sommerfest"`.

## 5. Eine Nachricht veröffentlichen

Jede Nachricht ist eine Datei im Ordner **`content/neuigkeiten/`** – genauso wie bei Terminen.

1. Vorlage [`docs/vorlagen/nachricht-vorlage.md`](vorlagen/nachricht-vorlage.md) nach `content/neuigkeiten/` kopieren.
2. Umbenennen, z. B. `2027-06-14-rueckblick-sommerfest.md`. Der Dateiname wird Teil der Internetadresse: `…/neuigkeiten/2027-06-14-rueckblick-sommerfest/`.
3. Ausfüllen:

```markdown
---
titel: "Rückblick: Unser Sommerfest"
datum: 2027-06-14
teaser: "Bei bestem Wetter feierten wir am Samstag unser Sommerfest."
bild: "/bilder/uploads/sommerfest-2027.webp"
bild_alt: "Mitglieder sitzen an Biertischen vor dem Vereinsheim"
beispiel: false
---
Hier steht der ausführliche Bericht …
```

- `teaser` ist der Kurztext für die Startseite und die Übersicht (1–2 Sätze).
- `bild` ist optional. Das Foto vorher in `public/bilder/uploads/` ablegen (siehe [Abschnitt 9](#9-bilder-und-galerie)).
- `bild_alt` beschreibt kurz, was auf dem Foto zu sehen ist (wichtig für blinde Menschen und Suchmaschinen).

Die drei neuesten Nachrichten erscheinen automatisch auf der Startseite.

## 6. Vereinsangaben, Vorstand und Ansprechpartner

Datei: **`content/verein.json`**

```json
"adresse": {
  "strasse": "Musterweg 1",
  "plz": "31515",
  "ort": "Wunstorf – Klein Heidorn",
  "zusatz": ""
},
"kontakt": {
  "telefon": "05031 123456",
  "email": "info@beispiel-verein.de",
  "erreichbarkeit": "Zu den Trainingszeiten am Schießstand"
},
```

**Vorstand** – jede Person ist ein Block in geschweiften Klammern. Weitere Personen fügen Sie hinzu, indem Sie einen Block kopieren und **durch ein Komma** vom vorherigen trennen:

```json
"vorstand": [
  { "funktion": "1. Vorsitzende", "name": "Erika Muster", "telefon": "05031 123456", "email": "vorsitz@beispiel-verein.de", "foto": "" },
  { "funktion": "Kassenwart", "name": "Max Beispiel", "telefon": "", "email": "", "foto": "" }
],
```

- Leere Felder (`""`) werden auf der Website einfach weggelassen.
- `foto` ist optional, z. B. `"/bilder/uploads/erika-muster.webp"`. **Nur mit Einverständnis der Person!** Ohne Foto erscheint ein neutrales Symbolbild.
- Die **Ansprechpartner** (`ansprechpartner`) funktionieren genauso. Der **erste** Eintrag erscheint als Ansprechperson auf der Seite „Mitglied werden“.

**Rechtliche Angaben** (`rechtliches`) – werden automatisch in Impressum und Datenschutzerklärung übernommen: Registergericht, Vereinsregisternummer, vertretungsberechtigter Vorstand, inhaltlich verantwortliche Person, Webhosting-Anbieter, Speicherdauer der Server-Logdateien, Hinweis zur Auftragsverarbeitung, ggf. Datenschutzbeauftragte/r, Rechtsgrundlage für Fotos, Bildnachweise und „Stand“ der Datenschutzerklärung. Felder, die nicht zutreffen (z. B. kein Datenschutzbeauftragter), auf `""` setzen – dann entfällt der Absatz.

> Solange im Impressum oder in der Datenschutzerklärung noch Platzhalter stehen, zeigen diese Seiten oben automatisch einen Hinweis an. Er verschwindet, sobald alle Angaben ausgefüllt sind.

## 7. Trainingszeiten und Disziplinen

Datei: **`content/schiesssport.json`**

```json
"trainingszeiten": [
  { "tag": "Dienstag", "uhrzeit": "18:00 – 20:00 Uhr", "angebot": "Training für alle", "ort": "Schießstand", "hinweis": "" },
  { "tag": "Freitag", "uhrzeit": "17:00 – 18:30 Uhr", "angebot": "Jugendtraining", "ort": "Schießstand", "hinweis": "nicht in den Schulferien" }
],
"trainingshinweis": "An Feiertagen findet kein Training statt."
```

**Disziplinen** stehen in derselben Datei unter `"disziplinen"` – mit `name`, `beschreibung`, `hinweis` (für wen geeignet) und optional einem `bild`. Beliebig viele Einträge sind möglich; die Karten ordnen sich automatisch an.

## 8. Seitentexte ändern

Die längeren Texte aller Seiten liegen einzeln im Ordner **`content/texte/`**. Der Dateiname verrät, wo der Text erscheint:

| Datei | Erscheint auf |
|---|---|
| `start-begruessung.md` | Startseite, große Begrüßung (Überschrift + Text) |
| `start-vorstellung.md`, `start-vereinsleben.md` | Startseite |
| `verein-*.md` | „Unser Verein“ (Wer wir sind, Geschichte, Tradition, Werte, Gemeinschaft, Vereinsleben) |
| `schiesssport-*.md` | „Schießsport“ (Einleitung, Training, Nachwuchs, Wettbewerbe, Sicherheit) |
| `vereinsleben-einleitung.md` | „Vereinsleben“ |
| `mitglied-*.md` | „Mitglied werden“ (Warum, Erwartung, Kennenlernen, Ablauf) |
| `kontakt-anfahrt.md` | „Kontakt“, Anfahrtsbeschreibung |

Jede Datei hat oben eine Überschrift (`titel:`) und darunter den Text. Bitte die Dateien **nicht umbenennen**.

> **Redaktioneller Hinweis:** Die allgemein formulierten Texte (z. B. Werte, Vorteile einer Mitgliedschaft, Sicherheit) sind Entwürfe. Bitte vom Vorstand lesen lassen und nur das stehen lassen, was für den Verein zutrifft.

## 9. Bilder und Galerie

### Fotos vorbereiten

- Querformat bevorzugen, möglichst Seitenverhältnis **4:3**.
- **Größe:** höchstens 1600 Pixel breit und unter 400 KB. Am einfachsten:
  - mit `npm run bilder` (Fotos vorher in den Ordner `bilder-original/` legen; benötigt einmalig `npm install`), oder
  - im Browser auf [squoosh.app](https://squoosh.app): Format **WebP**, Breite **1600**.
- Dateinamen ohne Leerzeichen und Umlaute, z. B. `sommerfest-2027-01.webp`.
- **Wichtig – Datenschutz und Urheberrecht:** Nur Fotos verwenden, an denen der Verein die Rechte hat, und auf denen die abgebildeten Personen mit der Veröffentlichung einverstanden sind (bei Kindern die Eltern). Keine Fotos aus dem Internet übernehmen.

### Ein Foto zur Galerie hinzufügen

1. Foto in `public/bilder/galerie/` ablegen.
2. In **`content/galerie.json`** unter `"bilder"` einen Eintrag ergänzen:

```json
{ "datei": "/bilder/galerie/sommerfest-2027-01.webp", "titel": "Sommerfest 2027", "kategorie": "veranstaltungen", "alt": "Mitglieder beim gemeinsamen Grillen" },
```

Erlaubte Kategorien: `vereinsleben`, `veranstaltungen`, `schiesssport`, `mannschaften`, `historisch` (bei historischen Fotos zusätzlich `"jahr": "1975"` möglich). Die Reihenfolge in der Datei ist die Reihenfolge in der Galerie; die ersten sechs Bilder erscheinen auf der Startseite.

**Platzhalter entfernen:** Die Einträge mit `/bilder/platzhalter/…` einfach löschen, sobald echte Fotos vorhanden sind.

### Fotos auf den einzelnen Seiten

Die großen Bilder auf Startseite, „Unser Verein“, „Schießsport“ und „Mitglied werden“ werden in **`content/seitenbilder.json`** festgelegt. Tragen Sie dort den Pfad zum neuen Foto, eine Bildbeschreibung (`alt`) und optional eine Bildunterschrift ein. Die Bilder der Bereiche auf der Seite „Vereinsleben“ stehen in `content/vereinsleben.json`, die der Disziplinen in `content/schiesssport.json`.

### Das Vereinswappen

Das Wappen liegt in mehreren Größen in `public/bilder/logo/` und sollte nicht verändert werden. Das Original befindet sich in `quelldateien/logo/`.

## 10. Dokumente zum Herunterladen

1. PDF-Datei in **`public/downloads/`** ablegen, z. B. `mitgliedsantrag.pdf`.
2. In **`content/downloads.json`** muss der Dateiname mit dem Eintrag übereinstimmen:

```json
{ "titel": "Mitgliedsantrag", "beschreibung": "Antrag auf Aufnahme in den Verein zum Ausdrucken.", "datei": "/downloads/mitgliedsantrag.pdf", "kategorie": "Mitgliedschaft" },
```

Solange eine Datei fehlt, zeigt die Website „Dokument folgt“ statt eines kaputten Links. Dokumente der Kategorie `Mitgliedschaft` erscheinen zusätzlich auf der Seite „Mitglied werden“. Vorgeschlagene Dokumente, die der Verein nicht hat (z. B. eine Beitragsordnung), einfach aus der Liste löschen.

## 11. Chronik, Vereinsleben und Social Media

- **Chronik:** `content/chronik.json` – Einträge mit `jahr`, `titel` und `text`. Die Reihenfolge in der Datei ist die Reihenfolge auf der Seite.
- **Bereiche des Vereinslebens:** `content/vereinsleben.json` – Titel, Text und Bild je Bereich. Bereiche, die nicht zum Verein passen (z. B. „Ausflüge“), einfach löschen.
- **Social Media:** in `content/verein.json` unter `socialMedia` den Link eintragen und `"aktiv": true` setzen. Erst dann erscheint der Link im Fußbereich.

## 12. Kontaktformular und Karte einschalten

Beide Einstellungen stehen in **`content/einstellungen.json`**.

### Kontaktformular

Solange kein Versand eingerichtet ist, zeigt das Formular deutlich an, dass Nachrichten **nicht** übermittelt werden. So schalten Sie den Versand ein (Voraussetzung: Webhosting mit PHP – bei fast allen Anbietern vorhanden):

```json
"kontaktformular": {
  "aktiv": true,
  "empfaengerEmail": "vorstand@ihre-vereinsdomain.de",
  "absenderEmail": "noreply@ihre-vereinsdomain.de",
  "betreffPraefix": "[Website]"
}
```

- `empfaengerEmail`: Wer die Nachrichten erhält.
- `absenderEmail`: Eine Adresse **Ihrer eigenen Domain** (viele Anbieter lehnen andere Absender ab). Antworten gehen automatisch an die Person, die das Formular ausgefüllt hat.

Nach dem nächsten Build wird die Datei `api/kontakt.php` mit veröffentlicht. **Nach dem Hochladen unbedingt einmal eine Testnachricht schicken.** Kommt keine E-Mail an, im Kundenmenü des Hosters prüfen, ob der PHP-Mailversand aktiviert ist.

### Karte

Sobald die genaue Lage des Schießstands feststeht, die Koordinaten eintragen. Sie erhalten sie z. B. auf [openstreetmap.org](https://www.openstreetmap.org): Rechtsklick auf den Ort → „Adresse anzeigen“ – die beiden Zahlen oben links sind Breiten- und Längengrad.

```json
"karte": { "breitengrad": 52.12345, "laengengrad": 9.12345, "zoom": 16, "beschriftung": "Schießstand der Sportschützen Klein Heidorn e. V." }
```

Die Karte wird aus Datenschutzgründen erst geladen, wenn Besucher auf „Karte laden“ klicken. Die Datenschutzerklärung passt sich automatisch an.

### Vorschau-Modus („In Vorbereitung“)

Solange die Website noch nicht fertig ist, kann sie mit einem Wasserzeichen „In Vorbereitung“ und einem Hinweisbalken versehen werden. Suchmaschinen werden in dieser Zeit ausgesperrt.

```json
"vorschau": { "aktiv": true, "text": "Diese Website befindet sich noch in Vorbereitung. Inhalte sind vorläufig und noch nicht vollständig." }
```

Zum offiziellen Start `"aktiv": false` setzen – Wasserzeichen und Balken verschwinden, Suchmaschinen dürfen die Seite wieder aufnehmen.

### Domain

Tragen Sie die endgültige Internetadresse bei `"websiteUrl"` ein, z. B. `"https://www.sportschuetzen-klein-heidorn.de"` (ohne Schrägstrich am Ende). Sie wird für Sitemap, Suchmaschinen und Vorschaubilder in sozialen Netzwerken benötigt.

## 13. Textformatierung (Markdown)

In allen `.md`-Dateien können Sie Texte einfach formatieren:

| Sie schreiben | Ergebnis |
|---|---|
| `**fett**` | **fett** |
| `*kursiv*` | *kursiv* |
| `[Linktext](https://www.beispiel.de)` | Link zu einer anderen Website |
| `[Zur Galerie](/galerie/)` | Link zu einer Seite dieser Website |
| `## Zwischenüberschrift` | Zwischenüberschrift |
| `- Punkt` (jede Zeile) | Aufzählung |
| `1. Schritt` (jede Zeile) | Nummerierte Liste |
| `> Zitat` | Hervorgehobenes Zitat |
| Leerzeile | Neuer Absatz |

## 14. Wenn etwas nicht klappt

Der Build bricht bei Fehlern ab und nennt **Datei und meist auch die Zeile**. Häufige Ursachen:

| Meldung / Problem | Lösung |
|---|---|
| „enthält einen Formatfehler“ (JSON) | Fehlendes oder überzähliges Komma, fehlendes Anführungszeichen. Nach dem letzten Eintrag einer Liste steht **kein** Komma. |
| „datum muss im Format JJJJ-MM-TT“ | Datum als `2027-06-12` schreiben, nicht `12.06.2027`. |
| „unbekannte Kategorie“ (Galerie) | Nur die in Abschnitt 9 genannten Kategorien verwenden. |
| Umlaute erscheinen falsch | Datei im Format UTF-8 speichern. |
| Bild wird nicht angezeigt | Pfad prüfen: beginnt mit `/bilder/…`, Groß-/Kleinschreibung beachten, Datei liegt unter `public/bilder/…`. |
| Änderung nicht sichtbar | Browser-Seite neu laden (Strg + F5); nach dem Hochladen ggf. kurz warten. |

Bei Unsicherheit hilft es, die geänderte Datei mit einer funktionierenden Datei zu vergleichen. Vor größeren Änderungen eine Sicherungskopie des Ordners `content/` anlegen.

## 15. Bequemer: Redaktionssystem im Browser (optional)

Für Vereine, die Inhalte lieber im Browser über Formulare pflegen möchten, ist das kostenlose Redaktionssystem **[Decap CMS](https://decapcms.org/)** vorbereitet. Es bearbeitet genau dieselben Dateien in `content/` – mit Eingabemasken, Datumsauswahl und Bild-Upload, ganz ohne Texteditor.

Voraussetzung ist, dass das Projekt in einem (kostenlosen) GitHub-Repository liegt und z. B. über Netlify veröffentlicht wird. Die Einrichtung ist in [VEROEFFENTLICHUNG.md](VEROEFFENTLICHUNG.md#weg-b-kostenlos-über-github--netlify-mit-redaktionssystem) beschrieben. Danach erreichen berechtigte Mitglieder die Redaktion unter `https://ihre-domain.de/admin/`.

> Das Redaktionssystem speichert die Anmeldung im Browser der Redakteurinnen und Redakteure (Local Storage). Für normale Website-Besucher wird es nicht geladen.
