import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const generate = resolve('scripts/viz/generate-charts.mjs');
const astra = 'coding-agent-retriever/ndcg';
const other = 'universal-io/endpoints';
const viz = id => `assets/viz/${id}`;

function fixture(t, ids) {
  const dir = mkdtempSync(join(tmpdir(), 'viz-compact-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const files = ['data/viz.json', ...ids.flatMap(id => ['json', 'csv'].map(ext => `${viz(id)}.${ext}`))];
  for (const file of files) {
    const dest = join(dir, file);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(file, dest);
  }
  return dir;
}

function run(dir, id) {
  execFileSync(process.execPath, [generate, id], { cwd: dir, stdio: 'pipe' });
}

test('compact artifacts are reproducible and leave the desktop SVG byte-identical', t => {
  const dir = fixture(t, [astra]);
  run(dir, astra);
  for (const ext of ['svg', 'compact.html']) {
    const file = `${viz(astra)}.${ext}`;
    assert.equal(readFileSync(join(dir, file), 'utf8'), readFileSync(file, 'utf8'));
  }
});

test('another horizontal chart can opt in and keep its original views and formatted units', t => {
  const dir = fixture(t, [other]);
  const config = join(dir, `${viz(other)}.json`);
  const spec = JSON.parse(readFileSync(config, 'utf8'));
  writeFileSync(config, JSON.stringify({ ...spec, compactBars: true }));
  run(dir, other);
  const svg = `${viz(other)}.svg`;
  const html = readFileSync(join(dir, `${viz(other)}.compact.html`), 'utf8');
  assert.equal(readFileSync(join(dir, svg), 'utf8'), readFileSync(svg, 'utf8'));
  assert.equal((html.match(/data-viz-view=/g) || []).length, spec.views.length);
  assert.match(html, /viz-bars__value">[\d.,]+ MB\/s<\/strong>/);
  assert.match(html, /viz-bars__value">[\d.,]+ µs<\/strong>/);
});
