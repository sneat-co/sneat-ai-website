import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');
const exists = (p) => existsSync(fileURLToPath(new URL(p, import.meta.url)));

// wrangler.jsonc carries // comments; strip whole-line comments before parsing.
const config = JSON.parse(read('../wrangler.jsonc').replace(/^\s*\/\/.*$/gm, ''));

test('site is assets-only: no Worker script, no worker-first routing', () => {
  assert.equal(config.main, undefined);
  assert.equal(config.assets.run_worker_first, undefined);
  assert.equal(config.assets.binding, undefined);
  assert.equal(config.assets.directory, './dist');
  assert.equal(config.assets.not_found_handling, '404-page');
  assert.equal(exists('../worker.js'), false);
  assert.deepEqual(config.routes, [{ pattern: 'sneat.ai', custom_domain: true }]);
});

test('chat paths allow the Google sign-in popup to keep its opener; landing is untouched', () => {
  const headers = read('../public/_headers');
  const rules = {};
  let current;
  for (const line of headers.split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    if (/^\s/.test(line)) rules[current].push(line.trim());
    else rules[(current = line.trim())] = [];
  }
  for (const p of ['/chat', '/chat/*']) {
    assert.deepEqual(rules[p], ['Cross-Origin-Opener-Policy: same-origin-allow-popups'], p);
  }
  assert.equal(Object.keys(rules).some((p) => p === '/*' || p === '/'), false);
});
