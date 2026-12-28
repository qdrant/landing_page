import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { csvParse } from 'd3-dsv';
import { buildSite, getFixtureHtml, getFixtureMarkdown, everyBuiltMarkdownFile } from './helpers.mjs';

test('viz.json defines a palette and is valid JSON', () => {
  const viz = JSON.parse(readFileSync('data/viz.json', 'utf8'));
  assert.ok(Array.isArray(viz.palette.categorical), 'palette.categorical must be an array');
  assert.ok(viz.palette.categorical.length >= 4, 'need at least 4 categorical colors');
  assert.match(viz.palette.categorical[0], /^#[0-9a-f]{6}$/i);
  assert.ok(viz.surface.ink, 'surface.ink required');
  assert.ok(viz.type.family, 'type.family required');
});

test('figure wrapper renders caption, role and aria-labelledby', () => {
  const html = getFixtureHtml();
  assert.match(html, /<figure class="viz-figure"/, 'figure wrapper missing');
  assert.match(html, /role="img"/, 'svg must carry role="img"');
  // The accessible name points at the VISIBLE figcaption. Deliberately not an
  // SVG <title>: that renders as the browser's own tooltip on hover, floating
  // over the chart's metrics tooltip and repeating the caption underneath it.
  assert.match(html, /aria-labelledby="viz-cap-smoke"/,
    'aria-labelledby must point at the figcaption id');
  assert.doesNotMatch(html, /<title id="viz-/,
    'no SVG <title> — it raises a native browser tooltip over the chart');
  assert.match(html, /<figcaption class="viz-figure__caption" id="viz-cap-smoke">Smoke test caption\.<\/figcaption>/,
    'caption must be visible and carry the id the svg points at');
});

test('no data colour is duplicated into the stylesheet', () => {
  const viz = JSON.parse(readFileSync('data/viz.json', 'utf8'));
  const scss = readFileSync('themes/qdrant-2024/assets/shortcodes/chart/chart.scss', 'utf8').toLowerCase();
  const colors = [...viz.palette.categorical, ...Object.values(viz.surface)]
    .filter((v) => typeof v === 'string' && v.startsWith('#'));
  for (const c of colors) {
    assert.ok(!scss.includes(c.toLowerCase()),
      `${c} is a data colour from viz.json and must not be repeated in viz.scss`);
  }
});

test('chart chrome uses the shared --qi-* tokens, not its own', () => {
  const scss = readFileSync('themes/qdrant-2024/assets/shortcodes/chart/chart.scss', 'utf8');
  assert.ok(scss.includes("@import '../qi-tokens'"),
    'chart.scss must pull tokens from the shared partial island.scss also uses');
  assert.ok(!/--viz-(ink|muted|grid|surface|border)\b/.test(scss),
    'the old chart-only --viz-* tokens should be gone');
  const gen = readFileSync('scripts/viz/generate-charts.mjs', 'utf8');
  assert.ok(!/var\(--viz-/.test(gen), 'the generator must emit --qi-* tokens');
});

test('dark chrome follows the system preference, not only the toggle', () => {
  const scss = readFileSync('themes/qdrant-2024/assets/shortcodes/chart/chart.scss', 'utf8');
  assert.match(scss, /@media \(prefers-color-scheme: dark\)/,
    'a reader on a dark OS who never touched the toggle must still get dark chrome');
  assert.match(scss, /html\[data-theme='dark'\]/, 'the explicit toggle must still win');
});

test('Markdown output carries the chart data, not the drawing', () => {
  const md = getFixtureMarkdown();

  // The whole point: an .md reader must never receive SVG. Pages build in both
  // HTML and Markdown, so without layouts/shortcodes/chart.markdown.md the HTML
  // template serves both and pastes ~26KB of gridline coordinates into a
  // document whose only audience is LLMs and markdown readers.
  assert.doesNotMatch(md, /<svg/, 'no SVG may reach the Markdown output');
  assert.doesNotMatch(md, /<figure|viz-figure|data-viz/, 'no figure chrome either');

  // Site-wide, not just this page: any future shortcode that renders a visual
  // has to make the same choice, and a per-page assertion would not notice.
  const leaks = everyBuiltMarkdownFile().filter((f) => /<svg/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(leaks, [], 'these .md files leak SVG into the Markdown output');

  // What replaces it is the chart's own source CSV, so the table cannot drift
  // from the picture: both are generated from assets/viz/hybrid/fusion.csv.
  assert.match(md, /\| dataset \| method \| ndcg \| delta \|/, 'header row missing');
  assert.match(md, /\| --- \| --- \| --- \| --- \|/, 'separator row missing');
  assert.match(md, /\| SciFact \| hybrid \(RRF\) \| 0\.7175 \| \+0\.0289 \|/,
    'data row missing or reformatted');

  // Title and caption still carry the claim the chart was making.
  assert.match(md, /\*\*nDCG@10: each retriever alone versus RRF fusion\*\*/, 'title missing');
  assert.match(md, /_Fixture chart caption\._/, 'caption missing');
});

test('table="false" drops the Markdown table but keeps the claims', () => {
  const md = readFileSync(join(buildSite(), 'blog', 'constella-research-preview', 'index.md'), 'utf8');
  assert.doesNotMatch(md, /\| encoder \| size \| model_loading_s \|/, 'the post already has this table');
  assert.match(md, /_Warm query: A warm 20-word query takes 38\.952 ms/, 'captions missing');
});

test('horizontal bars start at zero and grow to the right', () => {
  const view = readFileSync('assets/viz/constella/latency.svg', 'utf8').split('data-viz-view="1"')[0];
  const bars = [...view.match(/<g aria-label="bar"[^>]*>([\s\S]*?)<\/g>/)[1].matchAll(/<rect [^>]*?x="([\d.]+)"[^>]*?width="([\d.]+)"/g)]
    .map(([, x, w]) => [Number(x), Number(w)]);
  assert.equal(bars.length, 3);
  assert.equal(new Set(bars.map(([x]) => x)).size, 1, 'every bar should start on the zero line');
  assert.ok(bars[0][1] < bars[1][1] && bars[1][1] < bars[2][1], 'Zero < Nano < Full Stella');
});

test('HTML output still renders the chart as SVG', () => {
  // Guards the other direction: the Markdown variant must not shadow the HTML one.
  const html = getFixtureHtml();
  assert.match(html, /viz-figure--chart/, 'chart figure missing from HTML');
  assert.match(html, /<svg class="viz-figure__svg"/, 'chart SVG missing from HTML');
  assert.match(html, /data-viz-zone/, 'hover hit zones missing from HTML');
});

test('a chart with views renders a toggle and ships every view', () => {
  const html = getFixtureHtml();

  // One button per view, the first one pressed.
  assert.match(html, /<div class="viz-toggle"[^>]*role="group"/, 'toggle container missing');
  const btns = html.match(/data-viz-toggle-btn="\d"/g) || [];
  assert.equal(btns.length, 2, 'expected one button per view');
  assert.match(html, /data-viz-toggle-btn="0"\s+aria-pressed="true"/, 'first view must start pressed');
  assert.match(html, /data-viz-toggle-btn="1"\s+aria-pressed="false"/, 'later views must start unpressed');

  // Every view is in the SVG already: toggling hides and shows, it never fetches.
  const views = html.match(/data-viz-view="\d"/g) || [];
  assert.equal(views.length, 2, 'expected every view inlined in the svg');

  // Hidden inline rather than by class, so extra views stay hidden with no CSS,
  // and via display because browsers ignore `hidden` on SVG elements.
  assert.match(html, /data-viz-view="1" style="display:none"/,
    'views after the first must be inline-hidden');
  assert.doesNotMatch(html, /data-viz-view="0" style="display:none"/,
    'the first view must render without JavaScript');
});

test('compact horizontal bars reuse the desktop chart data and views', () => {
  const dir = join(buildSite(), 'blog', 'ai-written-search-vs-embeddings');
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  const figure = html.match(/<figure class="[^"]*viz-figure--compact-bars[\s\S]*?<\/figure>/)[0];
  const compact = figure.split('<div class="viz-figure__compact">')[1];
  const [citations, scifact] = compact.split('<div data-viz-view="1" style="display:none">');
  const data = csvParse(readFileSync('assets/viz/coding-agent-retriever/ndcg.csv', 'utf8'));
  for (const [field, view] of [['new_citation_ndcg10', citations], ['scifact_ndcg10', scifact]]) {
    const scores = [...view.matchAll(/class="viz-bars__value">([^<]+)<\/span>/g)].map(([, score]) => score);
    assert.deepEqual(scores, data.map(row => row[field]));
    const widths = [...view.matchAll(/style="width: ([\d.]+)%/g)].map(([, width]) => Number(width));
    assert.deepEqual(widths, scores.map(score => Math.round(Number(score) * 1000) / 10));
    assert.equal((view.match(/class="viz-bars__track" aria-hidden="true"/g) || []).length, scores.length);
    assert.match(view, /<span>0<\/span><span>0\.5<\/span><span>1\.0<\/span>/);
    assert.match(view, /class="visually-hidden"> \(Embedding model\)/);
  }
  assert.match(citations, /<div data-viz-view="0">/);
  assert.match(figure, /<svg class="viz-figure__svg"/);
  assert.equal((figure.match(/data-viz-toggle-btn=/g) || []).length, 2);
  const md = readFileSync(join(dir, 'index.md'), 'utf8');
  assert.doesNotMatch(md, /viz-bars|viz-figure/);
  assert.match(md, /\| voyage-4-large \| Embedding model \| 0\.852 \| 0\.820 \|/);
});

test('the view toggle is a drawing affordance, not data', () => {
  // The Markdown output carries the CSV, which already holds every view's
  // columns, so a toggle there would be buttons with nothing to toggle.
  const md = getFixtureMarkdown();
  assert.doesNotMatch(md, /viz-toggle|data-viz-view/, 'no toggle markup in Markdown output');
  assert.match(md, /\| engine \| config \| recall_at_10 \| throughput_qps \|/,
    'Markdown must carry every view column');
});

test('shortcodes preserve content without HTML widgets or syntax highlighting in Markdown', () => {
  const read = (path) => readFileSync(join(buildSite(), path), 'utf8');
  const page = (path) => read(join(path, 'index.md'));

  // Authored HTML and code examples are allowed. Check for generated markup only.
  const leaks = everyBuiltMarkdownFile().filter((file) =>
    /data-shortcode="|<pre [^>]*class="chroma"|<figure class="(?:snr|sef)-figure"/.test(readFileSync(file, 'utf8')));
  assert.deepEqual(leaks, []);

  const md = getFixtureMarkdown();
  assert.ok(md.includes('### Example input\n\nKeep the comparison literal.\n\n```text\nx < y && y > z\n```'));
  assert.ok(md.includes('### Next step\n\nSee [the guide](https://qdrant.tech/documentation/index.md).'));
  assert.equal(read('blog/viz-fixtures.md'), md);
  assert.match(getFixtureHtml(), /class="chroma"/);
  assert.match(md, /^Day 7$/m);
  assert.ok(md.includes('### Lesson\n\n- First topic\n\n[Get Started](https://qdrant.tech/course/index.md)'));
  assert.ok(md.includes('![See the article.](/articles_data/minicoil/models_evolution.png)\n\nSee [the article](https://qdrant.tech/articles/minicoil/index.md).'));
  assert.ok(md.includes('[Watch on YouTube](https://www.youtube.com/watch?v=lJ7mkvHETfg)'));
  assert.ok(md.includes('> Line one.\n> Line two.\n>\n> [Author](https://example.com/), Engineer, Example'));

  const diagrams = page('articles/modern-sparse-neural-retrieval');
  assert.match(diagrams, /Qdrant → 2 42/);
  assert.ok(diagrams.includes('tf(t, d)) / (k₁'));
});
