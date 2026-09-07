import { createSmoke } from '@sneat/astro/scripts/smoke.mjs';

const base = process.argv[2] || 'https://sneat.ai';
const s = createSmoke(base);

// The same route list as before, plus a content check per landing page so a
// blank shell or a half-broken build doesn't read as a pass.
const routes = [
  { path: '/', contains: 'It asks before it acts' },
  { path: '/for-families/', contains: 'kid&#39;s friend' },
  { path: '/for-work/' },
  { path: '/for-developers/' },
  { path: '/skills/', contains: 'Thin skills' },
  { path: '/skills/sneat/' },
  { path: '/agents/' },
  { path: '/trust/', contains: 'never reads or writes the datastore' },
  { path: '/roadmap/', contains: 'What is live' },
  { path: '/llms.txt', contains: '# Sneat AI' },
  { path: '/llms-full.txt' },
  { path: '/chat/', contains: '<app-root' },
  { path: '/chat/deep/link', contains: '<app-root' },
];

// createSmoke retries nothing itself (each assertion fetches once) while the
// old script polled up to 10 times over 30s for the origin to come up right
// after a deploy. Keep that retry loop, driven through expectStatus so a
// fresh deploy that is still propagating doesn't fail the whole run.
async function waitForStatus(path, code = 200, attempts = 10, delayMs = 3000) {
  for (let i = 0; i < attempts; i++) {
    const { status } = await s.fetchPath(path);
    if (status === code) return true;
    if (i < attempts - 1) await new Promise((r) => setTimeout(r, delayMs));
  }
  return false;
}

for (const r of routes) await waitForStatus(r.path);

for (const r of routes) {
  await s.expectStatus(r.path, 200);
  if (r.contains) await s.expectContains(r.path, r.contains);
}

s.done();
