/* AiLearn utilities. Works in the browser (global window.AiLearn) and in Node (globalThis.AiLearn). */
(function (G) {
  'use strict';
  const A = (G.AiLearn = G.AiLearn || {});

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

  // Inline markdown on ALREADY-ESCAPED text: `code`, **bold**, *italic*.
  function inline(s) {
    return s
      .split(/(`[^`]+`)/)
      .map((p) => {
        if (p.length > 1 && p[0] === '`' && p[p.length - 1] === '`') return '<code>' + p.slice(1, -1) + '</code>';
        return p
          .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
          .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
      })
      .join('');
  }

  // Tiny, safe markdown: paragraphs, lists, fenced code, tables, bold/italic/code. Everything is escaped first.
  function md(src) {
    src = String(src == null ? '' : src).replace(/\r/g, '');
    const lines = src.split('\n');
    const out = [];
    let i = 0;
    const isUl = (l) => /^\s*[-*] /.test(l);
    const isOl = (l) => /^\s*\d+\. /.test(l);
    const isTable = (l) => /^\s*\|.*\|\s*$/.test(l);
    const isHead = (l) => /^#{1,4} /.test(l);
    while (i < lines.length) {
      const l = lines[i];
      if (l.trim() === '') { i++; continue; }
      if (isHead(l)) { out.push('<h4>' + inline(esc(l.replace(/^#{1,4} /, ''))) + '</h4>'); i++; continue; }
      if (l.startsWith('```')) {
        const buf = [];
        i++;
        while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
        i++;
        out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>');
        continue;
      }
      if (isTable(l)) {
        const rows = [];
        while (i < lines.length && isTable(lines[i])) rows.push(lines[i++]);
        const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const head = cells(rows[0]);
        const body = rows.slice(1).filter((r) => !/^\s*\|[\s:|-]+\|\s*$/.test(r)).map(cells);
        out.push(
          '<div class="table-wrap"><table><thead><tr>' + head.map((c) => '<th>' + inline(esc(c)) + '</th>').join('') +
          '</tr></thead><tbody>' + body.map((r) => '<tr>' + r.map((c) => '<td>' + inline(esc(c)) + '</td>').join('') + '</tr>').join('') +
          '</tbody></table></div>'
        );
        continue;
      }
      if (isUl(l) || isOl(l)) {
        const ordered = isOl(l);
        const test = ordered ? isOl : isUl;
        const items = [];
        while (i < lines.length && test(lines[i])) {
          items.push('<li>' + inline(esc(lines[i].replace(/^\s*(?:[-*]|\d+\.) /, ''))) + '</li>');
          i++;
        }
        out.push((ordered ? '<ol>' : '<ul>') + items.join('') + (ordered ? '</ol>' : '</ul>'));
        continue;
      }
      const buf = [];
      while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('```') && !isUl(lines[i]) && !isOl(lines[i]) && !isTable(lines[i]) && !isHead(lines[i])) buf.push(lines[i++]);
      out.push('<p>' + inline(esc(buf.join('\n'))).replace(/\n/g, '<br>') + '</p>');
    }
    return out.join('');
  }

  // Normalise free-text answers so "COUNT( * )" == "count(*)" and trailing ";" / "." are ignored.
  function normAnswer(s) {
    return String(s == null ? '' : s)
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[;.!]+$/, '')
      .replace(/\s*([(),=*<>+\-/])\s*/g, '$1')
      .trim();
  }

  function shuffle(arr, rnd) {
    rnd = rnd || Math.random;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Small deterministic PRNG (mulberry32) so tests and "seeded" sessions are reproducible.
  function seeded(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  const DAY = 86400000;
  const pad = (n) => (n < 10 ? '0' : '') + n;
  function dayKey(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function fmtDue(ms) {
    if (ms <= 0) return 'now';
    const m = Math.round(ms / 60000);
    if (m < 60) return 'in ' + m + ' min';
    const h = Math.round(ms / 3600000);
    if (h < 36) return 'in ' + h + ' h';
    const d = Math.round(ms / DAY);
    if (d < 60) return 'in ' + d + ' day' + (d === 1 ? '' : 's');
    return 'in ' + Math.round(d / 30) + ' months';
  }
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  A.util = { esc, md, inline, normAnswer, shuffle, seeded, DAY, dayKey, fmtDue, clamp };
})(typeof window !== 'undefined' ? window : globalThis);
