# Website veröffentlichen

Die Website besteht nach dem Build nur aus fertigen Dateien im Ordner **`dist/`**. Diese Dateien können auf **jedem gewöhnlichen Webhosting** veröffentlicht werden – eine Datenbank ist nicht nötig. Es gibt zwei Wege:

| | Weg A: Eigenes Webhosting (FTP) | Weg B: GitHub + Netlify (kostenlos) |
|---|---|---|
| Kosten | Webhosting-Paket (oft schon vorhanden; Domain inklusive) | 0 € (Domain ggf. extra) |
| Pflege | Dateien bearbeiten, bauen, per FTP hochladen | Änderung speichern → Website aktualisiert sich automatisch |
| Redaktionssystem im Browser | nein | ja (Decap CMS) |
| Kontaktformular | per PHP direkt nutzbar | PHP nicht verfügbar – stattdessen Netlify Forms o. Ä. nötig |
| Geeignet für | Vereine mit vorhandenem Hosting und einer technisch versierten Person | Vereine mit mehreren Redakteurinnen und Redakteuren |

---

## Vor der ersten Veröffentlichung – Checkliste

- [ ] Alle Pflichtangaben im **Impressum** ausgefüllt (Vorstand, Anschrift, Registergericht, Registernummer, Kontakt) – siehe [VEREINSINFORMATIONEN.md](VEREINSINFORMATIONEN.md)
- [ ] **Datenschutzerklärung** ausgefüllt (Hosting-Anbieter, Speicherdauer der Logdateien, Stand) und rechtlich geprüft
- [ ] `websiteUrl` in `content/einstellungen.json` auf die echte Domain gesetzt
- [ ] Beispieltermine und Beispielnachrichten ersetzt oder gelöscht
- [ ] Offene Platzhalter geprüft: [PLATZHALTER.md](PLATZHALTER.md)
- [ ] `npm run pruefen` meldet „Keine Fehler gefunden“
- [ ] Kontaktformular eingerichtet **oder** bewusst inaktiv gelassen (der Hinweis auf der Seite bleibt dann sichtbar)
- [ ] SSL-Zertifikat (https) beim Hoster aktiviert

---

## Weg A: Eigenes Webhosting per FTP

Geeignet für alle üblichen Anbieter (z. B. IONOS, Strato, all-inkl.com, Hetzner, netcup, domainFACTORY). Benötigt werden nur die **FTP-Zugangsdaten** aus dem Kundenmenü des Hosters.

### 1. Website bauen

```bash
npm run build
```

Danach enthält der Ordner `dist/` die komplette Website.

### 2. FTP-Programm einrichten

Empfohlen: das kostenlose Programm **[FileZilla](https://filezilla-project.org/)**.

1. FileZilla öffnen → *Datei → Servermanager → Neuer Server*.
2. Protokoll: **SFTP** oder **FTP mit expliziter TLS-Verschlüsselung** (je nach Hoster).
3. Server, Benutzername und Passwort aus dem Kundenmenü eintragen → *Verbinden*.

### 3. Dateien hochladen

1. Links (lokal) den Ordner `dist/` öffnen, rechts (Server) das Webverzeichnis der Domain (oft `/`, `/htdocs` oder `/html` – siehe Kundenmenü).
2. **Den Inhalt** von `dist/` markieren (nicht den Ordner selbst), also `index.html`, `.htaccess`, `assets/`, `bilder/` usw.
3. Per Rechtsklick *Hochladen*. Bei Nachfrage vorhandene Dateien überschreiben.

> **Versteckte Datei `.htaccess`:** In FileZilla unter *Server → Anzeige versteckter Dateien erzwingen* aktivieren, damit sie mit hochgeladen wird. Sie sorgt für schnelle Ladezeiten, die eigene Fehlerseite und Sicherheitseinstellungen.

### 4. HTTPS aktivieren

Im Kundenmenü des Hosters das (meist kostenlose) **SSL-Zertifikat** für die Domain aktivieren. Danach in `public/.htaccess` den Block „HTTPS erzwingen“ aktivieren (die `#`-Zeichen am Zeilenanfang entfernen), neu bauen und hochladen.

### 5. Aktualisierungen

Nach jeder Änderung: `npm run build` und erneut hochladen. Es genügt, die geänderten Dateien hochzuladen – im Zweifel einfach alles.

> **Alte Dateien:** Wurde ein Termin oder eine Nachricht gelöscht, bleibt die alte Datei auf dem Server liegen, bis Sie sie dort ebenfalls löschen. FileZilla bietet dafür *Ansicht → Verzeichnisvergleich*.

### Website in einem Unterordner

Alle Links der Website sind relativ – sie funktioniert daher auch unter z. B. `https://www.beispiel.de/schuetzen/`. In diesem Fall:

- `websiteUrl` in `content/einstellungen.json` mit Unterordner angeben: `"https://www.beispiel.de/schuetzen"`.
- In `public/.htaccess` die Zeile `ErrorDocument 404 /404.html` in `ErrorDocument 404 /schuetzen/404.html` ändern.

### Kontaktformular aktivieren (PHP)

Siehe [INHALTSPFLEGE.md, Abschnitt 12](INHALTSPFLEGE.md#12-kontaktformular-und-karte-einschalten). Nach dem Aktivieren wird `api/kontakt.php` mit veröffentlicht. Voraussetzungen: PHP ab Version 7.4 und aktivierter Mailversand (Standard bei den genannten Hostern). Das Skript prüft alle Eingaben, schützt vor Spam (unsichtbares Feld, Begrenzung auf 5 Nachrichten in 10 Minuten) und speichert keine Daten.

---

## Weg B: Kostenlos über GitHub + Netlify (mit Redaktionssystem)

Bei diesem Weg liegt das Projekt in einem kostenlosen **GitHub**-Repository. **Netlify** (kostenloser Tarif) baut die Website bei jeder Änderung automatisch neu und veröffentlicht sie.

### 1. Projekt auf GitHub hochladen

1. Konto auf [github.com](https://github.com) anlegen (für den Verein, z. B. mit der Vereins-E-Mail-Adresse).
2. Neues **privates** Repository anlegen, z. B. `vereinswebsite`.
3. Den Projektordner hochladen (ohne `dist/` und `node_modules/` – dafür sorgt die Datei `.gitignore`), z. B. mit [GitHub Desktop](https://desktop.github.com/).

### 2. Mit Netlify verbinden

1. Bei [netlify.com](https://www.netlify.com) mit dem GitHub-Konto anmelden.
2. *Add new site → Import an existing project → GitHub* → Repository wählen.
3. Die Einstellungen werden aus der Datei `netlify.toml` übernommen (Build-Befehl `npm run build`, Ordner `dist`). *Deploy* klicken.
4. Unter *Domain management* die eigene Domain verbinden (Anleitung bei Netlify). HTTPS wird automatisch eingerichtet.

### 3. Redaktionssystem einschalten

1. In `content/einstellungen.json`:
   ```json
   "cms": { "aktiv": true, "githubRepo": "VEREINSKONTO/vereinswebsite", "branch": "main" }
   ```
2. Anmeldung einrichten: In Netlify unter *Site configuration → Access & security → OAuth* einen **GitHub-Anbieter** hinzufügen. Die dafür nötige „OAuth App“ wird auf GitHub unter *Settings → Developer settings → OAuth Apps* angelegt (Callback-URL: `https://api.netlify.com/auth/done`). Eine genaue, aktuelle Anleitung bietet die [Decap-CMS-Dokumentation zum GitHub-Backend](https://decapcms.org/docs/github-backend/).
3. Redakteurinnen und Redakteure benötigen ein eigenes GitHub-Konto und werden im Repository als *Collaborator* eingeladen.
4. Danach ist die Redaktion unter `https://ihre-domain.de/admin/` erreichbar. Jede gespeicherte Änderung löst automatisch einen neuen Build aus; nach ca. einer Minute ist sie online.

> Die Menüpunkte bei Netlify und GitHub ändern sich gelegentlich. Maßgeblich sind die jeweils aktuellen Anleitungen der Anbieter.

### Kontaktformular bei Weg B

Netlify führt kein PHP aus. Das Formular zeigt dann weiterhin den Hinweis „noch nicht eingerichtet“. Alternativen: Kontaktaufnahme per E-Mail-Link (bereits vorhanden) oder Einbindung von *Netlify Forms* (im kostenlosen Tarif mit begrenztem Kontingent; Datenschutzerklärung entsprechend ergänzen).

---

## Kombination: Redaktionssystem + eigenes Webhosting

Wer das eigene Webhosting behalten und trotzdem das Redaktionssystem nutzen möchte, kann den Build bei GitHub automatisch ausführen und per FTP hochladen lassen (z. B. mit einer GitHub Action wie „FTP-Deploy-Action“). Das erfordert etwas Einarbeitung und sollte von einer technisch versierten Person eingerichtet werden.

## Nach der Veröffentlichung

- **Google Search Console** (kostenlos): Domain bestätigen und `https://ihre-domain.de/sitemap.xml` einreichen – so wird die Website schneller gefunden.
- **Vorschau in sozialen Netzwerken** testen: Link z. B. in WhatsApp schicken – es sollte das Wappen mit Vereinsnamen erscheinen.
- Gelegentlich `npm run pruefen` ausführen, um defekte Links zu finden.
