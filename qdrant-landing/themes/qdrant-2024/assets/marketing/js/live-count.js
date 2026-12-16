/**
 * <qd-live-count kind="github-stars|downloads">: a hero proof point that shows a live number (the kit's GitHubStars and
 * DownloadsCounter in web/visuals/home-relaunch.tsx, ported by hand: keep the base and rate in step on a kit bump).
 * The server-rendered label shows until the number is known, and stays if the request fails.
 *
 * github-stars: the repository's stars from the GitHub API, as "35.8K+ GitHub Stars".
 * downloads: all-time downloads as a running counter, an estimate from the public registries' sum on Dec 4, 2026,
 * ticking at the combined recent rate (Docker Hub and pepy don't allow browser requests); still for reduced motion.
 */
const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3, roundingMode: 'floor' });
const DOWNLOADS_BASE = 439_475_797;
const DOWNLOADS_AT = Date.UTC(2026, 11, 4);
const DOWNLOADS_PER_SECOND = 9;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const downloads = () => DOWNLOADS_BASE + Math.max(0, Math.floor(((Date.now() - DOWNLOADS_AT) / 1000) * DOWNLOADS_PER_SECOND));

class QdLiveCount extends HTMLElement {
  connectedCallback() {
    const kind = this.getAttribute('kind');
    if (kind === 'github-stars') {
      fetch('https://api.github.com/repos/qdrant/qdrant')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.stargazers_count) this.textContent = `${short.format(d.stargazers_count)}+ GitHub Stars`;
        })
        .catch(() => {});
    } else if (kind === 'downloads') {
      const tick = () => { this.textContent = `${short.format(downloads())}+ Downloads`; };
      tick();
      if (!reduced.matches) this.timer = setInterval(tick, 1000);
    }
  }

  disconnectedCallback() {
    clearInterval(this.timer);
  }
}

if (!customElements.get('qd-live-count')) customElements.define('qd-live-count', QdLiveCount);
