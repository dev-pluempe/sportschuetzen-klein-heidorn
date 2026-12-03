/** Erzeugt Kalenderdateien (.ics), damit Besucher Termine in ihren Kalender übernehmen können. */
import type { Termin } from './content.ts';
import { plain } from './html.ts';

function icsEscape(s: string): string {
  return plain(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
/** Zeilen nach RFC 5545 auf 75 Oktette falten. */
function fold(line: string): string {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let cur = '';
  let curLen = 0;
  for (const ch of line) {
    const len = Buffer.byteLength(ch, 'utf8');
    if (curLen + len > (parts.length ? 74 : 75)) { parts.push(cur); cur = ''; curLen = 0; }
    cur += ch; curLen += len;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}
const utc = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const dateOnly = (s: string) => s.replace(/-/g, '');
function nextDay(s: string): string {
  const d = new Date(s + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

export function ics(t: Termin, opts: { domain: string; vereinsname: string; url: string }): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${icsEscape(opts.vereinsname)}//Website//DE`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${t.slug}@${opts.domain}`,
    `DTSTAMP:${utc(new Date())}`,
    t.ganztags ? `DTSTART;VALUE=DATE:${dateOnly(t.datum)}` : `DTSTART:${utc(t.start)}`,
    t.ganztags ? `DTEND;VALUE=DATE:${nextDay(t.endeDatum)}` : `DTEND:${utc(t.ende)}`,
    `SUMMARY:${icsEscape(t.titel)}`,
    t.ort ? `LOCATION:${icsEscape(t.ort)}` : '',
    t.beschreibungText ? `DESCRIPTION:${icsEscape(t.beschreibungText.replace(/[*#>[\]]/g, ''))}` : '',
    `URL:${opts.url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);
  return lines.map(fold).join('\r\n') + '\r\n';
}
