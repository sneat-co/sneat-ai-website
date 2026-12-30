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

test('the default OG image is built and is 1200x630', () => {
  const ogUrl = new URL('og/default.jpg', dist);
  assert.ok(existsSync(ogUrl), 'dist/og/default.jpg missing — run pnpm build:site first');
  const buf = readFileSync(ogUrl);
  // JPEG: walk the segments to the frame header (SOF0-SOF2), which holds
  // height then width, both big-endian uint16.
  let at = 2;
  while (buf[at + 1] < 0xc0 || buf[at + 1] > 0xc2) at += 2 + buf.readUInt16BE(at + 2);
  const height = buf.readUInt16BE(at + 5);
  const width = buf.readUInt16BE(at + 7);
  assert.equal(width, 1200);
  assert.equal(height, 630);
});

test('the hero photograph is built at both widths in both formats, each under 350 KB', () => {
  const publicDir = new URL('../public/img/', import.meta.url);
  const files = ['hero-desk.jpg', 'hero-desk.webp', 'hero-desk@800.jpg', 'hero-desk@800.webp'];
  const MAX = 350 * 1024;
  for (const f of files) {
    const url = new URL(f, publicDir);
    assert.ok(existsSync(url), `public/img/${f} missing — run pnpm img:hero`);
    const bytes = readFileSync(url).length;
    assert.ok(bytes > 0, `public/img/${f} is empty`);
    assert.ok(bytes < MAX, `public/img/${f} is ${(bytes / 1024).toFixed(1)} KB, over the 350 KB budget`);
    // The same file must reach the built site, since that is what the page loads.
    assert.ok(existsSync(new URL(`img/${f}`, dist)), `dist/img/${f} missing — run pnpm build:site first`);
  }
});
