import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { csvParse } from 'd3-dsv';
import { join } from 'node:path';
import { buildSite } from './helpers.mjs';
const fixture = ext => readFileSync(join(buildSite(), 'blog/viz-typography-fixture', `index.${ext}`), 'utf8');

test('opt-in chart dimensions preserve both data views and reserve the stacked legend', () => {
  const doc = new JSDOM(fixture('html')).window.document;
  const svg = doc.querySelector('[aria-labelledby="viz-cap-fixtures-readable"]');
  assert.equal(svg.getAttribute('viewBox'), '0 0 640 680');
  const spec = JSON.parse(readFileSync('assets/viz/fixtures/readable.json', 'utf8'));
  const rows = csvParse(readFileSync('assets/viz/fixtures/readable.csv', 'utf8'));
  const views = [...svg.querySelectorAll('[data-viz-view]')];
  assert.equal(views.length, 2);
  for (const [i, view] of views.entries()) {
    const actual = [...view.querySelectorAll('[data-viz-rows]')]
      .flatMap(zone => JSON.parse(zone.getAttribute('data-viz-rows')).map(row => Number(row.v)));
    assert.deepEqual(actual, rows.map(row => Number(row[spec.views[i].y])));
    const legend = [...view.querySelectorAll('g[transform]')].filter(g => g.querySelector('text')?.textContent.startsWith('Method'));
    assert.equal(legend.length, 3);
    for (const item of legend) {
      const [, y] = item.getAttribute('transform').match(/translate\([^,]+,([\d.]+)\)/);
      assert.ok(Number(y) + 22 < 680, 'legend must fit inside the outer viewBox');
    }
  }
  const markdown = fixture('md');
  assert.match(markdown, /\| p99 \| Method with a longer label \| 90 \| 9 \|/);
  assert.match(markdown, /Illustrative per-item times range from 2 to 9 ms/);
});

import { existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

test('invalid opt-in geometry fails generation rather than shipping clipped layouts', () => {
  const dir = mkdtempSync(join(tmpdir(), 'viz-invalid-'));
  try {
    mkdirSync(join(dir, 'assets/viz'), { recursive: true });
    mkdirSync(join(dir, 'data'));
    writeFileSync(join(dir, 'data/viz.json'), readFileSync('data/viz.json'));
    writeFileSync(join(dir, 'assets/viz/example.csv'), readFileSync('assets/viz/fixtures/readable.csv'));
    const source = JSON.parse(readFileSync('assets/viz/fixtures/readable.json', 'utf8'));
    const cases = [
      [{ width: 12.5 }, /width must be an integer/],
      [{ legendRoom: 30 }, /needs legendRoom/],
      [{ height: 200 }, /needs height/],
      [{ kind: 'lines-facet' }, /supported only for grouped-columns/],
      [{ views: [{ ...source.views[0], width: 400 }] }, /must be top-level/],
      [{ textScale: '1.4' }, /textScale must be a number/],
      [{ textScale: 0 }, /textScale must be a number/],
      [{ textScale: 3 }, /textScale must be a number/],
      [{ legendLayout: 'horizontal' }, /legendLayout must be/],
      [{ mobileFit: false }, /mobileFit must be true/],
      [{ mobile: 'fit' }, /mobile must be "scroll"/],
      [{ mobile: { width: 721 } }, /mobile.width must be an integer/],
      [{ mobile: { width: 640, height: 0 } }, /mobile.height must be a positive integer/],
      [{ mobile: { width: 640, legendRoom: 0 } }, /mobile.legendRoom must be a positive integer/],
      [{ mobile: { width: 640, data: 'other.csv' } }, /mobile may change presentation/],
      [{ mobile: { width: 640, views: [] } }, /mobile may change presentation/],
      [{ mobile: { width: 640, textScale: 3 } }, /mobile textScale must be a number/],
      [{ mobile: { width: 640, groupLabels: [] } }, /mobile.groupLabels must map/],
      [{ mobile: { width: 640, seriesLabels: ['one', ''] } }, /mobile.seriesLabels must contain/],
      [{ kind: 'columns-2panel', readableType: undefined, mobile: { width: 640, textScale: 1.4 } }, /supported only for grouped-columns and lines-facet/],
      [{ valueLabels: false }, /valueLabels must be true/],
      [{ stacked: true, valueLabels: true }, /valueLabels must be true/],
      [{ groupLabels: [] }, /groupLabels must map/],
      [{ groupLabels: { p99: '' } }, /groupLabels must map/],
      [{ kind: 'scatter', readableType: undefined, groupLabels: { p99: 'tail' } }, /groupLabels must map/],
      [{ textScale: 1.4, views: [{ ...source.views[0], series: 'other' }] }, /must share/],
      [{ textScale: 1.4, views: [{ ...source.views[0], data: 'other.csv' }] }, /must share/],
      [{ views: [{ ...source.views[0], textScale: 1.4 }] }, /must be top-level/],
      [{ views: [{ ...source.views[0], mobileFit: true }] }, /must be top-level/],
      [{ views: [{ ...source.views[0], mobile: 'scroll' }] }, /must be top-level/],
      [{ views: [{ ...source.views[0], valueLabels: true }] }, /must be top-level/],
      [{ views: [{ ...source.views[0], groupLabels: { p99: 'tail' } }] }, /must be top-level/],
    ];
    for (const [patch, message] of cases) {
      writeFileSync(join(dir, 'assets/viz/example.json'), JSON.stringify({ ...source, ...patch }));
      assert.throws(() => execFileSync(process.execPath, [resolve('scripts/viz/generate-charts.mjs')], { cwd: dir, stdio: 'pipe' }), err => message.test(String(err.stderr)));
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('wide charts declare whether mobile fits or scrolls', () => {
  const specs = readdirSync('assets/viz', { recursive: true })
    .filter(path => path.endsWith('.json'))
    .map(path => [`assets/viz/${path}`, JSON.parse(readFileSync(`assets/viz/${path}`, 'utf8'))]);
  const missing = specs.filter(([, spec]) => (spec.width ?? 980) > 720 && !spec.mobile).map(([path]) => path);
  assert.deepEqual(missing, []);
});

test('mobile layout overrides emit a second SVG with the same data and views', () => {
  const dir = mkdtempSync(join(tmpdir(), 'viz-mobile-'));
  try {
    mkdirSync(join(dir, 'assets/viz'), { recursive: true });
    mkdirSync(join(dir, 'data'));
    writeFileSync(join(dir, 'data/viz.json'), readFileSync('data/viz.json'));
    writeFileSync(join(dir, 'assets/viz/example.csv'), readFileSync('assets/viz/fixtures/readable.csv'));
    const source = JSON.parse(readFileSync('assets/viz/fixtures/readable.json', 'utf8'));
    const run = () => execFileSync(process.execPath, [resolve('scripts/viz/generate-charts.mjs')], { cwd: dir, stdio: 'pipe' });

    writeFileSync(join(dir, 'assets/viz/example.json'), JSON.stringify({ ...source, width: 960, mobile: undefined }));
    assert.throws(run, err => /charts wider than 720 must set mobile/.test(String(err.stderr)));

    writeFileSync(join(dir, 'assets/viz/example.json'), JSON.stringify({ ...source, width: 960, mobile: 'scroll' }));
    run();
    assert.equal(existsSync(join(dir, 'assets/viz/example.svg')), true);
    assert.equal(existsSync(join(dir, 'assets/viz/example.mobile.svg')), false);

    writeFileSync(join(dir, 'assets/viz/example.json'), JSON.stringify({
      ...source,
      width: 960,
      mobile: { width: 640, textScale: 1.4, legendLayout: 'stacked', legendRoom: 180 },
    }));
    run();
    const desktop = readFileSync(join(dir, 'assets/viz/example.svg'), 'utf8');
    const mobile = readFileSync(join(dir, 'assets/viz/example.mobile.svg'), 'utf8');
    assert.equal((desktop.match(/data-viz-view=/g) || []).length, 2);
    assert.equal((mobile.match(/data-viz-view=/g) || []).length, 2);
    const dataRows = svg => [...svg.matchAll(/data-viz-rows="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(dataRows(mobile), dataRows(desktop));

    writeFileSync(join(dir, 'assets/viz/example.json'), JSON.stringify({ ...source, width: 960, mobile: 'scroll' }));
    run();
    assert.equal(existsSync(join(dir, 'assets/viz/example.mobile.svg')), false, 'scroll policy must remove a stale mobile SVG');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('positional chart IDs regenerate only the requested committed SVGs', () => {
  const dir = mkdtempSync(join(tmpdir(), 'viz-selected-'));
  try {
    mkdirSync(join(dir, 'assets/viz/fixtures'), { recursive: true });
    mkdirSync(join(dir, 'data'));
    writeFileSync(join(dir, 'data/viz.json'), readFileSync('data/viz.json'));
    for (const id of ['readable', 'flexible']) {
      for (const ext of ['json', 'csv']) {
        writeFileSync(join(dir, `assets/viz/fixtures/${id}.${ext}`), readFileSync(`assets/viz/fixtures/${id}.${ext}`));
      }
    }
    execFileSync(process.execPath, [resolve('scripts/viz/generate-charts.mjs'), 'fixtures/flexible'], { cwd: dir, stdio: 'pipe' });
    assert.equal(existsSync(join(dir, 'assets/viz/fixtures/flexible.svg')), true);
    assert.equal(existsSync(join(dir, 'assets/viz/fixtures/readable.svg')), false);
    assert.throws(
      () => execFileSync(process.execPath, [resolve('scripts/viz/generate-charts.mjs'), 'fixtures/missing'], { cwd: dir, stdio: 'pipe' }),
      err => /unknown chart id fixtures\/missing/.test(String(err.stderr)),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
