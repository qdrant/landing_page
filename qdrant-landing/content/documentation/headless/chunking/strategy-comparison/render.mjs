// Run from any directory: node <path>/strategy-comparison/render.mjs
// Static, editable SVGs. The host owns the background; image color-scheme
// selects the shared light/dark foreground roles, including with no JavaScript.
// Colors are Qdrant palette tokens: neutral N30/N40/N80/N94 and primary P50.
// No font is embedded: an SVG used as an image cannot load the page's fonts, so
// the text falls back through the font stacks below.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { WORDS, STRATEGIES, repeatedPositions } from './model.mjs';

const destination = new URL('../../../../../static/guides_data/chunking/', import.meta.url);
assert.equal(WORDS.length, 41, 'Keep the illustrated word positions synchronized with the prose.');

const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[character]);
const n = value => Number(value.toFixed(2));

// Desktop panels use the full article column, so labels have room and the three
// panels share one scale. The viewBox is wider than the column, never narrower.
const WIDTH = 880;

const panels = [
  { id: 'windows', title: 'Length and overlap', strategies: ['fixed', 'sliding-window'] },
  { id: 'structure', title: 'Document structure', strategies: ['sentence', 'paragraph', 'recursive'] },
  { id: 'models', title: 'Model-selected boundaries', strategies: ['semantic', 'agentic'] },
];

function render(mobile, panel) {
  const strategies = panel ? panel.strategies.map(id => STRATEGIES.find(strategy => strategy.id === id)) : STRATEGIES;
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

  text(inset, 26, panel?.title ?? 'Same passage, different boundaries', { weight: 600, heading: true });
  text(inset, 54, panel ? 'Source word position (1–41)' : '41 source words, not model tokens', { size: labelSize });
  if (!panel) {
    text(inset, 82, 'Export 1–35 | Billing 36–41', { size: labelSize });
    text(inset, 110, 'Each bar is one chunk.', { size: labelSize });
  }

  const axisTop = panel ? 87 : 143;
  [1, 10, 20, 30, 41].forEach(word => {
    const left = x(word - 0.5);
    text(left, axisTop, word, { size: labelSize, anchor: word === 1 ? 'start' : word === 41 ? 'end' : 'middle' });
    drawing.push(`<path d="M${n(left)} ${axisTop + 6}v8" stroke="var(--muted)" stroke-width="1.5"/>`);
  });
  drawing.push(`<path d="M${inset} ${axisTop + 14}H${width - inset}" stroke="var(--muted)" stroke-width="1.5"/>`);

  let top = axisTop + 42;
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
      drawing.push(`<rect class="chunk-${index % 2}" x="${n(left)}" y="${y}" width="${n(right - left)}" height="${barHeight}" rx="2"/>`);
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
  if (!panel) {
    text(inset, top - 3, 'Semantic / agentic: illustrative.', { size: labelSize });
    text(inset, top + 23, 'Equal spans can use different rules.', { size: labelSize });
  }
  const height = top + (panel ? 15 : 39);
  const rangesDescription = strategies.map(strategy => `${strategy.name} (${strategy.setting}): ${strategy.ranges.map(([start, end]) => `${start + 1}–${end}`).join(', ')}.`).join(' ');
  const description = rangesDescription + (panel
    ? ' All rows use the same 41 source words, excluding headings, on the same word-position scale. Export occupies words 1–35; Billing occupies words 36–41. Each bar is one chunk.'
      + (strategies.some(strategy => strategy.id === 'sliding-window') ? ' Red spans mark the four words that neighboring sliding windows share, for 16 repeated word appearances.' : '')
      + (strategies.some(strategy => strategy.id === 'semantic' || strategy.id === 'agentic') ? ' Semantic and agentic outputs are illustrative, not model measurements.' : '')
      + ' These configurations explain boundaries, not comparative retrieval performance.'
    : ' All rows use the same source-word position scale. Red spans mark the four words that neighboring sliding windows share, for 16 repeated word appearances. Semantic and agentic outputs are illustrative, not model measurements. These configurations explain boundaries, not comparative retrieval performance.');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">${escape(panel ? `${panel.title} on the same export passage` : 'Seven chunking strategies on the same export passage')}</title>
<desc id="desc">${escape(description)}</desc>
<!-- Generated by content/documentation/headless/chunking/strategy-comparison/render.mjs.
     Transparent background, editable text and shapes, no embedded fonts.
     Colors follow the Qdrant palette (N30, N40, N80, N94, P50). -->
<style>
:root{--ink:#28324D;--muted:#576280;--chunk-a:#E1E5F0;--chunk-b:#B4BACC;--accent:#DC244C}
@media(prefers-color-scheme:dark){:root{--ink:#E1E5F0;--muted:#8F98B2;--chunk-a:#28324D;--chunk-b:#3D4866}}
.chunk-0,.chunk-1{stroke:var(--ink);stroke-width:2}
.chunk-0{fill:var(--chunk-a)}
.chunk-1{fill:var(--chunk-b)}
.overlap{fill:var(--accent);fill-opacity:.85;stroke:var(--accent);stroke-width:2}
text{font-family:'Geist Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.heading{font-family:'Mona Sans',system-ui,-apple-system,'Segoe UI',sans-serif}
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
