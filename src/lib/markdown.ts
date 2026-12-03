/**
 * Schlanker Markdown-Umwandler (ohne externe Abhängigkeiten).
 *
 * Unterstützt: Überschriften (## / ###), Absätze, **fett**, *kursiv*,
 * [Links](https://…), Aufzählungen (- …), nummerierte Listen (1. …),
 * Zitate (> …), Trennlinien (---) und Platzhalter [[…]].
 * HTML im Text wird aus Sicherheitsgründen nicht ausgeführt.
 */
import { esc, markPlaceholders, safeUrl } from './html.ts';

function inline(src: string): string {
  let s = esc(src);
  // Platzhalter zuerst, damit [[…]] nicht als Link interpretiert wird
  s = markPlaceholders(s);
  // Links [Text](URL)
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text: string, url: string) => {
    const href = safeUrl(url.replace(/&amp;/g, '&'));
    const external = /^https?:/i.test(href);
    return `<a href="${esc(href)}"${external ? ' rel="noopener" target="_blank"' : ''}>${text}${external ? '<span class="sr-only"> (öffnet in neuem Tab)</span>' : ''}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
  return s;
}

export function markdown(md: string, opts: { headingOffset?: number } = {}): string {
  const offset = opts.headingOffset ?? 0;
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  let para: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;
  let quote: string[] = [];

  const flushPara = () => {
    if (para.length) out.push(`<p>${para.map(inline).join('<br>')}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) out.push(`<${list.type}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.type}>`);
    list = null;
  };
  const flushQuote = () => {
    if (quote.length) out.push(`<blockquote><p>${quote.map(inline).join('<br>')}</p></blockquote>`);
    quote = [];
  };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.trim() === '') { flushAll(); continue; }

    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      flushAll();
      const level = Math.min(6, h[1].length + offset);
      out.push(`<h${level}>${inline(h[2])}</h${level}>`);
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) { flushAll(); out.push('<hr>'); continue; }

    const q = /^>\s?(.*)$/.exec(line);
    if (q) { flushPara(); flushList(); quote.push(q[1]); continue; }

    const ul = /^\s*[-*]\s+(.*)$/.exec(line);
    const ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (ul || ol) {
      flushPara(); flushQuote();
      const type = ul ? 'ul' : 'ol';
      const current = list as { type: 'ul' | 'ol'; items: string[] } | null;
      if (!current || current.type !== type) { flushList(); list = { type, items: [] }; }
      (list as unknown as { items: string[] }).items.push((ul ?? ol)![1]);
      continue;
    }
    flushList(); flushQuote();
    para.push(line.trim());
  }
  flushAll();
  return out.join('\n');
}

/** Markdown ohne umschließendes <p> für kurze Einzeiler. */
export function markdownInline(md: string): string {
  return inline(md);
}
