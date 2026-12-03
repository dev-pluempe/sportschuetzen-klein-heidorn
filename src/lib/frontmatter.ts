/**
 * Liest den Kopfbereich ("Frontmatter") von Markdown-Dateien:
 *
 * ---
 * titel: "Mein Titel"
 * datum: 2027-01-16
 * ---
 * Text …
 *
 * Unterstützt einfache YAML-Werte: Text (mit/ohne Anführungszeichen),
 * true/false, mehrzeilige Blöcke (| und >) – genug für Termine und Nachrichten.
 */
export type FrontmatterValue = string | boolean;
export interface Parsed {
  data: Record<string, FrontmatterValue>;
  body: string;
  bodyStartLine: number;
}

function unquote(v: string): string {
  const t = v.trim();
  if (t.startsWith('"') && t.endsWith('"') && t.length >= 2) {
    return t.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
  }
  if (t.startsWith("'") && t.endsWith("'") && t.length >= 2) {
    return t.slice(1, -1).replace(/''/g, "'");
  }
  return t;
}

export function parseFrontmatter(source: string, file = ''): Parsed {
  const text = source.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  if (!text.startsWith('---\n')) return { data: {}, body: text, bodyStartLine: 1 };
  const end = text.indexOf('\n---', 4);
  if (end === -1) throw new Error(`Frontmatter in ${file} ist nicht mit --- abgeschlossen.`);
  const head = text.slice(4, end).split('\n');
  const afterHead = text.slice(end + 4).replace(/^[^\n]*\n?/, '');
  const data: Record<string, FrontmatterValue> = {};

  for (let i = 0; i < head.length; i++) {
    const line = head[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = /^([A-Za-z0-9_äöüÄÖÜß-]+):\s*(.*)$/.exec(line);
    if (!m) throw new Error(`Unverständliche Zeile ${i + 2} in ${file}: "${line}"`);
    const key = m[1];
    let value = m[2];
    if (/^[|>][+-]?$/.test(value.trim())) {
      const folded = value.trim().startsWith('>');
      const block: string[] = [];
      while (i + 1 < head.length && (/^\s+/.test(head[i + 1]) || head[i + 1].trim() === '')) {
        block.push(head[++i].replace(/^\s{1,4}/, ''));
      }
      data[key] = folded ? block.join(' ').replace(/\s+/g, ' ').trim() : block.join('\n').trim();
      continue;
    }
    const uq = unquote(value);
    if (/^(true|ja)$/i.test(value.trim())) data[key] = true;
    else if (/^(false|nein)$/i.test(value.trim())) data[key] = false;
    else data[key] = uq;
  }
  return { data, body: afterHead, bodyStartLine: head.length + 3 };
}
