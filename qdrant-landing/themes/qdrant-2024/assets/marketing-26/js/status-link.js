/**
 * <qd-status-link>: the footer's status link (partials/marketing-26/lib/status-link.html; the kit's StatusLink,
 * web/lib/status-link.tsx, ported by hand: keep it in step on a kit bump). Reads Qdrant's live status once from the
 * status page's public feed (status.qdrant.io is a Better Stack page; index.json's aggregate_state) and shows it: the
 * label, and the hexagon in the state's color. Until the feed answers, or if it can't be read, the normal state stays.
 */
const FEED = 'https://status.qdrant.io/index.json';

const STATES = {
  operational: { label: 'All systems normal', color: 'var(--web-tone-teal-fg)' },
  degraded: { label: 'Degraded', color: 'var(--web-tone-orange-fg)' },
  downtime: { label: 'Downtime', color: 'var(--web-tone-error-fg)' },
  maintenance: { label: 'Under maintenance', color: 'var(--web-tone-blue-fg)' },
};

class QdStatusLink extends HTMLElement {
  connectedCallback() {
    const link = this.querySelector('a');
    const label = this.querySelector('.status-link__label');
    if (!link || !label) return;
    this.abort = new AbortController();
    fetch(FEED, { signal: this.abort.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const state = STATES[d?.data?.attributes?.aggregate_state];
        if (!state) return;
        link.style.setProperty('--web-status', state.color);
        label.textContent = state.label;
      })
      .catch(() => {});
  }

  disconnectedCallback() {
    this.abort?.abort();
  }
}

if (!customElements.get('qd-status-link')) customElements.define('qd-status-link', QdStatusLink);
