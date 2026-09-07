// Edge router for sneat.ai: static landing first; under /chat an asset miss
// gets the Angular shell (dist/chat/index.html) so deep links load; every
// other reserved miss serves the branded dist/404.html (not_found_handling:
// "404-page"). serveWithAppShell branches on response status 404 regardless
// of body, so /chat/* deep links still get the shell ahead of that fallback.
import { serveWithAppShell } from '@sneat/astro/scripts/worker.mjs';

export function isChatPath(pathname) {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return p === '/chat' || p.startsWith('/chat/');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return env.ASSETS.fetch(request);
    return serveWithAppShell(request, env, { isReserved: (p) => !isChatPath(p), shellPath: '/chat/index.html' });
  },
};
