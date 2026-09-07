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

// The chat app signs in with a Google popup. Without an explicit COOP the
// document is `unsafe-none`, and Chrome then reports "Cross-Origin-Opener-
// Policy policy would block the window.closed call" every time the Firebase
// SDK polls the popup, because Google's own sign-in page is `same-origin`.
// Declaring that we allow popups keeps the opener relationship we actually
// rely on and silences the report. It is scoped to /chat so the landing
// pages keep whatever the platform serves.
export function chatResponse(response) {
  const headers = new Headers(response.headers);
  headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return env.ASSETS.fetch(request);
    const response = await serveWithAppShell(request, env, {
      isReserved: (p) => !isChatPath(p),
      shellPath: '/chat/index.html',
    });
    return isChatPath(url.pathname) ? chatResponse(response) : response;
  },
};
