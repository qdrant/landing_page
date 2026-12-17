/**
 * The page's endless CSS animations, paused while they're off screen (the kit's PauseOffscreen,
 * web/lib/pause-offscreen.tsx, which its Page mounts on every page; ported by hand: keep it in step on a kit bump).
 * The logo and photo marquees, the hero's and the closing call to action's beam, the compliance tile's pulse and the
 * footer's status pulse would otherwise run for the whole visit wherever the page was. Each one is marked
 * data-web-offscreen while it's out of view, and the kit's web.css pauses it there (and its ::before and ::after).
 */
const ENDLESS = '.web-marquee-track, .web-beam, .web-seal-pulse, .web-status-pulse';

const root = document.querySelector('[data-web-page]');
if (root) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.toggleAttribute('data-web-offscreen', !e.isIntersecting);
  });
  const watch = (el) => {
    if (el.matches(ENDLESS)) seen.observe(el);
    el.querySelectorAll(ENDLESS).forEach((child) => seen.observe(child));
  };
  watch(root);
  // Elements added later (a lazy visual, a tab's panel) are watched as they come in.
  new MutationObserver((records) => {
    for (const r of records) r.addedNodes.forEach((n) => n instanceof Element && watch(n));
  }).observe(root, { childList: true, subtree: true });
}
