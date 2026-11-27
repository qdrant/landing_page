/**
 * <qd-hubspot-form>: renders a HubSpot form into itself (partials/marketing-26/components/hubspot-form.html).
 *
 * HubSpot's forms script (window.hbspt) is loaded in <head> by common/analytics/head.html. The form gets
 * HubSpot's markup without HubSpot's stylesheet; css/components/hubspot-form.css styles it. The behavior
 * the site's forms already have is kept:
 *   - a honeypot field that disables the submit button when a bot fills it;
 *   - the explicit consent text instead of the legitimate-interest one, for countries that require it, when
 *     the form has a country field and both disclaimers.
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

class QdHubspotForm extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-rendered')) return;
    this.setAttribute('data-rendered', '');
    const { region, portalId, formId, pageUrl, submit } = this.dataset;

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
        if (!element) return;
        addHoneypot(element);
        syncConsent(element);
      },
    });
  }
}

if (!customElements.get('qd-hubspot-form')) {
  customElements.define('qd-hubspot-form', QdHubspotForm);
}
