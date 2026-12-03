# Benötigte Vereinsinformationen

Diese Checkliste fasst zusammen, welche Angaben der Verein für eine vollständige Website liefern muss. Sie eignet sich zum Ausdrucken für die nächste Vorstandssitzung.

Spalte „Datei“: Dort wird die Angabe eingetragen (Details in [INHALTSPFLEGE.md](INHALTSPFLEGE.md)).
**Pflicht** = rechtlich erforderlich bzw. für den Start unbedingt nötig.

## Bereits bekannt und verwendet

| Angabe | Wert |
|---|---|
| Vereinsname | Sportschützen Klein Heidorn e. V. |
| Standort | Klein Heidorn, Stadt Wunstorf, Region Hannover, Niedersachsen |
| Jahreszahl auf dem Vereinswappen | 1962 (wird nur als Jahreszahl des Wappens genannt – keine Aussage zu Gründungsereignissen) |
| Vereinswappen | Original-PNG, unverändert eingebunden |
| Designrichtung | traditionell-modern |

## 1. Rechtliche Pflichtangaben (Impressum & Datenschutz)

| ✓ | Angabe | Pflicht | Datei |
|---|---|:-:|---|
| ☐ | Vollständige Anschrift des Vereinssitzes (Straße, Hausnummer, PLZ, Ort) – kein Postfach | **Pflicht** | `content/verein.json` → `adresse` |
| ☐ | Vertretungsberechtigter Vorstand gemäß Satzung (Vor- und Nachnamen, Funktion) | **Pflicht** | `verein.json` → `rechtliches.vertretung` |
| ☐ | Registergericht (Amtsgericht) | **Pflicht** | `rechtliches.registergericht` |
| ☐ | Vereinsregisternummer | **Pflicht** | `rechtliches.registernummer` |
| ☐ | E-Mail-Adresse des Vereins | **Pflicht** | `kontakt.email` |
| ☐ | Telefonnummer (oder ein anderer schneller Kontaktweg) | **Pflicht** | `kontakt.telefon` |
| ☐ | Inhaltlich verantwortliche Person nach § 18 Abs. 2 MStV (Name, Anschrift) | **Pflicht** | `rechtliches.verantwortlichInhalt` |
| ☐ | Webhosting-Anbieter (Name, Anschrift) und Speicherdauer der Server-Logdateien | **Pflicht** | `rechtliches.hoster`, `rechtliches.logSpeicherdauer` |
| ☐ | Vertrag zur Auftragsverarbeitung mit dem Hoster abgeschlossen? (danach Hinweis leeren) | **Pflicht** | `rechtliches.auftragsverarbeitung` |
| ☐ | Datenschutzbeauftragte/r benannt? (falls ja: Kontaktdaten) | wenn vorhanden | `rechtliches.datenschutzbeauftragter` (sonst leeren) |
| ☐ | Regelung zur Veröffentlichung von Fotos (Einwilligungen, Satzung/Datenschutzordnung) | **Pflicht** bei Personenfotos | `rechtliches.fotoRechtsgrundlage` |
| ☐ | Datum („Stand“) der Datenschutzerklärung | **Pflicht** | `rechtliches.datenschutzStand` |
| ☐ | Bildnachweise (Fotografinnen/Fotografen) | bei fremden Fotos | `rechtliches.bildnachweise` |
| ☐ | Rechtliche Prüfung von Impressum und Datenschutzerklärung (z. B. über Landessportbund oder Schützenverband) | empfohlen | – |

## 2. Kontakt und Ansprechpartner

| ✓ | Angabe | Datei |
|---|---|---|
| ☐ | Erreichbarkeit (z. B. „zu den Trainingszeiten“) | `verein.json` → `kontakt.erreichbarkeit` |
| ☐ | Vorstandsmitglieder: Funktion, Name, ggf. Telefon/E-Mail, ggf. Foto (mit Einverständnis) | `verein.json` → `vorstand` |
| ☐ | Ansprechperson für Mitgliedschaften | `verein.json` → `ansprechpartner` (erster Eintrag) |
| ☐ | Ansprechperson für Schießsport/Training | `verein.json` → `ansprechpartner` |
| ☐ | Ansprechperson für Nachwuchs (falls vorhanden) | `verein.json` → `ansprechpartner` |
| ☐ | Adresse des Schießstands/Vereinsheims, falls abweichend vom Vereinssitz | `verein.json` → `adresse.zusatz` |
| ☐ | Anfahrtsbeschreibung (Auto, Parken, Bus/Bahn, Barrierefreiheit) | `content/texte/kontakt-anfahrt.md` |
| ☐ | Koordinaten des Schießstands für die Karte | `content/einstellungen.json` → `karte` |
| ☐ | Social-Media-Auftritte (Links) | `verein.json` → `socialMedia` |

## 3. Schießsport

| ✓ | Angabe | Datei |
|---|---|---|
| ☐ | Angebotene Disziplinen mit kurzer Beschreibung und Zielgruppe | `content/schiesssport.json` → `disziplinen` |
| ☐ | Trainingszeiten (Tag, Uhrzeit, Gruppe, Ort), Ausnahmen (Ferien/Feiertage) | `schiesssport.json` → `trainingszeiten` |
| ☐ | Schießstand: Art und Anzahl der Stände, Ausstattung | `content/texte/schiesssport-einleitung.md` |
| ☐ | Verbandszugehörigkeit (z. B. Kreis-/Landesverband) | `texte/verein-wer-wir-sind.md` |
| ☐ | Ablauf eines Trainings, Leihwaffen/-ausrüstung, Trainerinnen/Trainer | `texte/schiesssport-training.md` |
| ☐ | Nachwuchsangebot, Mindestalter je Disziplin | `texte/schiesssport-nachwuchs.md` |
| ☐ | Wettbewerbe, Rundenwettkämpfe, Meisterschaften | `texte/schiesssport-wettbewerbe.md` |
| ☐ | Vereinsinterne Sicherheitsregeln / Standordnung | `texte/schiesssport-sicherheit.md` |

## 4. Verein, Geschichte und Vereinsleben

| ✓ | Angabe | Datei |
|---|---|---|
| ☐ | Mitgliederzahl, Besonderheiten des Vereins | `texte/verein-wer-wir-sind.md` |
| ☐ | Bestätigte Fakten zur Vereinsgeschichte (Chronik mit Jahreszahlen) | `content/chronik.json` |
| ☐ | Bedeutung der Jahreszahl 1962 (laut Vereinsunterlagen) | `chronik.json` (erster Eintrag) |
| ☐ | Vereinstraditionen (z. B. Fahne, Königsschießen, feste Termine) | `texte/verein-tradition.md` |
| ☐ | Prüfung der Wertetexte durch den Vorstand | `texte/verein-werte.md` |
| ☐ | Welche Bereiche des Vereinslebens zutreffen (Feste, Ausflüge …) + Kurzbeschreibungen | `content/vereinsleben.json` |
| ☐ | Termine des Vereinsjahres | `content/termine/` |
| ☐ | Erste echte Nachrichten | `content/neuigkeiten/` |

## 5. Mitgliedschaft

| ✓ | Angabe | Datei |
|---|---|---|
| ☐ | Ablauf des ersten Kennenlernens (z. B. Besuch beim Training) | `texte/mitglied-kennenlernen.md` |
| ☐ | Angebote für neue Mitglieder | `texte/mitglied-erwartung.md` |
| ☐ | Aufnahmeverfahren laut Satzung | `texte/mitglied-ablauf.md` |
| ☐ | Beiträge und Aufnahmebedingungen (nur aus Satzung/Beitragsordnung übernehmen) | `texte/mitglied-ablauf.md` |
| ☐ | Mitgliedsantrag als PDF | `public/downloads/mitgliedsantrag.pdf` |
| ☐ | Satzung, Beitragsordnung, SEPA-Mandat, Datenschutzhinweise für Mitglieder als PDF (sofern vorhanden) | `public/downloads/` + `content/downloads.json` |

## 6. Bilder

| ✓ | Angabe | Datei |
|---|---|---|
| ☐ | Fotos aus dem Vereinsleben, von Veranstaltungen, vom Schießsport, von Mannschaften | `public/bilder/galerie/` + `content/galerie.json` |
| ☐ | Historische Aufnahmen (mit Jahr) | wie oben, Kategorie `historisch` |
| ☐ | Bilder für die Seiten (Vereinsheim/Gruppenfoto, Schießstand, einladendes Vereinsfoto) | `content/seitenbilder.json` |
| ☐ | Einverständnis aller abgebildeten Personen, Nutzungsrechte der Fotografen | – |

## 7. Technik

| ✓ | Angabe | Datei |
|---|---|---|
| ☐ | Domain (Internetadresse) | `content/einstellungen.json` → `websiteUrl` |
| ☐ | Webhosting-Zugang (FTP) oder Entscheidung für GitHub/Netlify | – |
| ☐ | E-Mail-Empfänger für das Kontaktformular + Absenderadresse der eigenen Domain | `einstellungen.json` → `kontaktformular` |
| ☐ | Wer pflegt die Website? (mindestens zwei Personen empfohlen) | – |
