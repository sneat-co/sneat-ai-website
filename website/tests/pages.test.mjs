import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MOMENTS } from '../src/data/moments.ts';
const dist = new URL('../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');

test('home renders the eight sections in the specified order and the primary CTA goes to /chat', () => {
  const html = read('index.html');
  const ids = ['hero', 'ways-in', 'graph', 'journey', 'apps', 'trust', 'developers', 'agents'];
  const positions = ids.map((id) => html.indexOf(`id="${id}"`));
  for (const [i, pos] of positions.entries()) assert.ok(pos >= 0, `section ${ids[i]} missing`);
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.match(html, /href="\/chat"[^>]*>Open Sneat Chat/);
  assert.doesNotMatch(html, /revolutionary|best-in-class|magic/i);
});

test('tailored landings render, and the families page opens with the relationship graph moment', () => {
  for (const p of ['for-families', 'for-work', 'for-developers']) {
    const html = read(`${p}/index.html`);
    assert.match(html, /class="moments"/, `${p} lacks the moments grid`);
    assert.match(html, /id="modules"/, `${p} lacks the module list`);
  }
  const fam = read('for-families/index.html');
  const first = MOMENTS.filter((m) => m.audience === 'families')[0];
  assert.ok(fam.indexOf(first.title) < fam.indexOf(MOMENTS.filter((m) => m.audience === 'families')[1].title));
  const dev = read('for-developers/index.html');
  assert.match(dev, /Typed actions/);
  assert.match(dev, /sneat convo actions --json/);
});
