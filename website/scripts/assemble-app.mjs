import { access, cp } from 'node:fs/promises';
const browser = '../chat/dist/chat/browser';
try { await access(`${browser}/index.html`); } catch { throw new Error(`Chat build not found at ${browser}/index.html — run pnpm --dir ../chat build first.`); }
await cp(browser, './dist/chat', { recursive: true, force: true });
console.log('Assembled Sneat Chat into dist/chat/.');
