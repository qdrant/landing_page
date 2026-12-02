# Analytics and consent

Tracking and consent code for every page, shared by the marketing part, the
documentation part, and any future theme. It lives once here so a tracking fix
cannot land in one part and silently miss the other.

| File | What it does |
|---|---|
| `analytics.js` | Entry point. Persists UTM parameters, adds them to Cloud links, and wires OneTrust consent changes to Segment. |
| `google-setup.js` | Stores the GA measurement ID in a cookie. Built with the ID as a Hugo `@params` value. |
| `segment-helpers.js` | Segment page views, interaction events, click, scroll-depth, and section-view tracking. |
| `onetrust-helpers.js` | Reads OneTrust consent groups and carries them to Cloud links. Shortens the cookie banner button labels below desktop width. |
| `tracking-helpers.js` | Cookie, UTM, GA4, and cross-site anonymous ID helpers. |
| `onetrust-banner.scss` | Site-side style overrides for the OneTrust cookie banner (compact layout below desktop width). Loaded by `common/analytics/head.html`. See [The cookie banner](#the-cookie-banner-is-configured-in-two-places). |

The inline third-party snippets live in two partials:

- `layouts/partials/common/analytics/head.html`: the OneTrust banner stylesheet and the
  HubSpot forms embed.
- `layouts/partials/common/analytics/body.html`: HubSpot tracking, the OneTrust stub,
  the Segment snippet, `google-setup.js`, `analytics.js`, and the HubSpot form
  listener that fills the page and referrer fields.

## Rules

- **Every theme calls both partials.** `common/analytics/head.html` from its
  `js-head.html`, and `common/analytics/body.html` first in its `js.html`, before the
  theme's own scripts. Without them, pages ship without tracking or consent.
- **A part's own scripts may import from here** (for example
  `assets/marketing/js/cjp-tracking.js` imports `segment-helpers.js`). Nothing here imports
  from a part.
- **Only analytics and consent code goes here.** UI helpers such as
  `initGoToTopButton` stay in each part's `helpers.js`.

## The cookie banner is configured in two places

The OneTrust cookie banner is not an iframe. OneTrust renders
`#onetrust-banner-sdk` inside `#onetrust-consent-sdk` in our `<body>`, so our
CSS and JS reach it. Most of the banner is set in the OneTrust admin, and this
repository overrides part of it. When the banner looks wrong, or the OneTrust
settings change, check both.

**Set in the OneTrust admin, not in this repository:** the banner text, the
button labels, which buttons appear, colors, and the "Banner Custom CSS" field
(fonts, button styles, desktop and tablet layout). Each region rule set has its
own banner: Europe (GDPR), The USA, Global, Opt-in countries, and Opt-out
countries. The USA and Global banners have no Reject button.

**Overridden here, below desktop width only (`max-width: 896px`; OneTrust's
desktop layout starts at 897px). This replaces both OneTrust's phone layout (up to
425px) and its tablet layout (426px to 896px), which stack or wrap the buttons:**

| Override | Where | Depends on in OneTrust |
|---|---|---|
| Compact layout: one row of buttons, smaller title and text, tighter spacing | `onetrust-banner.scss` | The element ids `#onetrust-banner-sdk`, `#onetrust-policy`, `#onetrust-policy-title`, `#onetrust-policy-text`, `#onetrust-group-container`, `#onetrust-button-group-parent`, `#onetrust-button-group`, the three button ids, and the `.ot-sdk-container` grid class. Rules in Banner Custom CSS for these elements below 897px are outranked by ours. If OneTrust moves its desktop breakpoint, change ours with it |
| Button labels "Settings", "Reject", "Accept" | `SHORT_BANNER_LABELS` in `onetrust-helpers.js`, called on `onetrust_loaded` from `analytics.js` | The button ids. A label renamed in the admin still shows the short label below 897px. English only: the banner has no other language today |

Things that follow from this split:

- **Our stylesheet loads before OneTrust's.** OneTrust appends
  `<style id="onetrust-style">` (its template plus Banner Custom CSS) to `<head>`
  at runtime. Every selector in `onetrust-banner.scss` therefore starts with
  `#onetrust-consent-sdk #onetrust-banner-sdk`: three ids outrank the OneTrust
  rules, which use at most two. Keep that prefix, and avoid `!important` in
  Banner Custom CSS for these elements, or the admin silently wins.
- **The label swap is not visible to the eye.** `OptanonWrapper` in
  `layouts/partials/common/analytics/body.html` dispatches `onetrust_loaded` in
  the frame the banner is inserted, before it is painted. If OneTrust changes
  that timing, the long labels flash first.
- **Production and previews use different OneTrust scripts.**
  `HUGO_PARAMS_onetrustScriptId` in `netlify.toml` points production at
  `01960152-...` and deploy previews and branch builds at `0196246a-...`. A
  change published in the admin for one does not reach the other, so a preview
  can look right while production does not.
- **`hugo server` does not load OneTrust** (`not hugo.IsServer` in `body.html`).
  Check banner changes on a deploy preview.

To read what the admin currently publishes, without admin access:

```bash
ID=01960152-5e40-782d-af01-f7f5768a214e   # production; previews: 0196246a-3663-7350-9a45-b65f645d6314
# Region rule sets and their ids
curl -s https://cdn.cookielaw.org/consent/$ID/$ID.json | jq '.RuleSet[] | {Name, Id}'
# One region's labels and Banner Custom CSS
curl -s https://cdn.cookielaw.org/consent/$ID/<rule-set-id>/en.json \
  | jq '{settings: .DomainData.AlertMoreInfoText, reject: .DomainData.BannerRejectAllButtonText,
         accept: .DomainData.AlertAllowCookiesText, css: .CommonData.BannerCustomCSS}'
```
