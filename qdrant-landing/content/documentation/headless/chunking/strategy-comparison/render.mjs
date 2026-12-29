// Run from any directory: node <path>/strategy-comparison/render.mjs
// Static, editable SVGs. Each figure owns its surface and follows the host
// color-scheme. Colors mirror the shared light and dark graphic tokens.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { WORDS, PARAGRAPH_RANGES, STRATEGIES, repeatedPositions } from './model.mjs';

const destination = new URL('../../../../../static/guides_data/chunking/', import.meta.url);
// Subset of the site's Geist Mono variable font (U+0020–007E and U+2013).
const font = await readFile(new URL('geist-mono-ascii.woff2', import.meta.url), 'base64');
assert.equal(WORDS.length, 41, 'Keep the illustrated word positions synchronized with the prose.');

const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[character]);
const n = value => Number(value.toFixed(2));

// Desktop panels use the full article column, so labels have room and both
// panels share one scale. The viewBox is wider than the column, never narrower.
const WIDTH = 880;

const panels = [
  { id: 'windows', title: 'Length and overlap', strategies: ['fixed', 'sliding-window'] },
  { id: 'structure', title: 'Document structure', strategies: ['sentence', 'paragraph', 'recursive'] },
];

function render(mobile, panel) {
  const strategies = panel.strategies.map(id => STRATEGIES.find(strategy => strategy.id === id));
  const width = mobile ? 360 : WIDTH;
  const inset = mobile ? 12 : 20;
  const plotWidth = width - inset * 2;
  const fontSize = mobile ? 16 : 20;
  const labelSize = mobile ? 16 : 18;
  const barHeight = mobile ? 22 : 24;
  const rowGap = mobile ? 108 : 112;
  const trackGap = mobile ? 47 : 50;
  const x = offset => inset + offset * plotWidth / WORDS.length;
  const drawing = [];
  const text = (left, top, value, { size = fontSize, weight = 400, fill = 'var(--ink)', anchor = 'start', heading = false } = {}) =>
    drawing.push(`<text${heading ? ' class="heading"' : ''} x="${n(left)}" y="${n(top)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${escape(value)}</text>`);

  text(inset, 26, panel.title, { weight: 600, heading: true });
  text(inset, 54, 'Handbook passage (41 words)', { size: labelSize, fill: 'var(--muted)' });
  const sourceLabels = ['Borrowing', 'Transport', 'Remote'];
  PARAGRAPH_RANGES.forEach(([start, end], index) => {
    const left = x(start) + 2;
    const right = x(end) - 2;
    text((left + right) / 2, 87, sourceLabels[index], { size: mobile ? 13 : 16, anchor: 'middle' });
    drawing.push(`<path class="source-range" d="M${n(left)} 95v6H${n(right)}v-6"/>`);
  });

  let top = 129;
  for (const strategy of strategies) {
    const sliding = strategy.id === 'sliding-window';
    drawing.push(`<g id="${strategy.id}" aria-label="${escape(strategy.name)}">`);
    text(inset, top, strategy.name, { weight: 600, heading: true });
    text(inset, top + 24, strategy.setting, { size: labelSize });
    const barTop = top + 60;
    strategy.ranges.forEach(([start, end], index) => {
      const track = sliding ? index % 2 : 0;
      const y = barTop + track * trackGap;
      const left = x(start) + 2;
      const right = x(end) - 2;
      const range = `${start + 1}–${end}`;
      const shortLast = end === WORDS.length && (end - start) < 7;
      text(shortLast ? right : (left + right) / 2, y - 7, range, {
        size: labelSize, anchor: shortLast ? 'end' : 'middle',
      });
      drawing.push(`<rect class="chunk" x="${n(left)}" y="${y}" width="${n(right - left)}" height="${barHeight}" rx="2"/>`);
      // Overlap is the only strong color: the words this chunk shares with its neighbors.
      const next = strategy.ranges[index + 1];
      const shared = [...repeatedPositions(strategy.ranges, index),
        ...(next ? Array.from({ length: Math.max(0, end - Math.max(next[0], start)) }, (_, offset) => Math.max(next[0], start) + offset) : [])];
      const spans = shared.filter((word, at) => at === 0 || word !== shared[at - 1] + 1).map(first => {
        let last = first;
        while (shared.includes(last + 1)) last += 1;
        return [first, last];
      });
      for (const [first, last] of spans) {
        // Every sliding-window overlap here is one contiguous run of four words.
        assert.equal(last - first + 1, 4);
        drawing.push(`<rect class="overlap" x="${n(x(first) + 2)}" y="${y}" width="${n(x(last + 1) - x(first) - 4)}" height="${barHeight}" rx="2"/>`);
      }
    });
    if (sliding) {
      const legendTop = barTop + trackGap + barHeight + 24;
      drawing.push(`<rect class="overlap" x="${inset}" y="${legendTop - 14}" width="22" height="14" rx="2"/>`);
      text(inset + 32, legendTop, 'Overlap: 4 repeated words', { size: labelSize });
    }
    drawing.push('</g>');
    top += rowGap + (sliding ? trackGap + 28 : 0);
  }
  const height = top + 15;
  drawing.unshift(`<rect class="frame" x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="6"/>`);
  const rangesDescription = strategies.map(strategy => `${strategy.name} (${strategy.setting}): ${strategy.ranges.map(([start, end]) => `${start + 1}–${end}`).join(', ')}.`).join(' ');
  const description = 'The source row labels the borrowing instructions (words 1–18), transport instructions (19–35), and remote reminder (36–41). Each bar marks the words included in one chunk. '
    + rangesDescription
    + (panel.id === 'windows' ? ' Stripes mark the four words shared by neighboring sliding windows.' : '');


  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">${escape(`${panel.title} on the disco ball handbook passage`)}</title>
<desc id="desc">${escape(description)}</desc>
<!-- Generated by content/documentation/headless/chunking/strategy-comparison/render.mjs.
     Self-contained theme-aware surface with editable text and shapes. -->
<defs>
  <pattern id="overlap-stripes" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0 0V6" stroke="var(--accent)" stroke-width="3"/>
  </pattern>
</defs>
<style>
@font-face{font-family:'Geist Mono';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
:root{--ink:#303547;--muted:#656b7f;--surface:#f0f3fa;--border:#d3d9eb;--chunk:#d3d9eb;--accent:#dc244c}
@media(prefers-color-scheme:dark){:root{--ink:#e2e7f5;--muted:#898ea3;--surface:#111824;--border:#303547;--chunk:#303547}}
.frame{fill:var(--surface);stroke:var(--border)}
.source-range{fill:none;stroke:var(--muted);stroke-width:1.5;vector-effect:non-scaling-stroke}
.chunk{fill:var(--chunk);stroke:var(--ink);stroke-width:1.5;vector-effect:non-scaling-stroke}
.overlap{fill:url(#overlap-stripes);stroke:var(--accent);stroke-width:1.5;vector-effect:non-scaling-stroke}
text{font-family:'Geist Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
</style>
${drawing.join('\n')}
</svg>
`;
}

for (const mobile of [false, true]) {
  for (const panel of panels) {
    const panelFilename = `strategy-comparison-${panel.id}${mobile ? '.mobile' : ''}.svg`;
    await writeFile(new URL(panelFilename, destination), render(mobile, panel));
    console.log(`Generated ${panelFilename}`);
  }
}
