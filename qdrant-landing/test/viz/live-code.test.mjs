import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const script = readFileSync(new URL('../../themes/qdrant-2024/assets/shortcodes/live-code/live-code.js', import.meta.url), 'utf8');

function mount() {
  const dom = new JSDOM(`<qdrant-live-code hidden><div><button class="copy-code"></button><pre><code><span class="line">    radius=<span class="mi">5_000</span>,  # meters
</span><span class="line">    <span class="n">stock</span>,
</span><span class="line">decay = models.<span class="n">Gauss</span>(<span class="n">gauss</span>=params)</span></code></pre></div></qdrant-live-code>`, { runScripts: 'outside-only' });
  dom.window.eval(script);
  const editor = dom.window.document.querySelector('qdrant-live-code');
  const previews = [];
  editor.configure({
    radius: { label: 'Radius', min: 1000, max: 20000 },
    stock: { label: 'Stock', optional: true },
    decay: { label: 'Decay', options: { Gauss: 'gauss', Exp: 'exp' }, linked: true },
  }, values => previews.push(values));
  const find = selector => editor.querySelector(selector);
  return { editor, find, previews, copy: () => find('pre').textContent };
}

test('controls update the preview and copyable Python together', () => {
  const { editor, find, previews, copy } = mount();
  const original = copy();
  editor.set({ radius: 12000 });
  find('[type=checkbox]').click();
  find('select').value = 'Exp';
  find('select').onchange();
  assert.equal(copy(), '    radius=12_000,  # meters\ndecay = models.Exp(exp=params)');
  assert.deepEqual({ ...previews.at(-1) }, { radius: 12000, stock: false, decay: 'Exp' });
  find('.live-code__bar button').click();
  assert.equal(copy(), original);
  assert.equal(find('[type=checkbox]').checked, true);
});

test('unsupported source stays copyable without changing the preview', () => {
  const { editor, find, previews, copy } = mount();
  find('[aria-expanded]').click();
  const source = find('textarea');
  const valid = source.value.replace('5_000', '7000').replace('    stock,\n', '');
  source.value = valid + '\nprint(stock)';
  source.oninput();
  editor.set({ radius: 10000 });
  assert.equal(copy(), valid + '\nprint(stock)');
  assert.equal(previews.at(-1).radius, 5000);
  assert.equal(find('.copy-code').disabled, false);
  source.value = valid;
  source.oninput();
  find('[aria-expanded]').click();
  assert.equal(previews.at(-1).radius, 7000);
  assert.equal(previews.at(-1).stock, false);
  assert.equal(find('input').value, '7_000');
});

test('invalid input leaves the preview unchanged and blocks copying until corrected', () => {
  const { find, previews } = mount();
  const input = find('input');
  input.value = '50000';
  input.oninput();
  assert.equal(previews.at(-1).radius, 5000);
  assert.equal(find('.copy-code').disabled, true);
  input.value = '2000';
  input.oninput();
  assert.equal(previews.at(-1).radius, 2000);
  assert.equal(find('.copy-code').disabled, false);
});
