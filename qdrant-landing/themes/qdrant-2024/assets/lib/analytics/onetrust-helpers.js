const CONSENT_PARAM_KEY = 'qdrant_tech_ot_consent';

export function registerAndCall() {
  const consentPreferences = window.OnetrustActiveGroups ?? '';

  // Register OneTrust Integration plugin
  window.analytics
    .register({
      name: 'OneTrust Integration Cookie',
      version: '0.1.0',
      type: 'enrichment',
      isLoaded: () => true,
      load: () => Promise.resolve(),
      // context object and reference to the analytics.js instance
      page: (ctx) => {
        if (ctx.event.context) {
          ctx.updateEvent('context.consent', { onetrust: consentPreferences });
        }
        return ctx;
      },
      track: (ctx) => {
        if (ctx.event.context) {
          ctx.updateEvent('context.consent', { onetrust: consentPreferences });
        }
        return ctx;
      },
      identify: (ctx) => {
        if (ctx.event.context) {
          ctx.updateEvent('context.consent', { onetrust: consentPreferences });
        }
        return ctx;
      },
    })
    .catch(() => false);

    return true;
  } // registerAndCall

export function setOneTrustDataSubjectId() {
  const analytics = window.analytics;
  const activeGroups = window.OnetrustActiveGroups;
  if (!analytics || !activeGroups) return;

  const anonymousId = analytics.user?.()?.anonymousId?.(); 
  if (!anonymousId) return;

  window.OneTrust.setDataSubjectId(anonymousId, true, 'AnonymousID');
}

export function addOneTrustPreferencesToLinks() {
  const activeGroups = window.OnetrustActiveGroups;
  
  if (!activeGroups || typeof activeGroups !== 'string') return;
  
  const links = document.querySelectorAll('a[href*="cloud.qdrant.io"]');

  links.forEach(link => {
    let url = new URL(link.href);
    
    if (url.searchParams.has(CONSENT_PARAM_KEY)) {
      url.searchParams.delete(CONSENT_PARAM_KEY);
    }

    url.searchParams.set(CONSENT_PARAM_KEY, activeGroups);

    link.href = url.toString();
  });
}
// Short cookie banner labels below desktop width, to fit the compact one-row layout in
// onetrust-banner.scss. The full labels come from the OneTrust admin; they are
// kept in data-full-label and put back above the breakpoint. The banner is
// English-only, so the short labels are too. Keep in sync with the OneTrust
// admin: see "The cookie banner is configured in two places" in README.md.
const COMPACT_QUERY = '(max-width: 896px)'; // same breakpoint as onetrust-banner.scss
const SHORT_BANNER_LABELS = {
  'onetrust-pc-btn-handler': 'Settings',
  'onetrust-reject-all-handler': 'Reject',
  'onetrust-accept-btn-handler': 'Accept',
};
let watchingCompactQuery = false;

function applyBannerLabels(isCompact) {
  for (const [id, shortLabel] of Object.entries(SHORT_BANNER_LABELS)) {
    const button = document.getElementById(id);
    if (!button) continue;
    button.dataset.fullLabel ??= button.textContent;
    button.textContent = isCompact ? shortLabel : button.dataset.fullLabel;
  }
}

// Call when OneTrust has rendered the banner (the onetrust_loaded event, which
// fires in the same frame, before the banner is painted). Safe to call again.
export function shortenBannerLabelsBelowDesktop() {
  const compact = window.matchMedia(COMPACT_QUERY);
  applyBannerLabels(compact.matches);
  if (!watchingCompactQuery) {
    watchingCompactQuery = true;
    compact.addEventListener('change', (event) => applyBannerLabels(event.matches));
  }
}
