/**
 * Hilfsfunktionen für sichere HTML-Ausgabe und Platzhalter.
 *
 * Platzhalter werden in allen Inhaltsdateien so geschrieben:  [[Text des Platzhalters]]
 * Sie erscheinen auf der Website deutlich markiert und werden beim Build
 * automatisch in docs/PLATZHALTER.md aufgelistet.
 */

const PH_RE = /\[\[([^\]]+?)\]\]/g;

/** Maskiert Sonderzeichen für HTML-Text und -Attribute. */
export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Enthält der Wert (noch) einen Platzhalter? */
export function isPlaceholder(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  const s = String(value).trim();
  if (s === '') return true;
  PH_RE.lastIndex = 0;
  return PH_RE.test(s);
}

/** Wandelt bereits maskierten Text so um, dass Platzhalter hervorgehoben werden. */
export function markPlaceholders(escaped: string): string {
  return escaped.replace(
    PH_RE,
    (_m, inner: string) =>
      `<span class="ph" title="Platzhalter – bitte in den Inhaltsdateien ergänzen"><span class="ph__icon" aria-hidden="true">✎</span>${inner}</span>`,
  );
}

/** Text sicher ausgeben – Platzhalter werden sichtbar markiert. */
export function txt(value: unknown): string {
  return markPlaceholders(esc(value));
}

/** Text für Attribute (alt, title, meta) – Platzhalter-Klammern werden entfernt. */
export function plain(value: unknown): string {
  return String(value ?? '').replace(PH_RE, (_m, inner: string) => inner).trim();
}

/** Attributwert: Klammern entfernen und maskieren. */
export function attr(value: unknown): string {
  return esc(plain(value));
}

/** Zeilenumbrüche (\n) als <br> ausgeben. */
export function multiline(value: unknown): string {
  return txt(value).replace(/\r?\n/g, '<br>');
}

/** Erlaubte Link-Ziele (verhindert javascript:-Links aus Inhaltsdateien). */
export function safeUrl(url: unknown): string {
  const u = plain(url);
  if (/^(https?:|mailto:|tel:|\/|#|\.\/|\.\.\/)/i.test(u)) return u;
  if (/^[a-z0-9._-]+(\/|$)/i.test(u) && !u.includes(':')) return u;
  return '#';
}

/** Kleine Template-Hilfe: Fügt nur "wahre" Teile zusammen. */
export function join(parts: Array<string | false | null | undefined>, sep = ''): string {
  return parts.filter((p): p is string => typeof p === 'string' && p !== '').join(sep);
}

/** Telefonnummer für tel:-Links aufbereiten. */
export function telHref(phone: string): string {
  return 'tel:' + plain(phone).replace(/[^0-9+]/g, '');
}

/** Wandelt einen Titel in einen URL-tauglichen Namen um. */
export function slugify(s: string): string {
  return plain(s)
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'eintrag';
}
