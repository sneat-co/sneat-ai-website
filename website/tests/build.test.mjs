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
  const ogUrl = new URL('og/default.png', dist);
  assert.ok(existsSync(ogUrl), 'dist/og/default.png missing — run pnpm build:site first');
  const buf = readFileSync(ogUrl);
  // PNG IHDR chunk: bytes 0-7 signature, 8-11 chunk length, 12-15 "IHDR",
  // 16-19 width, 20-23 height (both big-endian uint32).
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  assert.equal(width, 1200);
  assert.equal(height, 630);
});

test('CLI direct installers are published in static output', () => {
  for (const script of ['install.sh', 'install.ps1', 'install/get-cli', 'install/get-cli.ps1']) {
    assert.ok(existsSync(new URL(script, dist)), `dist/${script} missing`);
  }
});
