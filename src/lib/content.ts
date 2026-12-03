/**
 * Lädt alle Inhalte aus dem Ordner content/ und prüft sie auf typische Fehler.
 * Fehlermeldungen nennen immer die betroffene Datei, damit Vereinsmitglieder
 * Tippfehler schnell finden.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { parseFrontmatter } from './frontmatter.ts';
import { markdown } from './markdown.ts';
import { slugify } from './html.ts';

export interface Person {
  funktion: string;
  name: string;
  telefon?: string;
  email?: string;
  foto?: string;
  hinweis?: string;
}
export interface Verein {
  name: string;
  kurzname: string;
  jahr: string;
  ortsteil: string;
  stadt: string;
  region: string;
  bundesland: string;
  leitspruch: string;
  adresse: { strasse: string; plz: string; ort: string; zusatz?: string };
  kontakt: { telefon: string; email: string; erreichbarkeit?: string };
  vorstand: Person[];
  ansprechpartner: Person[];
  rechtliches: {
    registergericht: string;
    registernummer: string;
    vertretung: string;
    verantwortlichInhalt: string;
    hoster: string;
    logSpeicherdauer: string;
    auftragsverarbeitung: string;
    datenschutzbeauftragter: string;
    fotoRechtsgrundlage: string;
    bildnachweise: string;
    datenschutzStand: string;
  };
  socialMedia: Array<{ name: string; url: string; aktiv: boolean }>;
}
export interface Einstellungen {
  websiteUrl: string;
  /** Vorschau-Modus: Wasserzeichen + Hinweisbalken, Suchmaschinen ausgesperrt */
  vorschau?: { aktiv: boolean; text: string };
  kontaktformular: { aktiv: boolean; empfaengerEmail: string; absenderEmail: string; betreffPraefix: string };
  karte: { breitengrad: number | null; laengengrad: number | null; zoom: number; beschriftung: string };
  cms: { aktiv: boolean; githubRepo: string; branch: string };
}
export interface Disziplin { name: string; beschreibung: string; hinweis?: string; bild?: string }
export interface Trainingszeit { tag: string; uhrzeit: string; angebot: string; ort?: string; hinweis?: string }
export interface Schiesssport { disziplinen: Disziplin[]; trainingszeiten: Trainingszeit[]; trainingshinweis: string }
export interface Bereich { titel: string; text: string; bild: string; bildAlt: string }
export interface Vereinsleben { bereiche: Bereich[] }
export interface ChronikEintrag { jahr: string; titel: string; text: string }
export interface GalerieBild { datei: string; titel: string; kategorie: string; alt: string; jahr?: string }
export interface Galerie { kategorien: Array<{ id: string; name: string }>; bilder: GalerieBild[] }
export interface Seitenbild { datei: string; alt: string; bildunterschrift?: string }
export interface Seitenbilder {
  startseite_vereinsleben: Seitenbild[];
  verein_wer_wir_sind: Seitenbild;
  schiesssport_angebote: Seitenbild;
  mitglied_werden: Seitenbild;
}
export interface Dokument { titel: string; beschreibung: string; datei: string; kategorie: string }

export interface Text { key: string; titel: string; html: string; file: string }
export interface Termin {
  slug: string; file: string;
  titel: string; datum: string; uhrzeit: string; endeDatum: string; endeUhrzeit: string;
  ort: string; kategorie: string; beispiel: boolean; html: string; beschreibungText: string;
  start: Date; ende: Date; ganztags: boolean;
}
export interface Nachricht {
  slug: string; file: string;
  titel: string; datum: string; teaser: string; bild: string; bildAlt: string; beispiel: boolean;
  html: string; date: Date;
}

export interface Content {
  root: string;
  verein: Verein;
  einstellungen: Einstellungen;
  schiesssport: Schiesssport;
  vereinsleben: Vereinsleben;
  chronik: ChronikEintrag[];
  galerie: Galerie;
  downloads: Dokument[];
  seitenbilder: Seitenbilder;
  texte: Record<string, Text>;
  termine: Termin[];
  nachrichten: Nachricht[];
}

function readJson<T>(file: string): T {
  const raw = readFileSync(file, 'utf8');
  try {
    return JSON.parse(raw) as T;
  } catch (e) {
    const msg = (e as Error).message;
    const pos = /position (\d+)/.exec(msg);
    let where = '';
    if (pos) {
      const before = raw.slice(0, Number(pos[1]));
      where = ` (Zeile ${before.split('\n').length})`;
    }
    throw new Error(`Die Datei ${file} enthält einen Formatfehler${where}: ${msg}\nTipp: Häufig fehlt ein Komma oder ein Anführungszeichen.`);
  }
}

function str(v: unknown): string { return v === undefined || v === null ? '' : String(v); }

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{1,2}:\d{2}$/;

function mdFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_')).sort().map((f) => join(dir, f));
}

/** Datum + Uhrzeit (deutsche Ortszeit) → Date. Ohne Uhrzeit: Tagesanfang. */
export function berlinDate(datum: string, uhrzeit: string, endOfDay = false): Date {
  const [y, m, d] = datum.split('-').map(Number);
  const [hh, mm] = (uhrzeit || (endOfDay ? '23:59' : '00:00')).split(':').map(Number);
  // Offset für Europe/Berlin bestimmen (Sommer-/Winterzeit)
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const parts = Object.fromEntries(fmt.formatToParts(new Date(guess)).map((p) => [p.type, p.value]));
  const asBerlin = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour) % 24, Number(parts.minute));
  const offset = asBerlin - guess;
  return new Date(guess - offset);
}

export function loadContent(root: string): Content {
  const c = (p: string) => join(root, 'content', p);
  const verein = readJson<Verein>(c('verein.json'));
  const einstellungen = readJson<Einstellungen>(c('einstellungen.json'));
  const schiesssport = readJson<Schiesssport>(c('schiesssport.json'));
  const vereinsleben = readJson<Vereinsleben>(c('vereinsleben.json'));
  const chronik = readJson<{ eintraege: ChronikEintrag[] }>(c('chronik.json')).eintraege ?? [];
  const galerie = readJson<Galerie>(c('galerie.json'));
  const downloads = readJson<{ dokumente: Dokument[] }>(c('downloads.json')).dokumente ?? [];
  const seitenbilder = readJson<Seitenbilder>(c('seitenbilder.json'));

  // Freitexte
  const texte: Record<string, Text> = {};
  for (const file of mdFiles(c('texte'))) {
    const { data, body } = parseFrontmatter(readFileSync(file, 'utf8'), file);
    const key = basename(file, '.md');
    texte[key] = { key, titel: str(data.titel), html: markdown(body), file };
  }

  // Termine
  const termine: Termin[] = [];
  for (const file of mdFiles(c('termine'))) {
    const { data, body } = parseFrontmatter(readFileSync(file, 'utf8'), file);
    const datum = str(data.datum).slice(0, 10);
    if (!DATE_RE.test(datum)) throw new Error(`Termin ${file}: "datum" muss im Format JJJJ-MM-TT angegeben sein (z. B. 2027-03-14).`);
    const uhrzeit = str(data.uhrzeit);
    if (uhrzeit && !TIME_RE.test(uhrzeit)) throw new Error(`Termin ${file}: "uhrzeit" muss im Format SS:MM angegeben sein (z. B. 19:30).`);
    const endeDatum = str(data.ende_datum).slice(0, 10) || datum;
    if (!DATE_RE.test(endeDatum)) throw new Error(`Termin ${file}: "ende_datum" muss im Format JJJJ-MM-TT angegeben sein.`);
    const endeUhrzeit = str(data.ende_uhrzeit);
    if (endeUhrzeit && !TIME_RE.test(endeUhrzeit)) throw new Error(`Termin ${file}: "ende_uhrzeit" muss im Format SS:MM angegeben sein.`);
    const start = berlinDate(datum, uhrzeit);
    const ende = endeUhrzeit ? berlinDate(endeDatum, endeUhrzeit) : uhrzeit && endeDatum === datum ? new Date(start.getTime() + 2 * 3600e3) : berlinDate(endeDatum, '', true);
    termine.push({
      slug: basename(file, '.md'), file,
      titel: str(data.titel), datum, uhrzeit, endeDatum, endeUhrzeit,
      ort: str(data.ort), kategorie: str(data.kategorie), beispiel: data.beispiel === true,
      html: markdown(body), beschreibungText: body.trim(),
      start, ende, ganztags: !uhrzeit,
    });
  }
  termine.sort((a, b) => a.start.getTime() - b.start.getTime());

  // Nachrichten
  const nachrichten: Nachricht[] = [];
  for (const file of mdFiles(c('neuigkeiten'))) {
    const { data, body } = parseFrontmatter(readFileSync(file, 'utf8'), file);
    const datum = str(data.datum).slice(0, 10);
    if (!DATE_RE.test(datum)) throw new Error(`Nachricht ${file}: "datum" muss im Format JJJJ-MM-TT angegeben sein.`);
    nachrichten.push({
      slug: slugify(basename(file, '.md')), file,
      titel: str(data.titel), datum, teaser: str(data.teaser), bild: str(data.bild), bildAlt: str(data.bild_alt),
      beispiel: data.beispiel === true, html: markdown(body), date: berlinDate(datum, '12:00'),
    });
  }
  nachrichten.sort((a, b) => b.date.getTime() - a.date.getTime());

  // Pflichtfelder grob prüfen
  for (const b of galerie.bilder) {
    if (!galerie.kategorien.some((k) => k.id === b.kategorie)) {
      throw new Error(`galerie.json: Bild "${b.datei}" hat die unbekannte Kategorie "${b.kategorie}". Erlaubt: ${galerie.kategorien.map((k) => k.id).join(', ')}`);
    }
  }

  return { root, verein, einstellungen, schiesssport, vereinsleben, chronik, galerie, downloads, seitenbilder, texte, termine, nachrichten };
}

/** Liefert einen Freitext oder einen deutlich sichtbaren Hinweis, falls die Datei fehlt. */
export function text(content: Content, key: string): Text {
  return content.texte[key] ?? {
    key, titel: `[[Text "${key}" fehlt]]`, file: `content/texte/${key}.md`,
    html: `<p><span class="ph">Die Datei content/texte/${key}.md fehlt.</span></p>`,
  };
}
