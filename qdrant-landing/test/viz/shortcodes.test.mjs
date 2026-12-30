import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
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

test('interactive tutorial setup and editable examples form one ordered script in Markdown', () => {
  const path = 'documentation/tutorials-search-engineering/ecommerce-search';
  const dir = join(buildSite(), path);
  const md = readFileSync(join(dir, 'index.md'), 'utf8');
  const doc = new JSDOM(readFileSync(join(dir, 'index.html'), 'utf8')).window.document;
  const article = doc.querySelector('.docs-tutorial .im-body');
  const tabs = [...article.querySelectorAll('[role="tab"]')].map(tab => tab.textContent.trim());
  assert.deepEqual(tabs, ['Browser', 'Coding agent', 'Qdrant Cloud', 'Local Qdrant']);
  assert.doesNotMatch(md, /\*\*(Browser|Coding agent):\*\*|Copy as Markdown|hl_lines/);
  assert.match(md, /\*\*Qdrant Cloud:\*\*[\s\S]*\*\*Local Qdrant:\*\*[\s\S]*### Run the tutorial/);
  assert.doesNotMatch(article.textContent, /The nine Python blocks/);
  const agent = article.querySelectorAll('[role="tabpanel"]')[1];
  const prompt = agent.querySelector('.prompt pre').textContent;
  assert.ok(prompt.includes(`https://qdrant.tech/${path}/index.md`));
  assert.ok(!md.includes(prompt.trim().split('\n')[0]), 'the copied prompt must stay out of Markdown');
  assert.match(agent.textContent, /Copy as Markdown/);

  // Cloud and local repeat setup in their tabs. Each island has a no-JS copy too.
  const blocks = [...md.matchAll(/^```python\n([\s\S]*?)^```/gm)].map(match => match[1].trim());
  const code = [...article.querySelectorAll('code.language-python')];
  const defaults = code.filter(el => !el.closest('.island__snippet')).map(el => el.textContent.trim());
  assert.equal(blocks.length, 9);
  assert.deepEqual(defaults, [blocks[0], ...blocks]);
  const examples = [...article.querySelectorAll('.island__mount code.language-python')];
  assert.ok(examples.length > 0);
  for (const example of examples) {
    const fallback = example.closest('.island').querySelector('.island__snippet code');
    assert.equal(fallback?.textContent, example.textContent);
  }
});

test('interactive tutorial assets stay off ordinary docs and older tutorials', () => {
  const docs = join(buildSite(), 'documentation');
  const html = path => readFileSync(join(docs, path, 'index.html'), 'utf8');
  const tutorial = html('tutorials-search-engineering/ecommerce-search');
  assert.match(tutorial, /docs\/js\/interactive-tutorial\./);
  assert.match(tutorial, /docs\/css\/interactive-tutorial\./);
  assert.match(tutorial, /shortcodes\/live-code\//);
  for (const path of ['search/filtering', 'tutorials-search-engineering/ann-recall', 'tutorials-search-engineering/geo-search']) {
    const page = html(path);
    assert.match(page, /<article class="(?:documentation-article|im-body)"/);
    assert.doesNotMatch(page, /docs-tutorial|interactive-tutorial\.|shortcodes\/live-code\//);
  }
});
