/**
 * <qd-hubspot-form>: renders a HubSpot form into itself (partials/marketing-26/components/hubspot-form.html).
 *
 * HubSpot's forms script (window.hbspt) is loaded in <head> by common/analytics/head.html. The form gets
 * HubSpot's markup without HubSpot's stylesheet; css/components/hubspot-form.css styles it. The behavior
 * the site's forms already have is kept:
 *   - a honeypot field that disables the submit button when a bot fills it;
 *   - the explicit consent text instead of the legitimate-interest one, for countries that require it, when
 *     the form has a country field and both disclaimers.
 * In the site-form look (data-look="site-form"), the submit becomes the design system's large primary Button
 * (css/components/button.css); site-form.css styles the rest from HubSpot's own classes.
 * HubSpot injects a base stylesheet with each form, outside any cascade layer, so it would beat every rule of
 * the site's. It is moved into the "hubspot" layer, the first (css/main.css), where it only fills in.
 * Once the form is sent, HubSpot replaces it with its thank-you message: it becomes a status message and takes the
 * focus, since the field the visitor was in is gone.
 * If the script was blocked, a short message replaces the form.
 */
const HONEYPOT_NAME = 'my-work-email';

// Countries that require explicit consent for data processing.
const EXPLICIT_CONSENT_COUNTRIES = new Set([
  'Argentina', 'Austria', 'Belarus', 'Belgium', 'Bosnia and Herzegovina', 'Bulgaria', 'Canada', 'Croatia',
  'Cyprus', 'Czech Republic', 'Denmark', 'Estonia', 'Finland', 'France', 'Georgia', 'Germany', 'Greenland',
  'Hong Kong', 'Hungary', 'Israel', 'Italy', 'Latvia', 'Liechtenstein', 'Luxembourg', 'Macedonia (FYROM)',
  'Maldives', 'Moldova', 'Monaco', 'Netherlands', 'Norway', 'Portugal', 'Russia', 'Serbia', 'Slovakia',
  'Slovenia', 'Sweden', 'Switzerland', 'Türkiye', 'Ukraine', 'United Kingdom',
]);

function addHoneypot(form) {
  const honeypot = document.createElement('input');
  honeypot.type = 'text';
  honeypot.name = HONEYPOT_NAME;
  honeypot.tabIndex = -1;
  honeypot.autocomplete = 'off';
  honeypot.hidden = true;
  honeypot.setAttribute('aria-hidden', 'true');
  form.append(honeypot);
  const submit = form.querySelector('[type="submit"]');
  honeypot.addEventListener('input', () => {
    if (honeypot.value && submit) submit.disabled = true;
  });
}

function syncConsent(form) {
  const country = form.querySelector('select[name="country"]');
  const legit = form.querySelector('#Legit-interest-text-legal-disclaimer');
  const explicit = form.querySelector('#explicit-text-legal-disclaimer');
  if (!country || !legit || !explicit) return;
  const update = () => {
    const needsExplicit = EXPLICIT_CONSENT_COUNTRIES.has(country.value);
    legit.hidden = needsExplicit;
    explicit.hidden = !needsExplicit;
  };
  update();
  country.addEventListener('change', update);
}

function layerHubspotStyles() {
  for (const style of document.querySelectorAll('style[id^="hs-form-style"]:not([data-layered])')) {
    style.textContent = `@layer hubspot {${style.textContent}}`;
    style.dataset.layered = '';
  }
}

function asButton(form) {
  const submit = form.querySelector('.hs-button[type="submit"]');
  if (!submit) return;
  submit.classList.add('button');
  submit.dataset.variant = 'primary';
  submit.dataset.size = 'lg';
}

// HubSpot adds the message after its onFormSubmitted callback, so wait for it to appear.
function announceSubmitted(root) {
  const show = (message) => {
    message.setAttribute('role', 'status');
    message.tabIndex = -1;
    message.focus({ preventScroll: true });
    message.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const found = root.querySelector('.submitted-message');
  if (found) return show(found);
  const observer = new MutationObserver(() => {
    const message = root.querySelector('.submitted-message');
    if (!message) return;
    observer.disconnect();
    show(message);
  });
  observer.observe(root, { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 10000);
}

class QdHubspotForm extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-rendered')) return;
    this.setAttribute('data-rendered', '');
    const { region, portalId, formId, pageUrl, submit, look } = this.dataset;

    if (!window.hbspt?.forms) {
      const message = document.createElement('p');
      message.className = 'hubspot-form__fallback';
      message.textContent = 'This form did not load. It may be blocked by a tracker or content blocker.';
      this.replaceChildren(message);
      return;
    }

    window.hbspt.forms.create({
      region,
      portalId,
      formId,
      target: `#${CSS.escape(this.id)}`,
      css: '',
      cssClass: 'hubspot-form__form',
      ...(submit ? { submitText: submit } : {}),
      formInstanceId: `${pageUrl}#${this.id}`,
      pageId: pageUrl,
      onFormReady: (form) => {
        const element = form instanceof HTMLElement ? form : form?.[0];
        layerHubspotStyles();
        if (!element) return;
        addHoneypot(element);
        syncConsent(element);
        if (look === 'site-form') asButton(element);
      },
      onFormSubmitted: () => announceSubmitted(this),
    });
  }
}

if (!customElements.get('qd-hubspot-form')) {
  customElements.define('qd-hubspot-form', QdHubspotForm);
}
