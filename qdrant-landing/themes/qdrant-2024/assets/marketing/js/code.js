/**
 * <qd-code language="...">: code in the website's syntax colors, by the kit's own tokenizer
 * (qdrant-brand-kit web/lib/code.tsx, imported unmodified, so a kit bump brings its changes). Each token with a
 * role becomes a span with the kit's web-tok-<role> class, which web.css colors by theme. A property keeps the text
 * color, so it stays plain text (the kit has no web-tok-property since cyan left the palette).
 *
 * Hugo renders the code as plain text inside the element (partials/marketing/components/code-panel.html), so
 * without this script the code reads the same, in the text color only. In a block (<pre class="web-code">), Hugo
 * renders one span per line (lib/code-lines.html) and this script rebuilds them the same way with the colors, as
 * the kit's Code does in `block` mode: each line its own span, so a long line wraps and hangs two characters in.
 */
// KIT-PENDING: from kit PR #130 until the pin includes it, for Rust, Go, Java and C# (js/kit-pending/).
import { tokenize } from './kit-pending/code.tsx';

// A tab stop every 4 columns, as .web-code's tab-size in web.css.
const TAB = 4;

function piece(token) {
  if (!token.role || token.role === 'property') return document.createTextNode(token.text);
  const span = document.createElement('span');
  span.className = `web-tok-${token.role}`;
  span.textContent = token.text;
  return span;
}

// Splits a line's tokens after its first n characters.
function splitAt(line, n) {
  const head = [];
  const tail = [];
  let left = n;
  for (const t of line) {
    if (left <= 0) tail.push(t);
    else if (t.text.length <= left) {
      head.push(t);
      left -= t.text.length;
    } else {
      head.push({ role: t.role, text: t.text.slice(0, left) });
      tail.push({ role: t.role, text: t.text.slice(left) });
      left = 0;
    }
  }
  return [head, tail];
}

/** The code's text with its line breaks, whether it is one text node or one span per line. */
export function codeText(code) {
  const lines = code.querySelectorAll('.web-code-line');
  if (!lines.length) return code.textContent;
  return [...lines].map((line) => line.textContent.replace(/\n$/, '')).join('\n');
}

function lines(tokens) {
  const out = [[]];
  for (const t of tokens) {
    t.text.split('\n').forEach((text, j) => {
      if (j > 0) out.push([]);
      if (text) out[out.length - 1].push({ text, role: t.role });
    });
  }
  // A final line break doesn't make an empty line.
  if (out.length > 1 && out[out.length - 1].length === 0) out.pop();
  return out;
}

class QdCode extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-enhanced')) return;
    const code = this.querySelector('code');
    if (!code) return;
    const tokens = tokenize(codeText(code), this.getAttribute('language') || 'text');
    const out = document.createDocumentFragment();
    if (!code.closest('pre.web-code')) {
      for (const token of tokens) out.append(piece(token));
    } else {
      for (const line of lines(tokens)) {
        const lead = line.map((t) => t.text).join('').match(/^[ \t]*/)?.[0] ?? '';
        let columns = 0;
        for (const c of lead) columns = c === '\t' ? columns + TAB - (columns % TAB) : columns + 1;
        const [head, tail] = lead ? splitAt(line, lead.length + 1) : [[], line];
        const span = document.createElement('span');
        span.className = 'web-code-line';
        span.style.setProperty('--indent', String(columns + 2));
        if (head.length) {
          const leadSpan = document.createElement('span');
          leadSpan.className = 'web-code-lead';
          for (const t of head) leadSpan.append(piece(t));
          span.append(leadSpan);
        }
        for (const t of tail) span.append(piece(t));
        if (!line.length) span.append('\n');
        out.append(span);
      }
    }
    code.replaceChildren(out);
    this.setAttribute('data-enhanced', '');
  }
}

if (!customElements.get('qd-code')) {
  customElements.define('qd-code', QdCode);
}
