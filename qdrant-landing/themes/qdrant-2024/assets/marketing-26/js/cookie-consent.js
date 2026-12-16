/**
 * The cookie consent banner and preference center (OneTrust, loaded by common/analytics/body.html in production
 * only), in the design system's look, and the footer's "Cookie Consent" button that opens them. Loaded on every
 * marketing-26 page (shell-start.html).
 *
 * OneTrust injects its stylesheet (<style id="onetrust-style">: its base CSS and the custom CSS and colors set in
 * its admin) outside any cascade layer, so it would beat every rule of the site's. It is moved into the "onetrust"
 * layer (css/main.css), where css/components/cookie-consent.css restyles it. OneTrust's buttons get the Button
 * component's class and variant (css/components/button.css).
 */

const LAYER = 'onetrust';

/* What each OneTrust button is: the banner's, then the preference center's. */
const BUTTONS = [
  ['#onetrust-accept-btn-handler', 'primary'],
  ['#onetrust-reject-all-handler', 'secondary'],
  ['#onetrust-pc-btn-handler', 'outline'],
  ['#accept-recommended-btn-handler', 'primary'],
  ['#onetrust-pc-sdk .ot-pc-refuse-all-handler', 'secondary'],
  ['#onetrust-pc-sdk .save-preference-btn-handler', 'secondary'],
];

/* The text each style element was last given here, so that CSS OneTrust appends later is layered too. */
const written = new WeakMap();

function layerStyles() {
  for (const style of document.querySelectorAll('style#onetrust-style, #onetrust-consent-sdk style')) {
    const text = style.textContent;
    const done = written.get(style);
    if (text === done) continue;
    const rest = done && text.startsWith(done) ? text.slice(done.length) : text;
    const next = `${done && text.startsWith(done) ? done : ''}@layer ${LAYER} {${rest}}`;
    written.set(style, next);
    style.textContent = next;
  }
}

function markButtons(root) {
  for (const [selector, variant] of BUTTONS) {
    for (const button of root.querySelectorAll(`${selector}:not(.button)`)) {
      button.classList.add('button');
      button.dataset.variant = variant;
    }
  }
}

function watchConsent(sdk) {
  layerStyles();
  markButtons(document);
  new MutationObserver(() => {
    layerStyles();
    markButtons(document);
  }).observe(sdk, { childList: true, subtree: true });
}

layerStyles();
new MutationObserver(layerStyles).observe(document.head, { childList: true, subtree: true, characterData: true });

const sdk = document.getElementById('onetrust-consent-sdk');
if (sdk) {
  watchConsent(sdk);
} else {
  const waiting = new MutationObserver(() => {
    const found = document.getElementById('onetrust-consent-sdk');
    if (!found) return;
    waiting.disconnect();
    watchConsent(found);
  });
  waiting.observe(document.body, { childList: true });
}

document.addEventListener('click', (event) => {
  const button = event.target instanceof Element && event.target.closest('[data-cookie-consent]');
  if (!button) return;
  window.OneTrust?.ToggleInfoDisplay?.();
});
