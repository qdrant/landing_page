/**
 * <qd-code language="...">: code in the website's syntax colors, by the kit's own tokenizer
 * (qdrant-brand-kit web/lib/code.tsx, imported unmodified, so a kit bump brings its changes). Each token with a
 * role becomes a span with the kit's web-tok-<role> class, which web.css colors by theme.
 *
 * Hugo renders the code as plain text inside the element (partials/marketing-26/components/code-panel.html), so
 * without this script the code reads the same, in the text color only.
 */
import { tokenize } from 'qdrant-brand-kit/web/lib/code.tsx';

class QdCode extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-enhanced')) return;
    const code = this.querySelector('code');
    if (!code) return;
    const tokens = tokenize(code.textContent, this.getAttribute('language') || 'text');
    const out = document.createDocumentFragment();
    for (const token of tokens) {
      if (!token.role) {
        out.append(token.text);
        continue;
      }
      const span = document.createElement('span');
      span.className = `web-tok-${token.role}`;
      span.textContent = token.text;
      out.append(span);
    }
    code.replaceChildren(out);
    this.setAttribute('data-enhanced', '');
  }
}

if (!customElements.get('qd-code')) {
  customElements.define('qd-code', QdCode);
}
