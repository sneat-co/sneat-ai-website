// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Single-locale (English) site with flat routes. `/chat` is served by the
// root-mounted Angular app (see worker.js), so it is excluded from the sitemap.
const SITE_URL = 'https://sneat.ai';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !page.includes('/chat') })],
});
