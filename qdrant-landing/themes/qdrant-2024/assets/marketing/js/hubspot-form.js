/**
 * <qd-hubspot-form>: renders a HubSpot form into itself (partials/marketing/components/hubspot-form.html).
 *
 * HubSpot's forms script (window.hbspt) is loaded in <head> by common/analytics/head.html. The form gets
 * HubSpot's markup without HubSpot's stylesheet; css/components/hubspot-form.css styles it. The behavior
 * the site's forms already have is kept:
 *   - bot checks: a honeypot field (it disables the submit button when filled, and a filled one or a submit within
 *     two seconds of the form's render stops the submission);
 *   - the explicit consent text instead of the legitimate-interest one, for countries that require it, when
 *     the form has a country field and both disclaimers.
 * The submit becomes the design system's Button (css/components/button.css): large and primary in the site-form look
 * (data-look="site-form"), of data-submit-variant in the inline one. In the site-form look the fields named in
 * data-half share a row (data-half on the field, as the site form's), and a choice of one (radios) becomes the
 * website's tab pills (components/tabs.css), as the kit's site form draws it. HubSpot draws a field again when its
 * dependent fields change, so these marks are put back when it does. site-form.css styles the rest from HubSpot's
 * own classes.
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

// Bot checks, run on submit in the capture phase on the form's root, before HubSpot's own submit handler on the
// form: a filled honeypot, or a submit faster than a person can fill a form, stops the submission. The input
// listener alone missed bots that set the value in script or submit without clicking.
const MIN_FILL_MS = 2000;

function addHoneypot(form, root) {
  const readyAt = Date.now();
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
  root.addEventListener('submit', (event) => {
    if (!honeypot.value && Date.now() - readyAt >= MIN_FILL_MS) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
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

function asButton(form, variant, size) {
  const submit = form.querySelector('.hs-button[type="submit"]');
  if (!submit) return;
  submit.classList.add('button');
  submit.dataset.variant = variant;
  if (size) submit.dataset.size = size;
}

// The site form's layout and radio pills on HubSpot's markup (site-form.css).
function asSiteForm(form, half) {
  for (const name of half) {
    form.querySelector(`.hs-form-field.hs_${CSS.escape(name)}`)?.setAttribute('data-half', '');
  }
  for (const list of form.querySelectorAll('.hs-fieldtype-radio .inputs-list:not(.tab-list)')) {
    list.classList.add('tab-list', 'web-tray', 'site-form__pills');
    list.dataset.wrap = '';
    for (const label of list.querySelectorAll('.hs-form-radio-display')) label.classList.add('tab', 'site-form__pill');
    for (const input of list.querySelectorAll('input[type="radio"]')) input.classList.add('visually-hidden');
  }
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

// A form's own rich text title comes from HubSpot as an <h1>, a second one on the page (the page's title is the
// first, and the site form's look hides this one). It becomes an <h2>.
function demoteTitles(element) {
  element.querySelectorAll('.hs-richtext h1').forEach((h1) => {
    const h2 = document.createElement('h2');
    for (const { name, value } of h1.attributes) h2.setAttribute(name, value);
    h2.append(...h1.childNodes);
    h1.replaceWith(h2);
  });
}

class QdHubspotForm extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-rendered')) return;
    this.setAttribute('data-rendered', '');
    const { region, portalId, formId, pageUrl, submit, look, submitVariant } = this.dataset;
    const half = (this.dataset.half || '').split(' ').filter(Boolean);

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
        addHoneypot(element, this);
        syncConsent(element);
        demoteTitles(element);
        if (look === 'site-form') {
          asButton(element, 'primary', 'lg');
          asSiteForm(element, half);
          new MutationObserver(() => {
            demoteTitles(element);
            asSiteForm(element, half);
          }).observe(element, { childList: true, subtree: true });
        } else {
          asButton(element, submitVariant || 'secondary');
        }
      },
      onFormSubmitted: () => announceSubmitted(this),
    });
  }
}

if (!customElements.get('qd-hubspot-form')) {
  customElements.define('qd-hubspot-form', QdHubspotForm);
}
