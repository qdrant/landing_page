#!/usr/bin/env node
// Generate chart SVGs from assets/viz/<id>.json + <id>.csv. Output is committed.
// Emits INNER svg markup only; layouts/partials/viz-figure.html supplies the outer <svg>.
//
// Design language borrowed from ~/projects/blog components/BarChart.jsx:
//   - no frame around the plot; faint hairline gridlines carry the structure
//   - the page's own font, so chart text reads like the prose around it
//   - value labels sit INSIDE the top of each bar, not floating above it
//   - title + muted subtitle, centred
//   - plain rotated y-axis label, no arrow
// Colours stay Qdrant's (data/viz.json), not that blog's terminal-green.
import { chartLayout } from './chart-layout.mjs';
import * as Plot from '@observablehq/plot';
import { JSDOM } from 'jsdom';
import { csvParse } from 'd3-dsv';
import { readFileSync, writeFileSync, mkdirSync, globSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';

const viz = JSON.parse(readFileSync('data/viz.json', 'utf8'));
const baseType = { ...viz.type };
let readableType = false;
let flexibleLayout = null;
let viewIndex = 0;

// With no arguments, regenerate every chart. Positional chart IDs let an
// author update one post without rewriting unrelated committed SVGs:
//   npm run viz:charts -- pipnn/build-time pipnn/query-latency
const requestedIds = new Set(process.argv.slice(2));

// One spec per chart, beside its data. The id is the path.
const allCharts = globSync('assets/viz/**/*.json').sort().map((p) => {
  const id = p.replace(/^assets\/viz\//, '').replace(/\.json$/, '');
  const spec = JSON.parse(readFileSync(p, 'utf8'));
  // Opt-in sizes must also be used by the Hugo wrapper's viewBox.
  if ('width' in spec && (!Number.isInteger(spec.width) || spec.width < 320)) {
    throw new Error(`${p}: width must be an integer of at least 320`);
  }
  if ('legendRoom' in spec && (!Number.isInteger(spec.legendRoom) || spec.legendRoom <= 0)) {
    throw new Error(`${p}: legendRoom must be a positive integer`);
  }
  if (spec.readableType && spec.kind !== 'grouped-columns') {
    throw new Error(`${p}: readableType is supported only for grouped-columns`);
  }
  if (spec.sharedAxes) {
    if (spec.kind !== 'lines-facet') throw new Error(`${p}: sharedAxes is supported only for lines-facet`);
    if (spec.yDomains || spec.yLabels) throw new Error(`${p}: sharedAxes needs one y domain and label; per-facet yDomains/yLabels contradict it`);
  }
  if ('horizontal' in spec && (spec.horizontal !== true || spec.kind !== 'columns-2panel')) {
    throw new Error(`${p}: horizontal must be true and is supported only for columns-2panel`);
  }
  if ('stacked' in spec && (spec.stacked !== true || spec.kind !== 'grouped-columns')) {
    throw new Error(`${p}: stacked must be true and is supported only for grouped-columns`);
  }
  for (const key of ['stackTotals']) {
    if (key in spec && (spec[key] !== true || spec.stacked !== true)) throw new Error(`${p}: ${key} must be true and requires stacked`);
  }
  if ('valueLabels' in spec && (spec.valueLabels !== true || spec.kind !== 'grouped-columns' || spec.stacked === true)) {
    throw new Error(`${p}: valueLabels must be true and is supported only for unstacked grouped-columns`);
  }
  if ('mobileFit' in spec && spec.mobileFit !== true) {
    throw new Error(`${p}: mobileFit must be true when present`);
  }
  if ('groupLabels' in spec && (spec.kind !== 'grouped-columns' || !spec.groupLabels || Array.isArray(spec.groupLabels)
      || typeof spec.groupLabels !== 'object' || Object.values(spec.groupLabels).some(label => typeof label !== 'string' || !label))) {
    throw new Error(`${p}: groupLabels must map source labels to non-empty strings and is supported only for grouped-columns`);
  }
  const width = spec.width ?? viz.chart.width;
  if (width > 720 && !('mobile' in spec)) {
    throw new Error(`${p}: charts wider than 720 must set mobile to "scroll" or provide mobile layout overrides`);
  }
  if ('mobile' in spec && spec.mobile !== 'scroll') {
    if (!spec.mobile || Array.isArray(spec.mobile) || typeof spec.mobile !== 'object') {
      throw new Error(`${p}: mobile must be "scroll" or an object of layout overrides`);
    }
    if (!Number.isInteger(spec.mobile.width) || spec.mobile.width < 320 || spec.mobile.width > 720) {
      throw new Error(`${p}: mobile.width must be an integer from 320 to 720`);
    }
    if ('height' in spec.mobile && (!Number.isInteger(spec.mobile.height) || spec.mobile.height <= 0)) {
      throw new Error(`${p}: mobile.height must be a positive integer`);
    }
    if ('legendRoom' in spec.mobile && (!Number.isInteger(spec.mobile.legendRoom) || spec.mobile.legendRoom <= 0)) {
      throw new Error(`${p}: mobile.legendRoom must be a positive integer`);
    }
    if ('groupLabels' in spec.mobile && (spec.kind !== 'grouped-columns' || !spec.mobile.groupLabels
        || Array.isArray(spec.mobile.groupLabels) || typeof spec.mobile.groupLabels !== 'object'
        || Object.values(spec.mobile.groupLabels).some(label => typeof label !== 'string' || !label))) {
      throw new Error(`${p}: mobile.groupLabels must map source labels to non-empty strings and is supported only for grouped-columns`);
    }
    if ('seriesLabels' in spec.mobile && (!Array.isArray(spec.mobile.seriesLabels)
        || spec.mobile.seriesLabels.some(label => typeof label !== 'string' || !label)
        || (spec.kind === 'lines-facet' && spec.mobile.seriesLabels.length !== spec.series.length))) {
      throw new Error(`${p}: mobile.seriesLabels must contain one non-empty label per line series`);
    }
    if (['kind', 'data', 'views', 'series', 'group', 'facet'].some(key => key in spec.mobile)) {
      throw new Error(`${p}: mobile may change presentation, not the chart kind, data, views, or fields`);
    }
  }
  const mobileOptions = typeof spec.mobile === 'object' ? spec.mobile : {};
  const flexible = 'textScale' in spec || 'legendLayout' in spec
    || 'textScale' in mobileOptions || 'legendLayout' in mobileOptions;
  if (flexible && !['grouped-columns', 'lines-facet'].includes(spec.kind)) {
    throw new Error(`${p}: textScale and legendLayout are supported only for grouped-columns and lines-facet`);
  }
  for (const [label, options] of [['desktop', spec], ['mobile', mobileOptions]]) {
    if ('textScale' in options && (!Number.isFinite(options.textScale) || options.textScale < 0.75 || options.textScale > 2.5)) {
      throw new Error(`${p}: ${label} textScale must be a number from 0.75 to 2.5`);
    }
    if ('legendLayout' in options && !['auto', 'row', 'stacked'].includes(options.legendLayout)) {
      throw new Error(`${p}: ${label} legendLayout must be auto, row, or stacked`);
    }
  }
  if (flexible && (!Number.isInteger(spec.height) || spec.height <= 0)) throw new Error(`${p}: height must be a positive integer`);
  for (const view of spec.views ?? []) {
    if (flexible && spec.kind === 'grouped-columns'
        && (view.data !== undefined || (view.series !== undefined && view.series !== spec.series) || (view.kind !== undefined && view.kind !== spec.kind))) {
      throw new Error(`${p}: flexible grouped-column views must share the data, chart kind, and series field`);
    }
    if (flexible && spec.kind === 'lines-facet'
        && (view.kind !== undefined && view.kind !== spec.kind
          || view.series !== undefined && view.series.length !== spec.series.length)) {
      throw new Error(`${p}: flexible line views must keep the chart kind and series count`);
    }
    if (['width', 'height', 'legendRoom', 'readableType', 'textScale', 'legendLayout', 'valueLabels', 'mobileFit', 'groupLabels', 'mobile'].some(key => key in view)) {
      throw new Error(`${p}: geometry and typography options must be top-level, not per-view`);
    }
  }
  return { id, data: `assets/viz/${id}.csv`, width: viz.chart.width, ...spec };
});
const knownIds = new Set(allCharts.map((chart) => chart.id));
for (const id of requestedIds) {
  if (!knownIds.has(id)) throw new Error(`unknown chart id ${id}`);
}
const manifest = requestedIds.size
  ? allCharts.filter((chart) => requestedIds.has(chart.id))
  : allCharts;

const dom = new JSDOM('');
const FONT = viz.type.family;

// Theme-following chrome. Defined in components/_viz.scss for light and again
// under [data-theme='dark']; the articles section really does have a dark mode.
const INK = 'var(--qi-fg)';
const MUTED = 'var(--qi-muted)';
const GRIDC = 'var(--qi-line)';

// Shared layout, so two charts in different posts read as the same object.
// Default width and layout remain unchanged. Grouped-column charts can opt
// into larger type and a matching smaller viewBox for narrow article columns.
const LAYOUT = {
  top: 62, right: 36, bottom: 68, left: 74,
  gap: 44, titleY: 20, subtitleY: 38,
};

// Panel heading, shared so the title/subtitle block sits identically everywhere.
// Larger type needs wrapped headings; keep source strings intact in the spec.
function readableHeading(w, title, subtitle) {
  let y = 30;
  let output = '';
  for (const [value, size, weight] of [
    [title, viz.type.title, 700],
    [subtitle, viz.type.subtitle, 400],
  ]) {
    if (!value) continue;
    const limit = Math.floor((w - 72) / (size * 0.62));
    const words = value.split(' ').flatMap((word) =>
      word.length > limit ? word.match(new RegExp(`.{1,${limit}}`, 'g')) : [word]);
    const lines = [''];
    for (const word of words) {
      const i = lines.length - 1;
      if ((lines[i] + ' ' + word).trim().length > limit && lines[i]) lines.push(word);
      else lines[i] = (lines[i] + ' ' + word).trim();
    }
    for (const line of lines) {
      output += `<text x="${w / 2}" y="${y}" text-anchor="middle" font-family="${FONT}"`
        + ` font-size="${size}" font-weight="${weight}" fill="${INK}">${esc(line)}</text>`;
      y += size * 1.5;
    }
  }
  return output;
}
const panelHead = (w, title, subtitle) => flexibleLayout
  ? flexibleLayout.headings[viewIndex].lines.map(line => `<text x="${w / 2}" y="${line.y}" text-anchor="middle" font-family="${FONT}" font-size="${line.size}" font-weight="${line.weight}" fill="${INK}">${esc(line.text)}</text>`).join('')
  : readableType ? readableHeading(w,title,subtitle) :
  `<text x="${w / 2}" y="${LAYOUT.titleY}" text-anchor="middle" font-family="${FONT}"`
  + ` font-size="${viz.type.title}" font-weight="700" fill="${INK}">${esc(title)}</text>`
  + (subtitle
    ? `<text x="${w / 2}" y="${LAYOUT.subtitleY}" text-anchor="middle" font-family="${FONT}"`
      + ` font-size="${viz.type.subtitle}" fill="${MUTED}">${esc(subtitle)}</text>`
    : '');

// Rotated y-axis label, shared for the same reason.
const yAxisLabel = (h, text) =>
  `<text transform="translate(${readableType || flexibleLayout ? 28 : 13},${(LAYOUT.top + (h - LAYOUT.bottom)) / 2}) rotate(-90)"`
  + ` text-anchor="middle" font-family="${FONT}" font-size="${viz.type.label}"`
  + ` fill="${MUTED}">${esc(text)}</text>`;

// csvParse, not split(','): a label containing a comma would shift every
// column right and mislabel the chart silently.
const num = (v) => (v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v);
const readCsv = (p) => csvParse(readFileSync(p, 'utf8'), (d) =>
  Object.fromEntries(Object.entries(d).map(([k, v]) => [k, num(v)])));

// Keep the source's own decimal formatting: 86.0 must not print as 86.
const rawCol = (p, col) => csvParse(readFileSync(p, 'utf8')).map((r) => r[col]);

// Pick legible ink for text sitting on a coloured bar.
const readableInk = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.45 ? viz.surface.ink : viz.surface.onDark;
};


// Plot puts its typography and fill on the ROOT <svg> — fill="currentColor",
// style="color: …", font-family, font-size — and we keep only innerHTML, so all
// of that is thrown away and every axis label falls back to SVG's default black.
// On the dark theme that is unreadable. Re-apply it on a wrapping <g>; marks
// that set their own fill still win.
// Mona Sans' tabular figures slash the zero, so drop Plot's tick default.
const wrapPlot = (inner) =>
  `<g fill="currentColor" style="color:${MUTED}" font-family="${FONT}"`
  + ` font-size="${viz.type.axis}" text-anchor="middle">${inner.replaceAll(' font-variant="tabular-nums"', '')}</g>`;

// Which CSV columns label a bar. Defaults keep the diskbbq chart working.
const topCol = (c) => c.labelTop || 'engine';
const botCol = (c) => c.labelBottom || 'config';
const keyOf = (c) => (d) => `${d[topCol(c)]}|${d[botCol(c)]}`;

// Powers of ten inside a domain, for log axes.
const decades = ([lo, hi]) => {
  const out = [];
  for (let e = Math.ceil(Math.log10(lo)); Math.pow(10, e) <= hi; e++) out.push(Math.pow(10, e));
  return out;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Tooltip units come from the column name suffix.
const UNITS = { _qps: 'QPS', _ms: 'ms', _s: 's' };
const unitOf = (field) =>
  Object.entries(UNITS).find(([suf]) => field.endsWith(suf))?.[1] ?? '';

// Tooltip numbers, for a chart that declares `units`. One decimal at most, so a
// readout stays scannable. A latency column runs from microseconds to tens of
// milliseconds, so anything under 1 ms switches to µs instead of rounding to 0.1
// and collapsing every local point onto the same number.
function tipValue(c, field, raw) {
  if (!c.units || !(field in c.units)) {
    return `${raw}${unitOf(field) ? ' ' + unitOf(field) : ''}`;
  }
  const v = Number(raw);
  if (!Number.isFinite(v)) return String(raw);
  let n = v, unit = c.units[field];
  if (unit === 'ms' && n !== 0 && Math.abs(n) < 1) { n *= 1000; unit = 'µs'; }
  const text = Math.abs(n) >= 10
    ? Math.round(n).toLocaleString('en-US')
    : n.toFixed(1).replace(/\.0$/, '');
  return unit ? `${text} ${unit}` : text;
}

function panel(c, p, data, w, h) {
  const barKey = keyOf(c);
  const values = rawCol(c.data, p.y);
  const colors = c.colors
    ? c.colors.map((k) => (k === 'muted' ? viz.palette.muted : viz.palette.categorical[k]))
    : [viz.palette.muted, viz.palette.categorical[0], viz.palette.categorical[1]];
  const { top: marginTop, bottom: marginBottom, left: marginLeft, right: marginRight } = LAYOUT;

  const node = Plot.plot({
    document: dom.window.document,
    width: w, height: h,
    marginLeft, marginRight, marginTop, marginBottom,
    style: { fontFamily: FONT, fontSize: `${viz.type.axis}px`, background: 'none',
             color: MUTED },
    x: { label: null, domain: data.map(barKey), tickFormat: () => '', tickSize: 0 },
    // A panel may override the shared max: nDCG and recall live on very
    // different ranges, and a shared axis flattens one of them.
    y: { label: null, domain: [0, p.yMax ?? c.yMax], grid: true, nice: false, tickSize: 0 },
    color: { domain: data.map(barKey), range: colors },
    marks: [
      Plot.barY(data, { x: barKey, y: p.y, fill: barKey, rx: 1.5, insetLeft: 14, insetRight: 14 }),
      // value label above the bar. Tried inside-the-bar (as ~/projects/blog does)
      // but on this light theme the white-on-fill sits right at the bar's top
      // edge and reads poorly; the original PNG put values above, in ink.
      Plot.text(data, { x: barKey, y: p.y, dy: -9, textAnchor: 'middle', fontFamily: FONT,
        text: (d, i) => `${values[i]}${p.unit ? ' ' + p.unit : ''}`,
        fill: { value: () => INK, scale: null },
        fontSize: viz.type.axis, fontWeight: 600 }),
      Plot.text(data, { x: barKey, dy: 24, frameAnchor: 'bottom', textAnchor: 'middle',
        fontFamily: FONT, text: (d) => d[topCol(c)],
        fill: INK, fontSize: viz.type.axis, fontWeight: 600 }),
      Plot.text(data, { x: barKey, dy: 40, frameAnchor: 'bottom', textAnchor: 'middle',
        fontFamily: FONT, text: (d) => d[botCol(c)],
        fill: MUTED, fontSize: viz.type.label }),
    ],
  });
  const svg = node.tagName.toLowerCase() === 'svg' ? node : node.querySelector('svg');
  // Plot silently drops the `textAnchor` mark option here (the emitted group has
  // no text-anchor, so it defaults to `start` and every label sits half its own
  // width right of the bar). Force it on the text groups it produces.
  let plotted = svg.innerHTML.replaceAll('<g aria-label="text"', '<g text-anchor="middle" aria-label="text"');

  // Tag each bar with its row key (in data order) so shortcodes/chart/chart.js can ring the
  // same config in every panel at once. Purely additive — no JS, no effect.
  plotted = plotted.replace(/(<g aria-label="bar"[^>]*>)([\s\S]*?)(<\/g>)/, (m, open, body, close) => {
    let i = 0;
    const tagged = body.replace(/<rect /g, () => `<rect data-viz-key="${esc(barKey(data[i++]))}" `);
    return open + tagged + close;
  });

  // Full-height hit zones, one per category band: you hover the column, not the
  // bar. Focusable so keyboard users get the same readout.
  const plotW = w - marginLeft - marginRight;
  const bandW = plotW / data.length;
  const zones = data.map((d, i) => {
    const rows = Object.entries(c.tooltip).map(([field, label]) => ({
      k: label,
      v: tipValue(c, field, rawCol(c.data, field)[i]),
      c: colors[i],
    }));
    return `<rect data-viz-zone data-viz-key="${esc(barKey(d))}"`
      + ` data-viz-title="${esc(d[topCol(c)] + ' · ' + d[botCol(c)])}"`
      + ` data-viz-rows="${esc(JSON.stringify(rows))}"`
      + ` tabindex="0" role="button" aria-label="${esc(d[topCol(c)] + ' ' + d[botCol(c)])}"`
      + ` x="${marginLeft + i * bandW}" y="${marginTop}" width="${bandW}"`
      + ` height="${h - marginTop - marginBottom}" fill="transparent"/>`;
  }).join('');

  return panelHead(w, p.title, p.subtitle) + yAxisLabel(h, p.axis) + wrapPlot(plotted) + zones;
}

// Same panel with bars running left to right: names on the left, value at the bar's end.
// Keep bar labels consistent with opt-in tooltip formatting.
function barLabel(c, p, raw) {
  if (c.units && p.y in c.units) return tipValue(c, p.y, raw);
  return raw + (p.unit ? ' ' + p.unit : '');
}

function panelH(c, p, data, w, h) {
  const barKey = keyOf(c);
  const values = rawCol(c.data, p.y);
  const colors = c.colors
    ? c.colors.map((k) => (k === 'muted' ? viz.palette.muted : viz.palette.categorical[k]))
    : [viz.palette.muted, viz.palette.categorical[0], viz.palette.categorical[1]];
  const longest = Math.max(...data.flatMap((d) => [d[topCol(c)].length, d[botCol(c)].length]));
  const marginLeft = Math.round(longest * viz.type.axis * 0.6) + 24;
  const marginRight = 96, marginTop = LAYOUT.top, marginBottom = 56;

  const plot = Plot.plot({
    document: dom.window.document,
    width: w, height: h,
    marginLeft, marginRight, marginTop, marginBottom,
    style: { fontFamily: FONT, fontSize: `${viz.type.axis}px`, background: 'none', color: MUTED },
    y: { label: null, domain: data.map(barKey), tickFormat: () => '', tickSize: 0, padding: 0.3 },
    x: { label: null, domain: [0, p.yMax ?? c.yMax], grid: true, nice: false, tickSize: 0 },
    color: { domain: data.map(barKey), range: colors },
    marks: [Plot.barX(data, { y: barKey, x: p.y, fill: barKey, rx: 1.5 })],
  });
  const svg = plot.tagName.toLowerCase() === 'svg' ? plot : plot.querySelector('svg');
  let plotted = svg.innerHTML.replace(/(<g aria-label="bar"[^>]*>)([\s\S]*?)(<\/g>)/, (m, open, body, close) => {
    let i = 0;
    return open + body.replace(/<rect /g, () => `<rect data-viz-key="${esc(barKey(data[i++]))}" `) + close;
  });

  // Written by hand: Plot drops textAnchor on text marks (see panel above).
  const x = plot.scale('x'), y = plot.scale('y');
  const mid = (d) => y.apply(barKey(d)) + y.bandwidth / 2;
  const labels = data.map((d, i) =>
    `<text x="${marginLeft - 12}" y="${mid(d) - 2}" text-anchor="end" font-family="${FONT}" font-size="${viz.type.axis}" font-weight="600" fill="${INK}">${esc(d[topCol(c)])}</text>`
    + `<text x="${marginLeft - 12}" y="${mid(d) + viz.type.label + 2}" text-anchor="end" font-family="${FONT}" font-size="${viz.type.label}" fill="${MUTED}">${esc(d[botCol(c)])}</text>`
    + `<text x="${x.apply(num(values[i])) + 8}" y="${mid(d) + viz.type.axis * 0.35}" font-family="${FONT}" font-size="${viz.type.axis}" font-weight="600" fill="${INK}">${esc(barLabel(c, p, values[i]))}</text>`).join('');
  const xlab = `<text x="${marginLeft + (w - marginLeft - marginRight) / 2}" y="${h - 12}" text-anchor="middle" font-family="${FONT}" font-size="${viz.type.label}" fill="${MUTED}">${esc(p.axis)}</text>`;

  // Full-width hit zones: you hover the row, not the bar.
  const step = y.step;
  const zones = data.map((d, i) => {
    const rows = Object.entries(c.tooltip).map(([field, label]) => ({
      k: label,
      v: tipValue(c, field, rawCol(c.data, field)[i]),
      c: colors[i],
    }));
    return `<rect data-viz-zone data-viz-key="${esc(barKey(d))}"`
      + ` data-viz-title="${esc(d[topCol(c)] + ' · ' + d[botCol(c)])}"`
      + ` data-viz-rows="${esc(JSON.stringify(rows))}"`
      + ` tabindex="0" role="button" aria-label="${esc(d[topCol(c)] + ' ' + d[botCol(c)])}"`
      + ` x="0" y="${mid(d) - step / 2}" width="${w}" height="${step}" fill="transparent"/>`;
  }).join('');

  return panelHead(w, p.title, p.subtitle) + wrapPlot(plotted) + labels + xlab + zones;
}


// ── lines-facet ────────────────────────────────────────────────────────────
// One small-multiple panel per facet value; two or more series per panel.
// Log y-axis when the manifest asks for it — required here, where the data
// spans 0.3 to 490 RPS and a linear axis flattens the whole story.
function linesFacet(c) {
  const data = readCsv(c.data);
  const facets = [...new Set(data.map((d) => d[c.facet]))];
  const gap = LAYOUT.gap;
  // sharedAxes: the facets share one y scale, so only the first panel carries
  // tick labels and the rotated axis title; the margin the other panels save
  // goes to their plot areas, and one x label serves the whole row. Opt-in per
  // chart, so existing small multiples do not change under their posts.
  const shared = c.sharedAxes === true;
  const lefts = facets.map((_, i) => (shared && i > 0 ? 20 : LAYOUT.left));
  const plotW = (c.width - gap * (facets.length - 1) - lefts.reduce((a, b) => a + b, 0)
    - facets.length * LAYOUT.right) / facets.length;
  const widths = lefts.map((l) => l + plotW + LAYOUT.right);
  const offsets = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b + gap, 0));

  return facets.map((fv, fi) => {
    const pw = widths[fi];
    const rows_ = data.filter((d) => d[c.facet] === fv);
    const xVals = rows_.map((r) => r[c.x]);
    const node = Plot.plot({
      document: dom.window.document,
      width: pw, height: c.height,
      marginLeft: lefts[fi], marginRight: LAYOUT.right,
      marginTop: LAYOUT.top, marginBottom: LAYOUT.bottom,
      style: { fontFamily: FONT, fontSize: `${viz.type.axis}px`, background: 'none',
               color: MUTED },
      x: { type: 'point', label: null, domain: xVals, tickSize: 0,
           // Shared axes: every panel plots the same x values, so repeating the
           // full tick row four times is clutter, but labeling only one panel
           // reads as broken. Each panel keeps its endpoints and the tooltips
           // name the exact x everywhere in between.
           tickFormat: shared
             ? (v) => (v === xVals[0] || v === xVals[xVals.length - 1] ? `${v}${c.xSuffix ?? ''}` : '')
             : (v) => `${v}${c.xSuffix ?? ''}` },
      // A log axis defaults to a tick at every 1,2,3…9,10,20,30… which draws
      // ~33 gridlines per panel and leaves most tick labels blank. Only the
      // decades earn a line.
      y: { type: c.yScale || 'linear', domain: (c.yDomains && c.yDomains[fv]) || c.yDomain,
           grid: true, label: null,
           tickSize: 0,
           // Plot's SI default prints 0.1 as "100m", which reads as milliseconds.
           ...(c.yScale === 'log' ? { tickFormat: (v) => String(v) } : {}),
           ...(shared && fi > 0 ? { tickFormat: () => '' } : {}),
           ticks: c.yScale === 'log' ? decades((c.yDomains && c.yDomains[fv]) || c.yDomain)
             : ((c.yTicks && c.yTicks[fv]) || undefined) },
      marks: [
        ...(c.refLine
          ? [Plot.ruleY([c.refLine.value], { stroke: MUTED, strokeDasharray: '4 3', strokeWidth: 1 }),
             // With shared axes the dashed rule repeats in every panel, so its
             // label only needs to appear once, beside the axis that names it.
             ...(!shared || fi === 0
               ? [Plot.text([c.refLine], { y: 'value', frameAnchor: 'right', dx: -6, dy: -8,
                   textAnchor: 'end', fontFamily: FONT, fontSize: viz.type.label,
                   text: (d) => d.label, fill: { value: () => MUTED, scale: null } })]
               : [])]
          : []),
      ].concat(c.series.flatMap((sName, si) => {
        // A series need not be measured at every x. Blanks would break the line
        // into single points, so they are dropped rather than drawn as gaps.
        const pts = rows_.filter((d) => d[sName] !== '' && d[sName] != null);
        return [
          Plot.line(pts, { x: c.x, y: sName, stroke: viz.palette.categorical[si], strokeWidth: 2 }),
          Plot.dot(pts, { x: c.x, y: sName, fill: viz.palette.categorical[si], r: 3.5 }),
        ];
      })),
    });
    const svg = node.tagName.toLowerCase() === 'svg' ? node : node.querySelector('svg');
    let plotted = svg.innerHTML.replaceAll('<g aria-label="text"', '<g text-anchor="middle" aria-label="text"');

    // Snap-to-x-column interaction, the way a line chart wants to be read: you
    // hover anywhere in a column and every series reads out together at that x.
    // Take the x positions from Plot's own emitted dots rather than recomputing
    // the point scale — whatever Plot did is the truth.
    // The x-axis ticks always carry one position per x value. A series' own
    // dots do not: one measured at only some x values emits fewer circles, and
    // reading positions off it lines every hover zone up with the wrong column.
    const tickGroup = plotted.match(/<g aria-label="x-axis tick label"[\s\S]*?<\/g>/);
    const xs = tickGroup
      ? [...tickGroup[0].matchAll(/<text[^>]*transform="translate\(([\d.]+),/g)].map((m) => Number(m[1]))
      : [];

    // Tag each dot with its column key so hovering rings every series at that x.
    const columnOf = (cx) => {
      let best = 0;
      xs.forEach((x, i) => { if (Math.abs(x - cx) < Math.abs(xs[best] - cx)) best = i; });
      return best;
    };
    plotted = plotted.replace(/<g aria-label="dot"[\s\S]*?<\/g>/g, (g) =>
      g.replace(/<circle\b[^>]*>/g, (tag) => {
        const cx = tag.match(/cx="([\d.]+)"/);
        return cx ? tag.replace('<circle ', `<circle data-viz-key="${fv}-x${columnOf(Number(cx[1]))}" `) : tag;
      }));

    const step = xs.length > 1 ? xs[1] - xs[0] : 40;
    const top = LAYOUT.top;
    const bot = c.height - LAYOUT.bottom;
    const crosshair = `<line data-viz-crosshair="${fi}" x1="0" y1="${top}" x2="0" y2="${bot}"`
      + ` stroke="${MUTED}" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;

    const zones = xs.map((cx, i) => {
      // Rows sorted high to low so the tooltip order matches how the lines
      // actually stack at this x — reading raw series order puts a low line
      // above a high one and the eye has to re-map it every time.
      const rows = c.series
        .map((sName, si) => ({ k: (c.seriesLabels || c.series)[si],
                               n: Number(rows_[i][sName]),
                               raw: rows_[i][sName],
                               c: viz.palette.categorical[si] }))
        .filter((r) => r.raw !== '' && r.raw != null)
        .sort((a, b) => b.n - a.n)
        .map((r) => ({ k: r.k, v: `${r.n} ${c.unit || ''}`.trim(), c: r.c }));
      return `<rect data-viz-zone data-viz-key="${fv}-x${i}" data-viz-x="${cx}"`
        + ` data-viz-panel="${fi}"`
        + ` data-viz-title="${esc(c.facetLabel.replace('{}', fv))} · ${esc(c.xPrefix ?? '')}${esc(rows_[i][c.x])}${esc(c.xSuffix ?? '')}"`
        + ` data-viz-rows="${esc(JSON.stringify(rows))}"`
        + ` tabindex="0" role="button"`
        + ` aria-label="${esc(fv + ' at ' + (c.xPrefix ? c.xPrefix : c.xLabel + ' ') + rows_[i][c.x] + (c.xSuffix ?? ''))}"`
        + ` x="${cx - step / 2}" y="${top}" width="${step}" height="${bot - top}" fill="transparent"/>`;
    }).join('');

    const head = panelHead(pw, c.facetLabel.replace('{}', fv), c.subtitle);
    const xlab = shared ? ''
      : `<text x="${pw / 2}" y="${c.height - LAYOUT.bottom + 56}" text-anchor="middle" font-family="${FONT}"`
      + ` font-size="${viz.type.label}" fill="${MUTED}">${esc(c.xLabel)}</text>`;
    const ylab = !shared || fi === 0
      ? yAxisLabel(c.height, (c.yLabels && c.yLabels[fv]) || c.yLabel) : '';
    return `<g transform="translate(${offsets[fi]},0)">${head}${ylab}${wrapPlot(plotted)}${crosshair}${zones}${xlab}</g>`;
  }).join('')
    + (shared
      ? `<text x="${c.width / 2}" y="${c.height - LAYOUT.bottom + 56}" text-anchor="middle" font-family="${FONT}"`
        + ` font-size="${viz.type.label}" fill="${MUTED}">${esc(c.xLabel)}</text>`
      : '')
    + (c.series.length > 1 ? legend(c, c.width) : '');
}

function legend(c, w) {
  const items = c.seriesLabels || c.series;
  if (flexibleLayout) {
    return flexibleLayout.legend.map((item, i) =>
      `<g data-viz-legend transform="translate(${item.x},${item.y})">`
      + `<rect y="-10" width="11" height="11" rx="2" fill="${viz.palette.categorical[i]}"/>`
      + item.lines.map((line, j) => `<text x="18" y="${j * viz.type.label * 1.5}" font-family="${FONT}" font-size="${viz.type.label}" fill="${MUTED}">${esc(line)}</text>`).join('')
      + '</g>').join('');
  }
  const itemW = 190;
  const startX = (w - items.length * itemW) / 2;
  return items.map((name, i) =>
    `<g transform="translate(${startX + i * itemW},${c.height + 16})">`
    + `<rect width="11" height="11" rx="2" fill="${viz.palette.categorical[i]}"/>`
    + `<text x="18" y="10" font-family="${FONT}" font-size="${viz.type.label}"`
    + ` fill="${MUTED}">${esc(name)}</text></g>`).join('');
}


// ── grouped-columns ────────────────────────────────────────────────────────
// Several series side by side within each category. The one shape the other
// kinds cannot express: N categories x M methods.
function groupedColumns(c) {
  const data = readCsv(c.data);
  if (readableType && !flexibleLayout && c.height < 480) throw new Error(`${c.id}: readableType needs height >= 480`);
  const groups = [...new Set(data.map((d) => d[c.group]))];
  const series = [...new Set(data.map((d) => d[c.series]))];
  if (readableType && !flexibleLayout && (c.legendRoom ?? viz.chart.legendRoom) < series.length * 34 + 18) {
    throw new Error(`${c.id}: readableType needs legendRoom >= ${series.length * 34 + 18}`);
  }
  const colors = c.colors.map((k) => (k === 'muted' ? viz.palette.muted : viz.palette.categorical[k]));
  const values = rawCol(c.data, c.y);
  const { top: mT, bottom: mB, left: mL, right: mR } = LAYOUT;
  const stacked = c.stacked === true;
  // A stack must fit its axis, otherwise the top segment would be silently cut off.
  const totals = groups.map((g) => ({ group: g, total: data.filter((d) => d[c.group] === g).reduce((s, d) => s + d[c.y], 0) }));
  if (stacked) {
    const over = totals.find((tt) => tt.total > c.yMax);
    if (over) throw new Error(`${c.id}: stack for "${over.group}" totals ${over.total}, above yMax ${c.yMax}`);
  }

  const node = Plot.plot({
    document: dom.window.document,
    width: c.width, height: c.height,
    marginLeft: mL, marginRight: mR, marginTop: mT, marginBottom: mB,
    style: { fontFamily: FONT, fontSize: `${viz.type.axis}px`, background: 'none', color: MUTED },
    x: { axis: null, domain: stacked ? [0] : series },
    fx: { label: null, domain: groups, tickFormat: (v) => c.groupLabels?.[v] ?? v, tickSize: 0 },
    y: { label: null, ticks: readableType || flexibleLayout ? 5 : undefined, domain: [0, c.yMax], grid: true, nice: false, tickSize: 0 },
    color: { domain: series, range: colors },
    marks: [
      stacked
        // One bar per group; the series stack bottom to top in CSV order.
        ? Plot.barY(data, { fx: c.group, y: c.y, fill: c.series, rx: 1.5, insetLeft: 24, insetRight: 24 })
        : Plot.barY(data, { fx: c.group, x: c.series, y: c.y, fill: c.series, rx: 1.5, insetLeft: 2, insetRight: 2 }),
      ...(c.valueLabels
        ? [Plot.text(data, { fx: c.group, x: c.series, y: c.y, dy: -9, textAnchor: 'middle',
            fontFamily: FONT, text: (d, i) => values[i],
            fill: { value: () => INK, scale: null }, fontSize: viz.type.label, fontWeight: 600 })]
        : []),
      ...(stacked && c.stackTotals
        ? [Plot.text(totals, { fx: 'group', y: 'total', dy: -9, textAnchor: 'middle', fontFamily: FONT,
            text: (d) => `${d.total.toFixed(c.totalDecimals ?? 1)}${c.totalUnit ?? ''}`,
            fill: { value: () => INK, scale: null }, fontSize: viz.type.axis, fontWeight: 600 })]
        : []),
    ],
  });
  const svg = node.tagName.toLowerCase() === 'svg' ? node : node.querySelector('svg');
  let plotted = svg.innerHTML.replaceAll('<g aria-label="text"', '<g text-anchor="middle" aria-label="text"');

  // Tag every bar with its group key so hovering the column brightens all of
  // its series at once. Plot nests one <g transform> per facet inside a single
  // <g aria-label="bar">, in fx-domain order — which is `groups`.
  plotted = plotted.replace(/(<g aria-label="bar"[^>]*>)([\s\S]*?)(?=<\/g><g aria-label|<\/g>\s*$)/, (m, open, body) => {
    let gi = 0;
    const tagged = body.replace(/<g transform="translate\([^)]*\)"[^>]*>[\s\S]*?<\/g>/g, (facet) => {
      const key = groups[gi++];
      return facet.replace(/<rect /g, () => `<rect data-viz-key="${esc(key)}" `);
    });
    return open + tagged;
  });

  // One hit zone per category group, spanning the plot height.
  const plotW = c.width - mL - mR;
  const gw = plotW / groups.length;
  const zones = groups.map((g, i) => {
    const rows = data.filter((d) => d[c.group] === g)
      .map((d, si) => ({ k: d[c.series], v: d[c.y], c: colors[si] }));
    const delta = data.find((d) => d[c.group] === g)?.[c.deltaField];
    if (delta) rows.push({ k: c.deltaLabel || 'delta', v: delta, c: '' });
    return `<rect data-viz-zone data-viz-key="${esc(g)}" data-viz-title="${esc(g)}"`
      + ` data-viz-rows="${esc(JSON.stringify(rows))}" tabindex="0" role="button"`
      + ` aria-label="${esc(g)}" x="${mL + i * gw}" y="${mT}" width="${gw}"`
      + ` height="${c.height - mT - mB}" fill="transparent"/>`;
  }).join('');

  if (flexibleLayout) {
    const legendMarks = flexibleLayout.legend.map((item, i) =>
      `<g data-viz-legend transform="translate(${item.x},${item.y})">`
      + `<rect y="-10" width="11" height="11" rx="2" fill="${colors[i]}"/>`
      + item.lines.map((line, j) => `<text x="18" y="${j * viz.type.label * 1.5}" font-family="${FONT}" font-size="${viz.type.label}" fill="${MUTED}">${esc(line)}</text>`).join('')
      + '</g>').join('');
    return panelHead(c.width, c.title, c.subtitle) + yAxisLabel(c.height, c.yLabel) + wrapPlot(plotted) + zones + legendMarks;
  }

  const legendWidth = readableType ? Math.max(...series.map(name => name.length)) * viz.type.label * 0.62 + 42 : 190;
  const legendRow = series.map((name, i) =>
    `<g transform="translate(${readableType ? (c.width - (name.length * viz.type.label * 0.62 + 18)) / 2 : (c.width - series.length * legendWidth) / 2 + i * legendWidth},${c.height + 14 + (readableType ? i * 34 : 0)})">`
    + `<rect width="11" height="11" rx="2" fill="${colors[i]}"/>`
    + `<text x="18" y="10" font-family="${FONT}" font-size="${viz.type.label}"`
    + ` fill="${MUTED}">${esc(name)}</text></g>`).join('');

  return panelHead(c.width, c.title, c.subtitle) + yAxisLabel(c.height, c.yLabel)
    + wrapPlot(plotted) + zones + legendRow;
}

// A scatter: one dot per configuration, two measures against each other. Unlike
// lines-facet the x axis is a measurement, not a swept setting, so points are
// labelled where they sit and the optional frontier marks what nothing beats.
function scatter(c) {
  const all = readCsv(c.data);
  const rows = c.where
    ? all.filter((d) => Object.entries(c.where).every(([k, v]) => String(d[k]) === String(v)))
    : all;
  const names = [...new Set(rows.map((d) => d[c.series]))];
  const bySeries = names.map((n) => rows.filter((d) => d[c.series] === n));
  const bySeriesHue = names.map((_, i) => i + 1);
  // A reference series (the raw device) is not one of the methods, so a config
  // may hand it the muted ink instead of the next categorical hue.
  const hue = (si) => (c.colors
    ? (c.colors[si] === 'muted' ? viz.palette.muted : viz.palette.categorical[c.colors[si]])
    : viz.palette.categorical[si]);
  const logTicks = (scale, domain) => (scale === 'log'
    ? { ticks: decades(domain), tickFormat: (v) => String(v) } : {});

  const node = Plot.plot({
    document: dom.window.document,
    width: c.width, height: c.height,
    marginLeft: LAYOUT.left, marginRight: LAYOUT.right,
    marginTop: LAYOUT.top, marginBottom: LAYOUT.bottom,
    style: { fontFamily: FONT, fontSize: `${viz.type.axis}px`, background: 'none', color: MUTED },
    x: { type: c.xScale || 'linear', domain: c.xDomain, grid: true, label: null, tickSize: 0,
         ...logTicks(c.xScale, c.xDomain) },
    y: { type: c.yScale || 'linear', domain: c.yDomain, grid: true, label: null, tickSize: 0,
         ...logTicks(c.yScale, c.yDomain) },
    marks: bySeries.flatMap((pts, si) => [
      ...(c.connect === false ? [] : [Plot.line(pts, { x: c.x, y: c.y, stroke: hue(si), strokeWidth: 2, strokeOpacity: 0.45 })]),
      Plot.dot(pts, { x: c.x, y: c.y, fill: hue(si), r: 5, stroke: 'none' }),
    ]),
  });
  const svg = node.tagName.toLowerCase() === 'svg' ? node : node.querySelector('svg');
  let plotted = svg.innerHTML.replaceAll('<g aria-label="text"', '<g text-anchor="middle" aria-label="text"');

  // Each dot mark was given one series' rows, so its circles come back in that
  // series' row order. That is the only mapping from pixels back to a row.
  const dotGroups = [...plotted.matchAll(/<g aria-label="dot"[\s\S]*?<\/g>/g)].map((m) => m[0]);
  const at = dotGroups.map((g) => [...g.matchAll(/cx="([-\d.]+)" cy="([-\d.]+)"/g)]
    .map((m) => ({ x: Number(m[1]), y: Number(m[2]) })));

  let gi = 0;
  plotted = plotted.replace(/<g aria-label="dot"[\s\S]*?<\/g>/g, (g) => {
    const si = gi++;
    let ri = 0;
    return g.replace(/<circle /g, () => `<circle data-viz-key="s${si}-p${ri++}" `);
  });

  // A dot is p50; the whisker runs to p99, so the tail is visible without a
  // second chart. Plot drew the p50 dots, so recover its x scale from two of
  // them rather than re-deriving the margins: on a log axis pixel = a + b*log10(v).
  let xPix = null;
  if (c.xHigh) {
    const seen = [];
    bySeries.forEach((pts, si) => pts.forEach((d, ri) => {
      if (at[si] && at[si][ri]) seen.push([Number(d[c.x]), at[si][ri].x]);
    }));
    const lg = (v) => (c.xScale === 'log' ? Math.log10(v) : v);
    const a0 = seen[0];
    const a1 = seen.find((q) => Math.abs(lg(q[0]) - lg(a0[0])) > 1e-9);
    if (a1) {
      const b = (a1[1] - a0[1]) / (lg(a1[0]) - lg(a0[0]));
      xPix = (v) => a0[1] + b * (lg(v) - lg(a0[0]));
    }
  }
  const whiskers = !xPix ? '' : bySeries.flatMap((pts, si) => pts.map((d, ri) => {
    const hi = Number(d[c.xHigh]);
    if (!at[si] || !at[si][ri] || !Number.isFinite(hi) || hi <= Number(d[c.x])) return '';
    const x1 = at[si][ri].x, x2 = xPix(hi), y = at[si][ri].y;
    if (!Number.isFinite(x2) || x2 - x1 < 1.5) return '';
    return `<g stroke="${hue(si)}" stroke-width="1.5" stroke-opacity="0.55" stroke-linecap="round">`
      + `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>`
      + `<line x1="${x2}" y1="${y - 3.5}" x2="${x2}" y2="${y + 3.5}"/></g>`;
  })).join('');

  const PLACE = {
    up: { dx: 0, dy: -11, anchor: 'middle' },
    down: { dx: 0, dy: 19, anchor: 'middle' },
    left: { dx: -10, dy: 4, anchor: 'end' },
    right: { dx: 10, dy: 4, anchor: 'start' },
  };
  const halo = (fill, size, weight) => `font-family="${FONT}" font-size="${size}"`
    + ` font-weight="${weight}" fill="${fill}" paint-order="stroke" stroke="var(--qi-surface)" stroke-width="3.5"`;

  // Every point names its setting on hover; an empty `place` means the label is
  // not drawn on the chart, so a crowded run does not have to go unidentified.
  const labels = bySeries.flatMap((pts, si) => pts.map((d, ri) => {
    const text = c.pointLabel ? d[c.pointLabel] : '';
    if (!d[c.place] || text === '' || text == null || !at[si] || !at[si][ri]) return '';
    const pl = PLACE[d[c.place]];
    return `<text x="${at[si][ri].x + pl.dx}" y="${at[si][ri].y + pl.dy}" text-anchor="${pl.anchor}"`
      + ` ${halo(INK, viz.type.label, 500)}>${esc(text)}</text>`;
  })).join('');

  // The series names its own line, so no legend box and no colour-only key.
  const seriesNames = bySeries.map((pts, si) => {
    const ri = Math.min(Number(c.seriesNameAt ?? pts.length - 1), pts.length - 1);
    const pl = PLACE[pts[ri][c.seriesNamePlace] || c.seriesNamePlace] || PLACE.up;
    if (!at[si] || !at[si][ri]) return '';
    return `<text x="${at[si][ri].x + pl.dx * 1.4}" y="${at[si][ri].y + pl.dy * 1.4}" text-anchor="${pl.anchor}"`
      + ` ${halo(hue(si), viz.type.subtitle, 700)}>${esc(names[si])}</text>`;
  }).join('');

  // The frontier: configurations nothing else beats on both measures at once.
  let frontier = '';
  if (c.frontier) {
    const flat = bySeries.flatMap((pts, si) => pts.map((d, ri) => ({ d, p: at[si] && at[si][ri] })))
      .filter((o) => o.p);
    const better = flat.filter((o) => !flat.some((q) => q !== o
      && q.d[c.x] <= o.d[c.x] && q.d[c.y] >= o.d[c.y]
      && (q.d[c.x] < o.d[c.x] || q.d[c.y] > o.d[c.y])))
      .sort((a, b) => a.d[c.x] - b.d[c.x]);
    const steps = better.map((o, i) => (i ? `L${o.p.x},${better[i - 1].p.y} L${o.p.x},${o.p.y}` : `M${o.p.x},${o.p.y}`));
    if (better.length > 1) {
      frontier = `<path d="${steps.join(' ')}" fill="none" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.8"/>`;
    }
    const tag = better[0];
    if (tag) {
      const right = tag.p.x < LAYOUT.left + 140;
      frontier += `<text x="${tag.p.x + (right ? 16 : -14)}" y="${tag.p.y - 14}" text-anchor="${right ? 'start' : 'end'}"`
        + ` font-family="${FONT}" font-size="${viz.type.label}" fill="${MUTED}">${esc(c.frontier)}</text>`;
    }
  }

  const zones = bySeries.flatMap((pts, si) => pts.map((d, ri) => {
    if (!at[si] || !at[si][ri]) return '';
    // A `tooltip` map lets a scatter hide detail from the plot and surface it on
    // hover, the way the column kinds already do. Without one, fall back to the
    // two axis values so existing scatters are unchanged.
    const rows2 = c.tooltip
      ? Object.entries(c.tooltip).map(([field, label]) => ({
          k: label,
          v: tipValue(c, field, d[field]),
          c: hue(si),
        }))
      : [{ k: c.yLabel, v: `${d[c.y]}`, c: hue(si) },
         { k: c.xLabel, v: `${d[c.x]}`, c: hue(si) }];
    const title = `${names[si]}${c.pointLabel && d[c.pointLabel] ? ' · ' + d[c.pointLabel] : ''}`;
    return `<rect data-viz-zone data-viz-key="s${si}-p${ri}"`
      + ` data-viz-title="${esc(title)}" data-viz-rows="${esc(JSON.stringify(rows2))}"`
      + ` tabindex="0" role="button" aria-label="${esc(title)}"`
      + ` x="${at[si][ri].x - 11}" y="${at[si][ri].y - 11}" width="22" height="22" fill="transparent"/>`;
  })).join('');

  const xlab = `<text x="${c.width / 2}" y="${c.height - LAYOUT.bottom + 56}" text-anchor="middle"`
    + ` font-family="${FONT}" font-size="${viz.type.label}" fill="${MUTED}">${esc(c.xLabel)}</text>`;
  return panelHead(c.width, c.title, c.subtitle) + yAxisLabel(c.height, c.yLabel)
    + wrapPlot(plotted) + frontier + whiskers + labels + seriesNames + xlab + zones;
}

function draw(c) {
  if (c.kind === 'grouped-columns') return groupedColumns(c);
  if (c.kind === 'lines-facet') return linesFacet(c);
  if (c.kind === 'scatter') return scatter(c);
  if (c.kind !== 'columns-2panel') throw new Error(`unsupported kind ${c.kind}`);
  const data = readCsv(c.data);
  const gap = LAYOUT.gap;
  const pw = (c.width - gap * (c.panels.length - 1)) / c.panels.length;
  // No frame: gridlines carry the structure, so nothing can touch a border.
  return c.panels.map((p, i) =>
    `<g transform="translate(${i * (pw + gap)},0)">${(c.horizontal ? panelH : panel)(c, p, data, pw, c.height)}</g>`).join('');
}

// Every view ships in one SVG, so switching never fetches and the first view
// still renders without JavaScript. A view is a patch over the base spec.
function render(c) {
  if (!c.views) return draw(c);
  return c.views.map((v, i) => {
    viewIndex = i;
    const merged = { ...c, ...v, views: undefined };
    // `hidden` is ignored on SVG elements; inline so it holds with no CSS.
    return `<g data-viz-view="${i}"${i === 0 ? '' : ' style="display:none"'}>`
      + `${draw(merged)}</g>`;
  }).join('');
}

function writeChart(c, out) {
  readableType = c.readableType === true;
  const scale = c.textScale ?? (readableType ? 1.8 : 1);
  flexibleLayout = null;
  viewIndex = 0;
  viz.type = Object.fromEntries(Object.entries(baseType).map(([key,value]) => [key, typeof value === 'number' ? value * scale : value]));
  LAYOUT.top = readableType ? 224 : 62;
  LAYOUT.left = readableType ? 100 : 74;
  LAYOUT.bottom = 68;
  if ('textScale' in c || 'legendLayout' in c) {
    let series, groups;
    if (c.kind === 'grouped-columns') {
      const rows = readCsv(c.data);
      series = [...new Set(rows.map(row => row[c.series]))];
      groups = [...new Set(rows.map(row => row[c.group]))]
        .map(group => c.groupLabels?.[group] ?? group);
    } else {
      series = c.seriesLabels || c.series;
      groups = [];
    }
    flexibleLayout = chartLayout(c, series, viz.type, groups);
    LAYOUT.top = flexibleLayout.top;
    LAYOUT.bottom = flexibleLayout.bottom;
    LAYOUT.left = flexibleLayout.left;
  }

  mkdirSync(dirname(out), { recursive: true });
  const content = render(c);
  // The wrapper consumes the generated height, so layout is calculated once.
  writeFileSync(out, flexibleLayout ? `<g data-viz-height="${flexibleLayout.height}">${content}</g>\n` : `${content}\n`);
  console.log(`wrote ${out}`);
}

for (const c of manifest) {
  const desktop = { ...c, mobile: undefined };
  const mobileOut = `assets/viz/${c.id}.mobile.svg`;
  writeChart(desktop, `assets/viz/${c.id}.svg`);
  if (c.mobile && c.mobile !== 'scroll') {
    const mobile = { ...desktop, ...c.mobile };
    if (c.mobile.groupLabels) mobile.groupLabels = { ...desktop.groupLabels, ...c.mobile.groupLabels };
    writeChart(mobile, mobileOut);
  } else {
    rmSync(mobileOut, { force: true });
  }
}
