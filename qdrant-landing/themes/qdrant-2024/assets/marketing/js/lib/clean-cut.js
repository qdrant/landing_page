/**
 * Clean cuts for a product screen cut by its frame, ported from the brand kit's web/visuals/clean-cut.ts (useCleanCut,
 * design lead, 2026-12-01; web/guidelines.ts, "An inset cuts cleanly"): the frame's right and bottom edges don't slice
 * through a control. A control the edge would cut (a button, a tab, a select, a badge) moves the cut to just before it,
 * so it's left out whole, and the cut edge fades into the frame's surface over its last 56px, as Linear's site does,
 * instead of ending in a hard line. Cards, text and tables may run under the fade, and so may a whole control that ends
 * before the cut. Where the view is too narrow to leave every control out whole (a phone), the cut goes where it slices
 * the fewest, and the fade covers it.
 *
 * `box` is the element that shows the app (clipped); `frame` the one that cuts it. The cut follows the screen: it's
 * measured again when the app's content changes or the frame resizes. Only what shows changes, never the frame's size
 * (web/guidelines.ts, "A product screen keeps its size"). The kit's hook returns the style for React to set; here it's
 * set on `box` directly. Returns the cleanup.
 */

// The kit's CONTROLS, and the classes our static console screens draw their controls with (css/visuals/console.css),
// since those are spans in an inert picture rather than the design system's real buttons and tabs.
const CONTROLS = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  '[role=button]',
  '[role=tab]',
  '[role=combobox]',
  '[role=switch]',
  '[role=checkbox]',
  '[role=radio]',
  '[data-slot=badge]',
  '.button',
  '.badge',
  '.console-tab',
  '.console-select',
  '.console-toggle',
  '.console-switch',
  '.console-input',
].join(',');

const FADE = 56; // the fade's width at a cut, CSS px on the page
const GAP = 8; // room left between the cut and the control left out
const MOST = 0.4; // the most of the view a cut may move in to leave a control out

export function cleanCut(box, frame) {
  let raf = 0;

  const apply = (cut) => {
    const s = box.style;
    if (!cut || (cut.right === undefined && cut.bottom === undefined)) {
      for (const p of ['-webkit-mask-image', '-webkit-mask-composite', 'mask-image', 'mask-composite', 'clip-path'])
        s.removeProperty(p);
      return;
    }
    const masks = [];
    if (cut.right !== undefined)
      masks.push(`linear-gradient(to right, #000 ${Math.max(0, cut.right - FADE)}px, transparent ${cut.right}px)`);
    if (cut.bottom !== undefined)
      masks.push(`linear-gradient(to bottom, #000 ${Math.max(0, cut.bottom - FADE)}px, transparent ${cut.bottom}px)`);
    const mask = masks.join(', ');
    const hideRight = cut.right === undefined ? 0 : cut.width - cut.right;
    const hideBottom = cut.bottom === undefined ? 0 : cut.height - cut.bottom;
    s.setProperty('-webkit-mask-image', mask);
    s.setProperty('-webkit-mask-composite', 'source-in');
    // The standard properties last, so they win where both are supported.
    s.setProperty('mask-image', mask);
    s.setProperty('mask-composite', 'intersect');
    // What's past the cut takes no clicks either.
    s.setProperty('clip-path', `inset(0 ${hideRight}px ${hideBottom}px 0)`);
  };

  const measure = () => {
    raf = 0;
    const view = box.getBoundingClientRect();
    const clip = frame.getBoundingClientRect();
    if (!box.offsetWidth) return;
    const scale = view.width / box.offsetWidth || 1;
    const app = (box.firstElementChild ?? box).getBoundingClientRect();
    let right = Math.min(view.right, clip.right);
    let bottom = Math.min(view.bottom, clip.bottom);
    const cutsRight = app.right > right + 1;
    const cutsBottom = app.bottom > bottom + 1;
    const controls = Array.from(box.querySelectorAll(CONTROLS))
      .map((c) => c.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0 && r.right > view.left && r.bottom > view.top);
    // A cut's place: of the edge itself and the places just before each control near it (no further in than a share
    // of the view), the one that slices the fewest controls, the furthest out on a tie.
    const best = (edge, start, across, along) => {
      const floor = start + (edge - start) * (1 - MOST);
      const shown = controls.filter(along);
      const sliced = (at) =>
        shown.filter((r) => {
          const [a, b] = across(r);
          return a < at - 0.5 && b > at + 0.5;
        }).length;
      const places = [edge];
      for (const r of shown) {
        const at = across(r)[0] - GAP * scale;
        if (at >= floor && at < edge) places.push(at);
      }
      let pick = edge;
      let fewest = sliced(edge);
      for (const at of places) {
        const n = sliced(at);
        if (n < fewest || (n === fewest && at > pick)) {
          pick = at;
          fewest = n;
        }
      }
      return pick;
    };
    if (cutsRight)
      right = best(
        right,
        view.left,
        (r) => [r.left, r.right],
        (r) => r.left < right && r.top < bottom,
      );
    if (cutsBottom)
      bottom = best(
        bottom,
        view.top,
        (r) => [r.top, r.bottom],
        (r) => r.top < bottom && r.left < right,
      );
    apply({
      right: cutsRight ? (right - view.left) / scale : undefined,
      bottom: cutsBottom ? (bottom - view.top) / scale : undefined,
      width: box.offsetWidth,
      height: box.offsetHeight,
    });
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(measure);
  };
  measure();
  const resize = new ResizeObserver(schedule);
  resize.observe(box);
  resize.observe(frame);
  const mutations = new MutationObserver(schedule);
  mutations.observe(box, { childList: true, subtree: true });
  document.fonts?.ready.then(schedule);
  return () => {
    resize.disconnect();
    mutations.disconnect();
    if (raf) cancelAnimationFrame(raf);
  };
}
