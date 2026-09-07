import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
