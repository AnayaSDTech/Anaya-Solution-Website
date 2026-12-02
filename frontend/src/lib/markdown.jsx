/**
 * A small Markdown renderer for the legal documents (src/content/legal-docs).
 * Ported unchanged in behaviour from TheroGyan's apps/web/src/lib/markdown.tsx.
 * It builds React elements, never raw HTML.
 * Supports: # to #### headings (with anchors), paragraphs, - and 1. lists, | tables |, > notes,
 * **bold**, *italic*, [links](url) and {{placeholders}} from LEGAL.
 * Only difference: links to site paths (/...) use the router, so they work when the
 * site is served from a subfolder (e.g. /v2/).
 */
import { Link } from 'react-router';
import { LEGAL } from '@/content/legal-docs/values';

export function fill(text) {
  return text.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in LEGAL ? String(LEGAL[k]) : m));
}

export function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function inline(text, key = 'i') {
  const out = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[1] !== undefined) out.push(<strong key={k}>{inline(m[1], k)}</strong>);
    else if (m[2] !== undefined) out.push(<em key={k}>{inline(m[2], k)}</em>);
    else {
      const href = m[4];
      const safe = /^(https?:|mailto:|\/|#)/.test(href) ? href : '#';
      const external = /^https?:/.test(safe);
      if (safe.startsWith('/')) {
        out.push(<Link key={k} to={safe}>{inline(m[3], k)}</Link>);
      } else {
        out.push(
          <a key={k} href={safe} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {inline(m[3], k)}
          </a>,
        );
      }
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function headings(md) {
  return fill(md)
    .split('\n')
    .flatMap((l) => {
      const m = /^(#{2,3})\s+(.*)$/.exec(l);
      return m ? [{ level: m[1].length, text: m[2], id: slugify(m[2]) }] : [];
    });
}

export function Markdown({ source, classNames = {} }) {
  return <>{blocks(fill(source).replace(/\r/g, '').split('\n'), 'b', classNames)}</>;
}

const LIST_ITEM = /^([-*]|\d+\.)\s+/;

function blocks(lines, prefix, cls) {
  const out = [];
  let i = 0;
  let b = 0;
  const isBlockStart = (l) => /^(#{1,4}\s|[-*]\s|\d+\.\s|\||>)/.test(l) || !l.trim() || /^\s/.test(l);
  while (i < lines.length) {
    const line = lines[i];
    const key = `${prefix}${b++}`;
    if (!line.trim()) {
      i++;
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const Tag = `h${level}`;
      out.push(<Tag key={key} id={level > 1 ? slugify(h[2]) : undefined}>{inline(h[2], key)}</Tag>);
      i++;
      continue;
    }
    if (LIST_ITEM.test(line)) {
      const ordered = /^\d+\./.test(line);
      const items = [];
      while (i < lines.length && LIST_ITEM.test(lines[i]) && /^\d+\./.test(lines[i]) === ordered) {
        const first = lines[i].replace(LIST_ITEM, '');
        i++;
        // The item's own lines: indented continuation, nested lists and paragraphs (blank lines allowed between).
        const body = [];
        while (i < lines.length) {
          if (/^\s{2,}\S/.test(lines[i])) {
            body.push(lines[i++]);
            continue;
          }
          if (!lines[i].trim() && i + 1 < lines.length && /^\s{2,}\S/.test(lines[i + 1])) {
            body.push('');
            i++;
            continue;
          }
          break;
        }
        const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length), 99);
        const dedented = body.map((l) => l.slice(Math.min(indent, l.length)));
        const lead = [first];
        while (dedented.length && dedented[0].trim() && !LIST_ITEM.test(dedented[0])) lead.push(dedented.shift().trim());
        const k = `${key}-${items.length}`;
        items.push(
          <li key={k}>
            {inline(lead.join(' '), k)}
            {dedented.length > 0 && blocks(dedented, `${k}-`, cls)}
          </li>,
        );
      }
      const List = ordered ? 'ol' : 'ul';
      out.push(<List key={key}>{items}</List>);
      continue;
    }
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        <div key={key} className={cls.table} role="region" aria-label="Table" tabIndex={0}>
          <table>
            <thead>
              <tr>{head.map((c, j) => <th key={j} scope="col">{inline(c, `${key}-h${j}`)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, j) => (
                <tr key={j}>{r.map((c, k) => <td key={k}>{inline(c, `${key}-${j}-${k}`)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (line.startsWith('>')) {
      const parts = [];
      while (i < lines.length && lines[i].startsWith('>')) parts.push(lines[i++].replace(/^>\s?/, ''));
      out.push(<aside key={key} className={cls.note}>{inline(parts.join(' '), key)}</aside>);
      continue;
    }
    const para = [line.trim()];
    i++;
    while (i < lines.length && !isBlockStart(lines[i])) para.push(lines[i++].trim());
    out.push(<p key={key}>{inline(para.join(' '), key)}</p>);
  }
  return out;
}
