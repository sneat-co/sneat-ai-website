import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');

test('astro build produced the home and 404 pages', () => {
  assert.ok(existsSync(new URL('index.html', dist)), 'dist/index.html missing — run pnpm build:site first');
  assert.match(read('index.html'), /Sneat AI/);
  assert.ok(existsSync(new URL('404.html', dist)));
});
