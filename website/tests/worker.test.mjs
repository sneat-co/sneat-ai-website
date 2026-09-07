import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { isChatPath } from '../worker.js';

const req = (p, method = 'GET') => new Request(`https://sneat.ai${p}`, { method });
const landing = '<html><title>Sneat AI</title></html>';
const shell = '<html><base href="/chat/"><app-root></app-root></html>';
const env = { ASSETS: { fetch(input) {
  const p = new URL(input.url).pathname;
  if (p === '/chat/index.html' || p === '/chat/') return new Response(shell, { status: 200 });
  if (['/', '/for-families/', '/skills/wb/', '/robots.txt', '/llms.txt'].includes(p)) return new Response(landing, { status: 200 });
  return new Response('not found', { status: 404 });
} } };

test('isChatPath only matches /chat and its subtree', () => {
  for (const p of ['/chat', '/chat/', '/chat/anything/deeper']) assert.equal(isChatPath(p), true, p);
  for (const p of ['/', '/chatter', '/for-families/', '/skills/wb/']) assert.equal(isChatPath(p), false, p);
});

test('landing routes resolve to landing assets; chat deep links get the app shell; other misses 404', async () => {
  for (const p of ['/', '/for-families/', '/skills/wb/', '/robots.txt', '/llms.txt']) {
    const r = await worker.fetch(req(p), env); assert.equal(r.status, 200); assert.match(await r.text(), /Sneat AI/);
  }
  for (const p of ['/chat', '/chat/anything']) {
    const r = await worker.fetch(req(p), env); assert.equal(r.status, 200); assert.match(await r.text(), /<app-root>/);
  }
  assert.equal((await worker.fetch(req('/nope/'), env)).status, 404);
  assert.equal((await worker.fetch(req('/chat/x', 'POST'), env)).status, 404);
});

test('chat responses allow the Google sign-in popup to keep its opener', async () => {
  for (const p of ['/chat', '/chat/', '/chat/anything']) {
    const r = await worker.fetch(req(p), env);
    assert.equal(r.headers.get('cross-origin-opener-policy'), 'same-origin-allow-popups', p);
  }
  // The landing pages are untouched by the chat-only policy.
  for (const p of ['/', '/skills/wb/']) {
    const r = await worker.fetch(req(p), env);
    assert.equal(r.headers.get('cross-origin-opener-policy'), null, p);
  }
});
