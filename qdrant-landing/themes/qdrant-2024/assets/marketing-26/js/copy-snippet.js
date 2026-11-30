/**
 * <qd-copy-snippet>: copies its data-text to the clipboard (partials/marketing-26/components/copy-snippet.html).
 * The button shows a check for two seconds (data-copied) and a polite live region says "Copied", as the kit's
 * CopySnippet does with its Copy and Check icons.
 */
class QdCopySnippet extends HTMLElement {
  connectedCallback() {
    this.button = this.querySelector('button');
    this.status = this.querySelector('[role="status"]');
    this.label = this.button?.getAttribute('aria-label') ?? 'Copy';
    this.button?.addEventListener('click', () => this.copy());
  }

  async copy() {
    try {
      await navigator.clipboard.writeText(this.dataset.text ?? '');
    } catch {
      return;
    }
    clearTimeout(this.timer);
    this.setAttribute('data-copied', '');
    this.button.setAttribute('aria-label', 'Copied');
    if (this.status) this.status.textContent = 'Copied';
    this.timer = setTimeout(() => {
      this.removeAttribute('data-copied');
      this.button.setAttribute('aria-label', this.label);
      if (this.status) this.status.textContent = '';
    }, 2000);
  }
}

if (!customElements.get('qd-copy-snippet')) {
  customElements.define('qd-copy-snippet', QdCopySnippet);
}
