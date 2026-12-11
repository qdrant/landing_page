/**
 * <qd-copy-button>: the website's copy button (partials/marketing-26/components/copy-button.html, the kit's
 * CopyButton, web/lib/copy-button.tsx). Copies its data-text, or the code shown in the nearest [data-copy-root]: the
 * first visible <pre>, so a panel with tabs copies its open tab. Shows a check for two seconds (data-state="copied"),
 * or an x when the copy failed (data-state="failed", its title saying to select the code); a polite live region
 * says "Copied" or "Couldn't copy". When the browser refuses the Clipboard API (a page in a frame without clipboard
 * access), it copies through a hidden text field instead (the kit, 2026-12-05); only when both fail does it show the x.
 */

// The older way to copy: select the text in a hidden field and copy it. The field takes focus to be selected, so
// focus goes back to where it was (the button) once it's removed, and a keyboard user stays in place (the kit, the
// review, 2026-12-09).
function copyThroughField(text) {
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.append(field);
  field.select();
  field.setSelectionRange(0, text.length);
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    focused?.focus({ preventScroll: true });
  }
}
function codeText(pre) {
  const lines = pre.querySelectorAll('.web-code-line');
  if (!lines.length) return pre.textContent;
  return [...lines].map((line) => line.textContent.replace(/\n$/, '')).join('\n');
}

class QdCopyButton extends HTMLElement {
  connectedCallback() {
    if (this.button) return;
    this.button = this.querySelector('button');
    this.status = this.querySelector('[aria-live]');
    this.title = this.button?.getAttribute('title');
    this.button?.addEventListener('click', () => this.copy());
  }

  text() {
    if (this.dataset.text != null) return this.dataset.text;
    const root = this.closest('[data-copy-root]');
    if (!root) return '';
    const pres = [...root.querySelectorAll('pre')];
    const pre = pres.find((p) => !p.closest('[hidden]') && p.getClientRects().length > 0) ?? pres[0];
    return pre ? codeText(pre) : '';
  }

  async copy() {
    let next = 'copied';
    const text = this.text();
    try {
      if (!navigator.clipboard) throw new Error('No clipboard');
      await navigator.clipboard.writeText(text);
    } catch {
      next = copyThroughField(text) ? 'copied' : 'failed';
    }
    clearTimeout(this.timer);
    this.dataset.state = next;
    if (next === 'failed') this.button.title = "Couldn't copy: select the code to copy it";
    if (this.status) this.status.textContent = next === 'copied' ? 'Copied' : "Couldn't copy";
    this.timer = setTimeout(() => {
      delete this.dataset.state;
      if (this.title) this.button.title = this.title;
      else this.button.removeAttribute('title');
      if (this.status) this.status.textContent = '';
    }, 2000);
  }
}

if (!customElements.get('qd-copy-button')) {
  customElements.define('qd-copy-button', QdCopyButton);
}
