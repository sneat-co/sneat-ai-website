---
format: https://specscore.org/plan-specification
status: Implemented
---
# Plan: sneat.ai vision website and Sneat Chat mockup

**Status:** Implemented
**Reconciled:** 2026-09-07
**Source Feature:** sneat-ai-website
**Date:** 2026-09-07
**Owner:** alex
**Supersedes:** —

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the private `sneat-co/sneat-ai-website` repository as a deployable Astro landing for `sneat.ai` with tailored landings, a data-driven skills/agents/roadmap layer, machine-readable `llms.txt` surfaces, and an Angular + PrimeNG mockup of Sneat Chat served at `/chat` from the same Cloudflare Worker.

**Architecture:** One pnpm workspace with two packages. `website/` is an Astro 7 site on the `@sneat/astro` chrome and token contract; every capability, skill, agent, app, moment and hero variant lives in `website/src/data/*.ts` and every page renders from that data. `chat/` is an Angular 22 standalone app with PrimeNG 22 (Aura preset) and static mock data, built with base href `/chat/` and copied into `website/dist/chat/`; `website/worker.js` serves landing assets first and falls back to `/chat/index.html` only under `/chat`.

**Tech Stack:** Node 24, pnpm 11.20.0, Astro ^7.0.0, `@sneat/astro` ^0.3.0, `@astrojs/sitemap` ^3.7.3, Fontsource variable fonts, Angular 22.1.x, PrimeNG 22.1.0, `@primeuix/themes` ^3.0.0, `primeicons` ^8.0.0, TypeScript 6.0.3, wrangler ^4, Node's built-in `node --test` for website tests, Angular's `@angular/build:unit-test` (vitest) for chat tests, GitHub Actions with `sneat-co/cicd/.github/workflows/cf-deploy.yml@main`.

## Global Constraints

- Repository: `sneat-co/sneat-ai-website` (private). Work in the WB worktree `.worktrees/sneat-ai-website-bootstrap`, never the canonical clone.
- Package manager pinned: `"packageManager": "pnpm@11.20.0"`. Never pnpm 11.12.0.
- Astro `^7.0.0`; `@sneat/astro` `^0.3.0`; `trailingSlash: 'always'`; `build: { format: 'directory' }`; site `https://sneat.ai`.
- Angular `22.1.3` core with `@angular/cli` `22.1.5`; PrimeNG `22.1.0`; `@primeuix/themes` `^3.0.0`; `primeicons` `^8.0.0`; TypeScript `6.0.3`; zoneless (`provideZonelessChangeDetection()`); PrimeNG **styled** mode with the Aura preset, never `unstyled: true`.
- Brand copy: never a bare "Sneat". Write "Sneat AI", "Sneat.app", "Sneat.work", "Sneat.club", "Sneat.money", "Sneat Chat", "the Sneat ecosystem". Product canon: Debtus, Splitus, Budgetus, Contactius, Calendarius, Listus, Assetus, OpenVaultDB, SpecScore, SpecStudio, DataTug, WB, inGitDB, DALgo.
- Copy rules (spec "Copy and machine-readability"): plain declarative sentences; concrete verifiable claims; confident, never boastful; forbidden words anywhere in `website/src`: "revolutionary", "best-in-class", "magic". Vision copy is never presented as shipped: every capability shows its `Status`.
- Status vocabulary (exact): `live`, `beta`, `coming-soon`, `roadmap`, `vision`.
- All statuses, skills, agents, apps, moments and hero variants live only in `website/src/data/*.ts`. Pages never hard-code a status.
- Commit messages follow `type: subject` and end with `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.
- Each task ends with its tests passing and a commit on `sneat-ai-website-bootstrap`, pushed. Landing owner is the primary agent; implementers do not merge to `main`.
- Implementers of Tasks 3 to 7 load the `frontend-design:frontend-design` skill before writing CSS and keep the structure and copy specified here.

---

## Summary

Implements the `sneat-ai-website` Feature in ten tasks. Tasks 1 and 2 lay the workspace and the data layer everything renders from. Tasks 3 to 6 build the Astro pages. Task 7 adds the machine-readable surfaces. Tasks 8 and 9 build the Angular + PrimeNG chat mockup. Task 10 wires the worker, wrangler, CI and deploy smoke and flips the spec status.

## Approach

Data first, then pages, then the app, then the edge. The data layer (Task 2) is the contract: its tests pin unique ids, valid statuses and mandatory fields, and every later page test asserts against the same data so a status flip cannot drift between pages. The chat mockup is deliberately independent of the landing (own package, own tests) and is only joined at the assemble step.

## Tasks

### Task 1: Workspace and Astro scaffold

**Verifies:** sneat-ai-website#ac:root-page-order
**Depends-On:** —
**Status:** complete

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `.npmrc`, `.nvmrc`
- Create: `website/package.json`, `website/astro.config.mjs`, `website/tsconfig.json`
- Create: `website/src/config.ts`, `website/src/i18n/config.ts`, `website/src/data/site.ts`
- Create: `website/src/styles/tokens.css`, `website/src/styles/global.css`
- Create: `website/src/layouts/BaseLayout.astro`
- Create: `website/src/pages/index.astro`, `website/src/pages/404.astro`
- Create: `website/public/favicon.svg`, `website/public/robots.txt`
- Test: `website/tests/build.test.mjs`

**Interfaces:**
- Produces: `SITE` constant (`website/src/config.ts`), `i18n` (`website/src/i18n/config.ts`), `getSite()` / `getChrome()` (`website/src/data/site.ts`), `BaseLayout` with props `{ title, description?, transparentNav?, noindex?, ogImage?, jsonld? }`.

- [ ] **Step 1: Root workspace files**

`package.json`:
```json
{
  "name": "sneat-ai-website",
  "private": true,
  "version": "0.1.0",
  "packageManager": "pnpm@11.20.0",
  "engines": { "node": ">=24" },
  "scripts": {
    "build": "pnpm --filter sneat-ai-landing build",
    "test": "pnpm -r test"
  }
}
```

`pnpm-workspace.yaml`:
```yaml
packages:
  - website
  - chat
```

`.npmrc`:
```
engine-strict=true
```

`.nvmrc`:
```
24
```

- [ ] **Step 2: website package**

`website/package.json`:
```json
{
  "name": "sneat-ai-landing",
  "type": "module",
  "version": "0.1.0",
  "private": true,
  "description": "sneat.ai — the AI front door of the Sneat ecosystem.",
  "scripts": {
    "dev": "astro dev",
    "check": "astro check",
    "build:site": "astro check && astro build",
    "build": "pnpm --dir ../chat build && astro check && astro build && node scripts/assemble-app.mjs",
    "preview": "astro preview",
    "test": "node --test tests/",
    "deploy": "pnpm build && wrangler deploy",
    "deploy:preview": "pnpm build && wrangler versions upload"
  },
  "dependencies": {
    "@astrojs/sitemap": "^3.7.3",
    "@fontsource-variable/inter": "^5.2.6",
    "@fontsource-variable/manrope": "^5.2.6",
    "@fontsource-variable/jetbrains-mono": "^5.2.6",
    "@sneat/astro": "^0.3.0",
    "astro": "^7.0.0"
  },
  "devDependencies": {
    "@astrojs/check": "^0.9.4",
    "typescript": "6.0.3",
    "wrangler": "^4.0.0"
  }
}
```

`website/astro.config.mjs`:
```js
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
```

`website/tsconfig.json`:
```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true
  },
  "include": [".astro/types.d.ts", "src/**/*"],
  "exclude": ["dist"]
}
```

- [ ] **Step 3: Site constants, i18n, chrome**

`website/src/config.ts`:
```ts
/** Canonical site constants for sneat.ai. Copy lives in src/data; identity lives here. */
export const SITE = {
  name: 'Sneat AI',
  brand: 'Sneat',
  tld: '.ai',
  domain: 'sneat.ai',
  url: 'https://sneat.ai',
  description:
    'Sneat AI connects the AI agent you already use to your family, your work and your code. It acts only through typed, confirmable actions and never touches your data on its own.',
  companyUrl: 'https://sneat.co',
  chatHref: '/chat',
  githubSkills: 'https://github.com/sneat-co/sneat-ai',
  cliRepo: 'https://github.com/sneat-co/sneat-cli',
  cliInstall: 'brew install --cask sneat-co/tap/sneat',
  pluginMarketplace: '/plugin marketplace add sneat-co/sneat-ai',
  pluginInstall: '/plugin install sneat@sneat-ai',
  gaId: null as string | null,
} as const;
```

`website/src/i18n/config.ts` (copy of the sneat.dev flat-route override):
```ts
import { createI18n, type Lang as SharedLang } from '@sneat/astro/i18n';

export type LangCode = 'en';
export type Lang = SharedLang;
export const DEFAULT_LOCALE: LangCode = 'en';

const base = createI18n({
  defaultLocale: DEFAULT_LOCALE,
  langs: [{ code: 'en', label: 'English', short: 'EN', tag: 'en', ogLocale: 'en_GB' }],
});

// Flat, unprefixed routes: this single-locale site owns every route.
export const i18n: typeof base = {
  ...base,
  localeHref: (_code, route = '/') => (route.startsWith('/') ? route : `/${route}`),
  routeFromPath: (path) => path,
  localeFromPath: () => DEFAULT_LOCALE,
};
export const { langs, localeHref, routeFromPath, localeParams, ogImageFor } = i18n;
```

`website/src/data/site.ts`:
```ts
import type { SiteMeta, SiteChrome } from '@sneat/astro/config';
import { SITE } from '../config.ts';

export function getSite(): SiteMeta {
  return {
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    companyUrl: SITE.companyUrl,
    gaMeasurementId: SITE.gaId,
    favicon: '/favicon.svg',
    themeColor: '#0f766e',
    ogImageDefault: '/og/default.png',
    appRoutes: ['/chat'],
  };
}

export function getChrome(): SiteChrome {
  return {
    brand: SITE.brand,
    tld: SITE.tld,
    nav: [
      { href: '/for-families/', label: 'Families' },
      { href: '/for-work/', label: 'Work' },
      { href: '/for-developers/', label: 'Developers' },
      { href: '/skills/', label: 'Skills' },
      { href: '/trust/', label: 'Trust' },
    ],
    cta: { href: SITE.chatHref, label: 'Open Sneat Chat', labelShort: 'Chat' },
    footer: {
      tagline: 'One AI across your family, your work and your code. It asks before it acts.',
      groups: [
        {
          title: 'Sneat AI',
          links: [
            { href: '/for-families/', label: 'For families' },
            { href: '/for-work/', label: 'For work' },
            { href: '/for-developers/', label: 'For developers' },
            { href: '/agents/', label: 'Agents' },
            { href: '/roadmap/', label: 'Roadmap' },
          ],
        },
        {
          title: 'Skills',
          links: [
            { href: '/skills/sneat/', label: 'Sneat skill' },
            { href: '/skills/wb/', label: 'WB skills' },
            { href: '/skills/specscore/', label: 'SpecScore skills' },
            { href: '/skills/datatug/', label: 'DataTug skill' },
            { href: SITE.githubSkills, label: 'GitHub', external: true },
          ],
        },
        {
          title: 'Trust',
          links: [
            { href: '/trust/', label: 'How it stays safe' },
            { href: '/llms.txt', label: 'llms.txt' },
            { href: 'https://sneat.dev', label: 'Sneat.dev', external: true },
            { href: 'https://sneat.app', label: 'Sneat.app', external: true },
            { href: 'https://sneat.work', label: 'Sneat.work', external: true },
          ],
        },
      ],
      owner: 'Sneat Co.',
      ecosystemLabel: 'Part of the Sneat ecosystem',
    },
    a11y: { skipToContent: 'Skip to content', brandHome: 'Sneat AI home', primaryNav: 'Primary' },
  };
}
```

- [ ] **Step 4: Tokens, global CSS, layout**

`website/src/styles/tokens.css` (consumer teal accent, warm amber secondary; mapped onto the `@sneat/astro` contract):
```css
:root {
  --color-bg: #ffffff;
  --color-bg-2: #f6f9f8;
  --color-bg-3: #e9f1ef;
  --color-surface: #ffffff;
  --color-soft: #f2f7f6;
  --color-border: #dfe8e6;

  --color-text: #10201d;
  --color-text-muted: #47605b;
  --color-text-faint: #7b918c;

  --color-accent: #0f766e;
  --color-accent-strong: #0b5c56;
  --color-accent-soft: #d9f0ec;
  --color-accent-text: #ffffff;
  --color-danger: #c2410c;

  --warm: #d97706;
  --warm-soft: #fdf1dc;
  --ink-950: #07110f;
  --code-bg: #0c1a18;
  --code-fg: #e6f2ef;
  --code-border: #1f3532;

  --font-display: 'Manrope Variable', ui-sans-serif, system-ui, sans-serif;
  --font-sans: 'Inter Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
  --font-body: var(--font-sans);
  --font-mono: 'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace;

  --radius: 18px;
  --radius-sm: 10px;
  --radius-pill: 999px;
  --shadow: 0 24px 60px -28px rgba(16, 32, 29, 0.28);
  --shadow-sm: 0 2px 10px rgba(16, 32, 29, 0.08);
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);

  --maxw: 1160px;
  --container: min(1160px, calc(100vw - 44px));
  --container-narrow: min(760px, calc(100vw - 44px));
}
```

`website/src/styles/global.css`:
```css
@import './tokens.css';

html { scroll-behavior: smooth; }
body { font-family: var(--font-body); color: var(--color-text); background: var(--color-bg); }
h1, h2, h3 { font-family: var(--font-display); letter-spacing: -0.02em; line-height: 1.1; }
h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); }
h2 { font-size: clamp(1.7rem, 3.4vw, 2.4rem); }
h3 { font-size: 1.2rem; }
.container { width: var(--container); margin-inline: auto; }
.container-narrow { width: var(--container-narrow); margin-inline: auto; }
.section { padding-block: clamp(3rem, 8vw, 6rem); }
.eyebrow { font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-accent-strong); }
.section-head p { color: var(--color-text-muted); max-width: 60ch; }
.btn { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.8rem 1.2rem; border-radius: var(--radius-pill); font-weight: 600; text-decoration: none; transition: transform 0.2s var(--ease), background 0.2s var(--ease); }
.btn:hover { transform: translateY(-1px); }
.btn-primary { background: var(--color-accent); color: var(--color-accent-text); }
.btn-primary:hover { background: var(--color-accent-strong); }
.btn-secondary { background: var(--color-accent-soft); color: var(--color-accent-strong); }
.btn-ghost { color: var(--color-text-muted); }
code, pre { font-family: var(--font-mono); }
pre { background: var(--code-bg); color: var(--code-fg); border: 1px solid var(--code-border); border-radius: var(--radius-sm); padding: 1rem 1.2rem; overflow-x: auto; }
[data-reveal] { opacity: 0; transform: translateY(12px); transition: opacity 0.6s var(--ease), transform 0.6s var(--ease); }
[data-reveal].is-in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { [data-reveal] { opacity: 1; transform: none; transition: none; } }
```

`website/src/layouts/BaseLayout.astro`:
```astro
---
import '@fontsource-variable/manrope/index.css';
import '@fontsource-variable/inter/index.css';
import '@fontsource-variable/jetbrains-mono/index.css';
import '../styles/global.css';
import SneatBaseLayout from '@sneat/astro/layouts/BaseLayout.astro';
import { i18n } from '../i18n/config';
import { getSite, getChrome } from '../data/site';

interface Props {
  title: string;
  description?: string;
  transparentNav?: boolean;
  noindex?: boolean;
  ogImage?: string;
  jsonld?: Record<string, unknown>[];
}
const { title, description, transparentNav = false, noindex = false, ogImage, jsonld = [] } = Astro.props;
const site = getSite();
---

<SneatBaseLayout
  i18n={i18n}
  site={site}
  chrome={getChrome()}
  locale="en"
  title={title}
  description={description ?? site.description ?? ''}
  transparentNav={transparentNav}
  noindex={noindex}
  ogImage={ogImage}
  jsonld={jsonld}
  langSwitcher={false}
>
  <slot name="head" slot="head" />
  <slot />
  <slot name="scripts" slot="scripts" />
</SneatBaseLayout>
```

- [ ] **Step 5: Placeholder pages and public files**

`website/src/pages/index.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { SITE } from '../config';
---
<BaseLayout title={`${SITE.name} — the AI front door of the Sneat ecosystem`}>
  <main id="main" class="section"><div class="container"><h1>{SITE.name}</h1></div></main>
</BaseLayout>
```

`website/src/pages/404.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="Page not found — Sneat AI" noindex>
  <main id="main" class="section"><div class="container-narrow">
    <p class="eyebrow">404</p>
    <h1>That page is not here.</h1>
    <p><a class="btn btn-primary" href="/">Back to sneat.ai</a></p>
  </div></main>
</BaseLayout>
```

`website/public/favicon.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0f766e"/><circle cx="24" cy="26" r="7" fill="#fff"/><circle cx="42" cy="38" r="7" fill="#fde68a"/><path d="M28 30l10 4" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>
```

`website/public/robots.txt` (welcomes AI crawlers explicitly):
```
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: anthropic-ai
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /

Sitemap: https://sneat.ai/sitemap-index.xml
```

- [ ] **Step 6: Write the failing build test**

`website/tests/build.test.mjs`:
```js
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
```

- [ ] **Step 7: Install, build, run test**

Run from `website/`:
```bash
pnpm install && pnpm build:site && pnpm test
```
Expected: `astro check` reports 0 errors, build writes `dist/index.html`, test output `# pass 1`.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(website): astro scaffold on @sneat/astro with sneat.ai tokens

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 2: Data layer — capabilities, apps, skills, agents, moments, hero variants

**Verifies:** sneat-ai-website#ac:skills-hub-data, sneat-ai-website#ac:roadmap-status-consistency
**Depends-On:** 1
**Status:** complete

**Files:**
- Create: `website/src/data/capabilities.ts`, `website/src/data/apps.ts`, `website/src/data/skills.ts`, `website/src/data/agents.ts`, `website/src/data/moments.ts`, `website/src/data/hero.ts`, `website/src/data/channels.ts`
- Test: `website/tests/data.test.mjs`

**Interfaces:**
- Produces the types and constants below, imported by every page with the `.ts` extension (e.g. `import { SKILLS } from '../data/skills.ts'`).

- [ ] **Step 1: Write the failing data tests**

`website/tests/data.test.mjs`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPABILITIES, STATUSES, STATUS_LABEL, capabilityById } from '../src/data/capabilities.ts';
import { APPS, appById } from '../src/data/apps.ts';
import { SKILLS } from '../src/data/skills.ts';
import { AGENTS } from '../src/data/agents.ts';
import { MOMENTS } from '../src/data/moments.ts';
import { HERO_VARIANTS, HERO } from '../src/data/hero.ts';
import { CHANNELS } from '../src/data/channels.ts';

const unique = (xs) => new Set(xs).size === xs.length;
const FORBIDDEN = /revolutionary|best-in-class|magic/i;

test('statuses are the exact vocabulary and every status has a label', () => {
  assert.deepEqual(STATUSES, ['live', 'beta', 'coming-soon', 'roadmap', 'vision']);
  for (const s of STATUSES) assert.equal(typeof STATUS_LABEL[s], 'string');
});

test('capabilities have unique ids, known apps, valid statuses and channels', () => {
  assert.ok(CAPABILITIES.length >= 20);
  assert.ok(unique(CAPABILITIES.map((c) => c.id)));
  for (const c of CAPABILITIES) {
    assert.ok(appById(c.app), `unknown app ${c.app} on ${c.id}`);
    assert.ok(STATUSES.includes(c.status), `bad status on ${c.id}`);
    assert.ok(c.channels.length >= 1, `no channels on ${c.id}`);
    for (const ch of c.channels) assert.ok(CHANNELS.some((k) => k.id === ch), `unknown channel ${ch}`);
    assert.doesNotMatch(c.blurb, FORBIDDEN);
  }
  assert.equal(capabilityById('graph-relationship-queries').app, 'sneat-app');
});

test('every skill has an install snippet per listed agent, a status, and a SKILL.md source', () => {
  assert.ok(unique(SKILLS.map((s) => s.slug)));
  for (const s of SKILLS) {
    assert.ok(s.install.length >= 1, `${s.slug} has no install snippets`);
    for (const i of s.install) assert.ok(i.snippet.trim().length > 0);
    assert.ok(STATUSES.includes(s.status));
    assert.match(s.skillSource, /^https:\/\/github\.com\//);
    assert.ok(s.capabilities.every((id) => capabilityById(id)), `${s.slug} references unknown capability`);
  }
  assert.deepEqual(SKILLS.map((s) => s.slug), ['sneat', 'wb', 'specscore', 'datatug']);
});

test('agents reference known apps and capabilities and say what they never do alone', () => {
  assert.ok(unique(AGENTS.map((a) => a.slug)));
  for (const a of AGENTS) {
    assert.ok(a.neverAlone.length > 20, `${a.slug} must state what it never does on its own`);
    for (const app of a.apps) assert.ok(appById(app));
    for (const id of a.capabilities) assert.ok(capabilityById(id), `${a.slug} → ${id}`);
  }
});

test('moments cover three audiences and the families list starts with the relationship graph', () => {
  const fam = MOMENTS.filter((m) => m.audience === 'families');
  assert.ok(fam.length >= 5 && fam.length <= 7);
  assert.equal(fam[0].capability, 'graph-relationship-queries');
  assert.ok(MOMENTS.filter((m) => m.audience === 'work').length >= 5);
  assert.ok(MOMENTS.filter((m) => m.audience === 'developers').length >= 4);
  for (const m of MOMENTS) {
    assert.ok(capabilityById(m.capability), `${m.title} → ${m.capability}`);
    assert.ok(m.ask && m.feed && m.see);
  }
});

test('hero variant A is the default and every variant has three CTAs', () => {
  assert.equal(HERO.id, 'a');
  for (const v of HERO_VARIANTS) {
    assert.equal(v.primary.href, '/chat');
    assert.ok(v.secondary.href && v.tertiary.href);
    assert.doesNotMatch(v.headline, FORBIDDEN);
  }
});
```

- [ ] **Step 2: Run to verify failure**

Run from `website/`: `pnpm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `capabilities.ts`.

- [ ] **Step 3: Write the data modules**

`website/src/data/channels.ts`:
```ts
export type ChannelId = 'web-chat' | 'telegram' | 'whatsapp' | 'cli' | 'agent-skill' | 'connector' | 'app-ui';
export interface Channel { id: ChannelId; name: string; blurb: string; status: 'live' | 'beta' | 'coming-soon' | 'roadmap' | 'vision' }
export const CHANNELS: Channel[] = [
  { id: 'web-chat', name: 'Sneat Chat on the web', blurb: 'sneat.ai/chat — one thread across your Spaces, with confirm cards for every change.', status: 'coming-soon' },
  { id: 'telegram', name: 'Telegram', blurb: '@SneatBot understands plain messages and turns them into typed actions.', status: 'live' },
  { id: 'whatsapp', name: 'WhatsApp', blurb: 'The same conversational runtime on WhatsApp.', status: 'coming-soon' },
  { id: 'cli', name: 'Terminal', blurb: 'The sneat CLI: `sneat convo say "buy milk"` and authenticated commands.', status: 'beta' },
  { id: 'agent-skill', name: 'Agent skills', blurb: 'Claude Code, Codex, Hermes, Copilot CLI, Cursor and Gemini CLI call the CLI through a thin SKILL.md.', status: 'beta' },
  { id: 'connector', name: 'ChatGPT and Claude connectors', blurb: 'Add Sneat AI to a consumer assistant without a terminal.', status: 'roadmap' },
  { id: 'app-ui', name: 'Sneat apps', blurb: 'Sneat.app, Sneat.work and Sneat.club show the same data with AI proposals inline.', status: 'live' },
];
```

`website/src/data/capabilities.ts`:
```ts
import type { ChannelId } from './channels.ts';
import type { AppId } from './apps.ts';

export const STATUSES = ['live', 'beta', 'coming-soon', 'roadmap', 'vision'] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = {
  live: 'Live', beta: 'Beta', 'coming-soon': 'Coming soon', roadmap: 'Roadmap', vision: 'Vision',
};

export interface Capability {
  id: string;
  app: AppId;
  name: string;
  /** One or two plain sentences. What it does and what it will not do alone. */
  blurb: string;
  status: Status;
  channels: ChannelId[];
  /** Backstage idea or repo that specifies it, for readers who want the source. */
  source?: string;
}

export const CAPABILITIES: Capability[] = [
  // Sneat.app — the relationship graph
  { id: 'graph-relationship-queries', app: 'sneat-app', name: 'Ask the relationship graph', blurb: 'Ask "who can drive Mia\'s friends to Saturday\'s match?" and get people, not rows: the graph knows which parent belongs to which child, class and team. Answers cite the relationship path.', status: 'roadmap', channels: ['web-chat', 'agent-skill', 'telegram'], source: 'backstage/spec/ideas/contactius.md' },
  { id: 'graph-shared-by-extensions', app: 'sneat-app', name: 'One graph, every module', blurb: 'Contacts, calendar, lists, events, money, school and club modules read and enrich the same graph. Nothing is re-entered.', status: 'live', channels: ['app-ui'] },
  { id: 'graph-dedup-enrich', app: 'sneat-app', name: 'Merge and enrich, with your say', blurb: 'The assistant proposes duplicate merges, household and organisation inference and business-card capture. You confirm each one; owner-entered truth is never overwritten.', status: 'roadmap', channels: ['web-chat', 'agent-skill'], source: 'backstage/spec/ideas/contactius.md' },
  { id: 'convo-typed-actions', app: 'sneat-app', name: 'Plain language to typed actions', blurb: 'Say "buy milk", "meet Sarah tomorrow at 15:00" or "add Jane +353… to contacts". The runtime turns it into validated actions on contacts, calendar and lists.', status: 'live', channels: ['telegram', 'cli', 'agent-skill'], source: 'backstage ADR 0006' },
  { id: 'bills-inbox', app: 'sneat-app', name: 'Bills that file themselves', blurb: 'Forward a bill to your household inbox. The assistant reads vendor, date and amount, matches it to your schedule and split, and shows "expected €120, actual €100" before you type a number.', status: 'roadmap', channels: ['web-chat', 'app-ui'], source: 'backstage/spec/ideas/financial-life-agents.md' },
  { id: 'money-questions', app: 'sneat-app', name: 'Ask your money a question', blurb: '"Why are the kids\' costs higher next month?" is answered from your own records with the line items behind it, not a guess.', status: 'roadmap', channels: ['web-chat', 'agent-skill'], source: 'backstage/spec/ideas/financial-life-agents.md' },
  { id: 'surprise-brief', app: 'sneat-app', name: '30/60/90-day money brief', blurb: 'A short list of what is due, what changed and what looks unusual. Read-only; it proposes, you decide.', status: 'roadmap', channels: ['web-chat', 'telegram', 'whatsapp'], source: 'backstage/spec/ideas/financial-life-agents.md' },
  { id: 'asset-photo-identify', app: 'sneat-app', name: 'Point your camera at anything you own', blurb: 'A photo of a boiler or a bike proposes make, model, an estimated value with its basis, and a maintenance schedule. Every field is a proposal until you accept it.', status: 'roadmap', channels: ['web-chat', 'app-ui'], source: 'backstage/spec/ideas/assetus-ai.md' },
  { id: 'asset-grounded-qa', app: 'sneat-app', name: 'Grounded answers about your things', blurb: '"When does the dishwasher warranty end?" is answered from the asset\'s own documents and cited to them.', status: 'roadmap', channels: ['web-chat', 'agent-skill'], source: 'backstage/spec/ideas/assetus-ai.md' },
  { id: 'lists-by-voice', app: 'sneat-app', name: 'Lists from a sentence', blurb: 'Bare "milk" in the groceries context adds milk. "Bought milk" ticks it. Same rule in the bot, the app and your agent.', status: 'live', channels: ['telegram', 'cli', 'agent-skill', 'app-ui'] },
  { id: 'calendar-from-sentence', app: 'sneat-app', name: 'Calendar from a sentence', blurb: '"Dentist for Leo next Tuesday at 9" becomes a happening on the family calendar with Leo attached from the graph.', status: 'live', channels: ['telegram', 'cli', 'agent-skill'] },
  { id: 'school-club-projection', app: 'sneat-app', name: 'School and club events land on the family calendar', blurb: 'A child\'s class or team schedule projects onto the family calendar with no setup. Built once for every kind of Space that schedules other people\'s people.', status: 'coming-soon', channels: ['app-ui'], source: 'backstage/ECOSYSTEM-FUNNEL.md' },
  { id: 'private-storage', app: 'sneat-app', name: 'Private storage you control', blurb: 'Keep your Space\'s records in an OpenVaultDB store you own. Sneat AI reads through the same facades; it does not get a copy.', status: 'coming-soon', channels: ['app-ui'], source: 'backstage/spec/ideas/openvaultdb.md' },

  // Sneat.work
  { id: 'standup-from-agent', app: 'sneat-work', name: '"Write my standup" from inside your coding agent', blurb: 'Your agent drafts done, today and blockers from the commits and tasks it already holds, shows it for a one-tap confirm, and posts it through the same action the web board uses.', status: 'coming-soon', channels: ['agent-skill', 'cli'], source: 'backstage/spec/ideas/standup-ai-skill.md' },
  { id: 'retro-from-agent', app: 'sneat-work', name: 'Retro cards without leaving the terminal', blurb: '"That flaky deploy wasted an hour" lands on the team retro board as a card with your vote. Vote budgets are enforced by the action, not the prompt.', status: 'coming-soon', channels: ['agent-skill', 'telegram'], source: 'backstage/spec/ideas/retro-ai-skill.md' },
  { id: 'mood-pulse', app: 'sneat-work', name: 'A mood pulse in every ritual', blurb: 'An optional one-tap mood step defined once and rendered the same on the web board, in the bot and in your agent.', status: 'roadmap', channels: ['agent-skill', 'telegram', 'app-ui'], source: 'backstage/spec/ideas/moodometer-ritual-step.md' },
  { id: 'work-flow-specs', app: 'sneat-work', name: 'From idea to delivery with specs your agent can execute', blurb: 'Flow keeps ideas, features and tasks as SpecScore artifacts that a coding agent reads without ambiguity.', status: 'beta', channels: ['app-ui', 'agent-skill'] },
  { id: 'work-data-questions', app: 'sneat-work', name: 'Ask your team\'s data', blurb: 'DataTug turns a question into a query your agent can show you before it runs. The MCP query builder is planned, not built.', status: 'roadmap', channels: ['agent-skill'], source: 'backstage/spec/ideas/datatug.md' },
  { id: 'customer-graph', app: 'sneat-work', name: 'Customers on the same graph', blurb: 'The people you work with are the same graph as the people you live with, in a separate Space you control.', status: 'live', channels: ['app-ui'] },

  // Sneat.club
  { id: 'club-roster-questions', app: 'sneat-club', name: 'Roster and availability in plain words', blurb: '"Who from U12 has not confirmed for Saturday?" reads the team, the RSVPs and the parents behind each player.', status: 'vision', channels: ['web-chat', 'telegram', 'whatsapp'] },
  { id: 'club-live-score', app: 'sneat-club', name: 'A live scoreboard nobody has to log in to', blurb: 'GameBoard.live lets a volunteer score a game; following it builds a team profile the first time it is used.', status: 'live', channels: ['app-ui'] },

  // Sneat.money brands
  { id: 'debtus-nudge', app: 'sneat-money', name: 'Debtus settles up with a sentence', blurb: '"Dana paid me back 40" records the settlement and proposes the next reminder.', status: 'roadmap', channels: ['telegram', 'web-chat'] },
  { id: 'splitus-from-receipt', app: 'sneat-money', name: 'Splitus from a receipt photo', blurb: 'A receipt photo becomes a proposed split across the people who were there, taken from the event\'s guest list.', status: 'roadmap', channels: ['web-chat', 'app-ui'] },
  { id: 'budgetus-forward', app: 'sneat-money', name: 'Budgetus sees what is coming', blurb: 'A forward balance built from schedules you already keep, with the assistant flagging what changed.', status: 'coming-soon', channels: ['app-ui'] },

  // Developer tools (skills)
  { id: 'skill-sneat', app: 'sneat-dev', name: 'The sneat skill', blurb: 'Operate contacts, lists, calendar and Spaces from Claude Code or any Agent Skills client through the sneat CLI. Destructive actions ask first.', status: 'beta', channels: ['agent-skill', 'cli'], source: 'github.com/sneat-co/sneat-ai' },
  { id: 'skill-wb', app: 'sneat-dev', name: 'WB skills', blurb: 'Fifteen skills for worktrees, merges, dependency campaigns, hooks and fleet operations across many repositories.', status: 'live', channels: ['agent-skill', 'cli'], source: 'github.com/sneat-dev/wb' },
  { id: 'skill-specscore', app: 'sneat-dev', name: 'SpecStudio skills', blurb: 'Sixteen skills to ideate, specify, plan, implement and verify against SpecScore artifacts.', status: 'live', channels: ['agent-skill', 'cli'], source: 'github.com/specscore/specstudio-skills' },
  { id: 'skill-datatug', app: 'sneat-dev', name: 'DataTug skill', blurb: 'Teach your agent to drive the DataTug CLI over schemas, saved queries and dashboards.', status: 'beta', channels: ['agent-skill', 'cli'], source: 'github.com/datatug/datatug' },
  { id: 'mcp-server', app: 'sneat-dev', name: 'Sneat MCP server', blurb: 'The typed-action registry exposed as MCP tools behind the same permission engine. Tool annotations describe; the runtime enforces.', status: 'roadmap', channels: ['connector'] },

  // Sneat Chat
  { id: 'chat-confirm-cards', app: 'sneat-chat', name: 'Confirm cards for every change', blurb: 'Every proposed change is a card with Confirm, Edit and Cancel. Nothing writes until you tap.', status: 'coming-soon', channels: ['web-chat'] },
  { id: 'chat-scope-toggles', app: 'sneat-chat', name: 'You choose what the model can see', blurb: 'Scope toggles per module and per Space. The model gets action definitions and the slice you allow, never the datastore.', status: 'coming-soon', channels: ['web-chat'] },
  { id: 'chat-byok', app: 'sneat-chat', name: 'Bring your own model', blurb: 'Claude by default. Use your own key or a different provider; the action contract does not change.', status: 'roadmap', channels: ['web-chat'] },
];

export const capabilityById = (id: string): Capability | undefined => CAPABILITIES.find((c) => c.id === id);
export const capabilitiesForApp = (app: AppId): Capability[] => CAPABILITIES.filter((c) => c.app === app);
```

`website/src/data/apps.ts`:
```ts
export type AppId = 'sneat-app' | 'sneat-work' | 'sneat-club' | 'sneat-money' | 'sneat-dev' | 'sneat-chat';
export interface App { id: AppId; name: string; url: string; tagline: string; blurb: string; landing?: string }
export const APPS: App[] = [
  { id: 'sneat-app', name: 'Sneat.app', url: 'https://sneat.app', tagline: 'Your family, in one private Space.', blurb: 'People, things, money and plans over one relationship graph. The assistant proposes; you confirm.', landing: '/for-families/' },
  { id: 'sneat-work', name: 'Sneat.work', url: 'https://sneat.work', tagline: 'Your team, customers and rituals.', blurb: 'Standups, retros, flow and data with the same graph and the same confirm-first rule.', landing: '/for-work/' },
  { id: 'sneat-club', name: 'Sneat.club', url: 'https://sneat.club', tagline: 'Clubs, teams, seasons, parents.', blurb: 'Rosters and RSVPs that already know which parent belongs to which player.' },
  { id: 'sneat-money', name: 'Sneat.money', url: 'https://sneat.money', tagline: 'Debtus, Splitus, Budgetus.', blurb: 'Who owes whom, how to split it, and what is coming next month.' },
  { id: 'sneat-dev', name: 'Sneat.dev', url: 'https://sneat.dev', tagline: 'The tools and the skills.', blurb: 'WB, SpecScore, DataTug and the sneat CLI, each with an Agent Skills package.', landing: '/for-developers/' },
  { id: 'sneat-chat', name: 'Sneat Chat', url: '/chat', tagline: 'One thread across your Spaces.', blurb: 'The web chat for the whole ecosystem, with confirm cards and scope toggles.' },
];
export const appById = (id: string): App | undefined => APPS.find((a) => a.id === id);
```

`website/src/data/skills.ts`:
```ts
import type { Status } from './capabilities.ts';

export type AgentClient = 'claude-code' | 'codex' | 'hermes' | 'copilot-cli' | 'cursor' | 'gemini-cli';
export const AGENT_LABEL: Record<AgentClient, string> = {
  'claude-code': 'Claude Code', codex: 'Codex', hermes: 'Hermes', 'copilot-cli': 'Copilot CLI', cursor: 'Cursor', 'gemini-cli': 'Gemini CLI',
};
export interface InstallSnippet { agent: AgentClient; snippet: string }
export interface Exchange { from: 'you' | 'agent'; text: string; action?: string }
export interface Skill {
  slug: 'sneat' | 'wb' | 'specscore' | 'datatug';
  name: string;
  tagline: string;
  blurb: string;
  status: Status;
  repo: string;
  docs: string;
  skillSource: string;
  prerequisite: string;
  install: InstallSnippet[];
  capabilities: string[];
  example: Exchange[];
}

const codexInstall = (repo: string, path: string) => `# Codex and other Agent Skills clients\n# Install from source: ${repo}, path ${path}`;

export const SKILLS: Skill[] = [
  {
    slug: 'sneat', name: 'sneat', tagline: 'Your contacts, lists, calendar and Spaces, from any agent.',
    blurb: 'A thin skill over the sneat CLI. It carries no business logic: every request becomes a typed action executed by the same application facades the apps use. Deleting anything asks first.',
    status: 'beta', repo: 'https://github.com/sneat-co/sneat-ai', docs: 'https://github.com/sneat-co/sneat-ai#readme',
    skillSource: 'https://github.com/sneat-co/sneat-ai/blob/main/skills/sneat/SKILL.md',
    prerequisite: 'brew install --cask sneat-co/tap/sneat',
    install: [
      { agent: 'claude-code', snippet: '/plugin marketplace add sneat-co/sneat-ai\n/plugin install sneat@sneat-ai' },
      { agent: 'codex', snippet: codexInstall('sneat-co/sneat-ai', 'skills/sneat') },
      { agent: 'hermes', snippet: codexInstall('sneat-co/sneat-ai', 'skills/sneat') },
      { agent: 'copilot-cli', snippet: codexInstall('sneat-co/sneat-ai', 'skills/sneat') },
    ],
    capabilities: ['skill-sneat', 'convo-typed-actions', 'lists-by-voice', 'calendar-from-sentence'],
    example: [
      { from: 'you', text: 'Add Jane Doe, +353 87 123 4567, to my family contacts and put "call Jane" on Thursday at 10.' },
      { from: 'agent', text: 'Two actions ready. contacts.add Jane Doe (+353871234567) in Space family; calendar.add "Call Jane" Thu 10:00. Run both?', action: 'sneat convo say "…" --json' },
      { from: 'you', text: 'Yes.' },
      { from: 'agent', text: 'Done. Jane is in your family Space; the call is on Thursday.' },
    ],
  },
  {
    slug: 'wb', name: 'WB', tagline: 'Worktrees, merges and fleet operations your agent can run safely.',
    blurb: 'Fifteen compact skills over the wb CLI: isolated worktrees per task, verified merges with remote receipts, dependency campaigns with the fewest CI runs, hooks and fleet sync.',
    status: 'live', repo: 'https://github.com/sneat-dev/wb', docs: 'https://sneat.dev/workbench/',
    skillSource: 'https://github.com/sneat-dev/wb/tree/main/ai/skills',
    prerequisite: 'brew install --cask sneat-dev/tap/wb',
    install: [
      { agent: 'claude-code', snippet: '/plugin marketplace add sneat-co/sneat-ai\n/plugin install wb@sneat-ai' },
      { agent: 'codex', snippet: codexInstall('sneat-dev/wb', 'ai/skills') },
      { agent: 'hermes', snippet: codexInstall('sneat-dev/wb', 'ai/skills') },
      { agent: 'cursor', snippet: codexInstall('sneat-dev/wb', 'ai/skills') },
    ],
    capabilities: ['skill-wb'],
    example: [
      { from: 'you', text: 'Land the three finished branches on main with one CI run.' },
      { from: 'agent', text: 'Using wb-merge: batching feat/a, feat/b, fix/c onto one integration branch, validating once, pushing once, then proving the remote SHA.', action: 'wb merge …' },
    ],
  },
  {
    slug: 'specscore', name: 'SpecScore', tagline: 'Specs your agent can read, plan and verify against.',
    blurb: 'SpecStudio ships sixteen skills to ideate, specify, plan, implement and verify with SpecScore artifacts, so a coding agent works from acceptance criteria instead of chat history.',
    status: 'live', repo: 'https://github.com/specscore/specstudio-skills', docs: 'https://specscore.org',
    skillSource: 'https://github.com/specscore/specstudio-skills/tree/main/skills',
    prerequisite: 'brew install --cask specscore/tap/specscore',
    install: [
      { agent: 'claude-code', snippet: '/plugin marketplace add specscore/specstudio-skills\n/plugin install specstudio@specscore' },
      { agent: 'codex', snippet: codexInstall('specscore/specstudio-skills', 'skills') },
      { agent: 'gemini-cli', snippet: codexInstall('specscore/specstudio-skills', 'skills') },
    ],
    capabilities: ['skill-specscore', 'work-flow-specs'],
    example: [
      { from: 'you', text: '/specify the bills inbox idea.' },
      { from: 'agent', text: 'Drafting spec/features/bills-inbox/README.md with Given/When/Then acceptance criteria; lint is clean. Approve before I plan?', action: 'specscore spec lint' },
    ],
  },
  {
    slug: 'datatug', name: 'DataTug', tagline: 'Let your agent explore data with a CLI you can audit.',
    blurb: 'A skill that teaches Claude Code, Codex, Gemini, Copilot and Cursor to drive the DataTug CLI over schemas, saved queries and dashboards. The MCP query builder is planned, not built.',
    status: 'beta', repo: 'https://github.com/datatug/datatug', docs: 'https://datatug.io',
    skillSource: 'https://github.com/datatug/datatug/tree/main/ai-plugin/skills',
    prerequisite: 'brew install --cask datatug/tap/datatug',
    install: [
      { agent: 'claude-code', snippet: '/plugin marketplace add datatug/datatug\n/plugin install datatug@datatug' },
      { agent: 'codex', snippet: codexInstall('datatug/datatug', 'ai-plugin/skills') },
    ],
    capabilities: ['skill-datatug', 'work-data-questions'],
    example: [
      { from: 'you', text: 'Which tables reference customers?' },
      { from: 'agent', text: 'From the DataTug knowledge base: orders, invoices, tickets. Want the saved query "customers-by-region" run?', action: 'datatug …' },
    ],
  },
];
export const skillBySlug = (slug: string): Skill | undefined => SKILLS.find((s) => s.slug === slug);
```

`website/src/data/agents.ts`:
```ts
import type { Status } from './capabilities.ts';
import type { AppId } from './apps.ts';
import type { ChannelId } from './channels.ts';
export interface Agent {
  slug: string; name: string; tagline: string;
  watches: string; proposes: string; neverAlone: string;
  apps: AppId[]; channels: ChannelId[]; capabilities: string[]; status: Status;
}
export const AGENTS: Agent[] = [
  { slug: 'bills', name: 'Bills agent', tagline: 'Reads what arrives, matches what you expect.', watches: 'Your household bills inbox and the schedules you already keep.', proposes: 'Vendor, date and amount, the matching schedule, the split, and the difference from what was expected.', neverAlone: 'It never records a payment, changes a split or moves money without a confirmation from you.', apps: ['sneat-app', 'sneat-money'], channels: ['web-chat', 'app-ui'], capabilities: ['bills-inbox', 'money-questions', 'surprise-brief'], status: 'roadmap' },
  { slug: 'assets', name: 'Assets agent', tagline: 'Knows what you own and what it needs.', watches: 'Photos, receipts, warranties and the maintenance history of each asset.', proposes: 'Make and model from a photo, a value estimate with its basis, missing documents, the next service.', neverAlone: 'It never creates, values or disposes of an asset without your one-tap acceptance of each field.', apps: ['sneat-app'], channels: ['web-chat', 'app-ui'], capabilities: ['asset-photo-identify', 'asset-grounded-qa'], status: 'roadmap' },
  { slug: 'contacts', name: 'Contacts agent', tagline: 'Keeps the graph true.', watches: 'New contacts, business cards, signatures and the events people attend together.', proposes: 'Duplicate merges, household and organisation links, missing details.', neverAlone: 'It never merges, deletes or overwrites a contact you entered; every proposal waits for you.', apps: ['sneat-app', 'sneat-work', 'sneat-club'], channels: ['web-chat', 'agent-skill'], capabilities: ['graph-dedup-enrich', 'graph-relationship-queries'], status: 'roadmap' },
  { slug: 'standup', name: 'Standup agent', tagline: 'Drafts your standup from work already done.', watches: 'The commits, tasks and calendar your coding agent already holds.', proposes: 'Done, today and blockers as a draft.', neverAlone: 'It never submits a standup on your behalf; you confirm the draft.', apps: ['sneat-work'], channels: ['agent-skill', 'cli'], capabilities: ['standup-from-agent'], status: 'coming-soon' },
  { slug: 'retro', name: 'Retro agent', tagline: 'Catches the retro moment when it happens.', watches: 'What you say mid-session about what went well or badly.', proposes: 'A retro card in the right column with your vote attached.', neverAlone: 'It never spends votes beyond your budget or posts without your confirmation.', apps: ['sneat-work'], channels: ['agent-skill', 'telegram'], capabilities: ['retro-from-agent', 'mood-pulse'], status: 'coming-soon' },
  { slug: 'sourcer', name: 'Sourcer', tagline: 'Keeps looking so you do not have to.', watches: 'Marketplaces and suppliers for the one thing you asked for, for as long as it takes.', proposes: 'Vetted candidates and drafted outreach.', neverAlone: 'It never sends a message, negotiates or books without your approval of each message.', apps: ['sneat-app'], channels: ['web-chat', 'telegram'], capabilities: ['graph-relationship-queries'], status: 'vision' },
];
export const agentBySlug = (slug: string): Agent | undefined => AGENTS.find((a) => a.slug === slug);
```

`website/src/data/moments.ts`:
```ts
export type Audience = 'families' | 'work' | 'developers';
export interface Moment { audience: Audience; title: string; ask: string; feed: string; see: string; capability: string }
export const MOMENTS: Moment[] = [
  // families — the graph leads
  { audience: 'families', title: 'The parents of your kid\'s friend', ask: '"Who can drive Mia\'s friends to Saturday\'s match?"', feed: 'Add Leo from the class list; the assistant proposes his parents from the school trip RSVPs.', see: 'A graph, not a list: Mia → Leo → Leo\'s parents → their car and their number.', capability: 'graph-relationship-queries' },
  { audience: 'families', title: 'The bill that files itself', ask: '"What did we pay for electricity in March?"', feed: 'Forward the bill to your household inbox.', see: '"Expected €120, actual €100" beside the March budget line and the 60/40 split.', capability: 'bills-inbox' },
  { audience: 'families', title: 'Why next month looks expensive', ask: '"Why are the kids\' costs higher next month?"', feed: 'Nothing new; the schedules you already keep are enough.', see: 'The three line items and dates that answer the question.', capability: 'money-questions' },
  { audience: 'families', title: 'Point your camera at the boiler', ask: '"When was the boiler last serviced?"', feed: 'One photo.', see: 'Make, model, a value estimate with its basis and a proposed service date, each waiting for your tap.', capability: 'asset-photo-identify' },
  { audience: 'families', title: 'Milk, by voice', ask: '"What is on the groceries list?"', feed: 'Say "milk" in the groceries thread.', see: 'The list updates in the app your partner has open.', capability: 'lists-by-voice' },
  { audience: 'families', title: 'School lands on the family calendar', ask: '"What does Leo have on Thursday?"', feed: 'Nothing; the school\'s schedule projects onto your calendar.', see: 'Leo\'s class next to the dentist you added by sentence.', capability: 'school-club-projection' },

  // work
  { audience: 'work', title: 'Write my standup', ask: '"Draft my standup."', feed: 'Your coding agent already has the commits and tasks.', see: 'Done, today, blockers as a draft; confirm to post.', capability: 'standup-from-agent' },
  { audience: 'work', title: 'The retro moment, caught', ask: '"What did we flag this sprint?"', feed: '"That flaky deploy wasted an hour."', see: 'A card in the Bad column with your vote.', capability: 'retro-from-agent' },
  { audience: 'work', title: 'Specs an agent can execute', ask: '"What is left on the bills inbox feature?"', feed: 'Acceptance criteria written once in SpecScore.', see: 'Per-criterion verdicts from the verify step.', capability: 'work-flow-specs' },
  { audience: 'work', title: 'Ask the data before you query it', ask: '"How many customers renewed in Q2?"', feed: 'DataTug\'s knowledge base of your schema.', see: 'The query, shown before it runs.', capability: 'work-data-questions' },
  { audience: 'work', title: 'Customers on the same graph', ask: '"Who at Acme have we met this year?"', feed: 'Contacts, meetings and events already in the work Space.', see: 'People with the meetings that connect you.', capability: 'customer-graph' },

  // developers
  { audience: 'developers', title: 'Land three branches with one CI run', ask: '"Drain the finished branches."', feed: 'wb-merge batches, validates once, pushes once.', see: 'The remote SHA as the receipt.', capability: 'skill-wb' },
  { audience: 'developers', title: 'From idea to acceptance criteria', ask: '"/specify this."', feed: 'A one-page idea.', see: 'A lint-clean feature with Given/When/Then.', capability: 'skill-specscore' },
  { audience: 'developers', title: 'The same skill runs your life', ask: '"Add Jane to my family contacts."', feed: 'The sneat skill over the sneat CLI.', see: 'A typed action, confirmed, in your family Space.', capability: 'skill-sneat' },
  { audience: 'developers', title: 'MCP behind the same permissions', ask: '"List my typed actions."', feed: 'sneat convo actions --json', see: 'The contract every surface shares.', capability: 'mcp-server' },
];
export const momentsFor = (audience: Audience): Moment[] => MOMENTS.filter((m) => m.audience === audience);
```

`website/src/data/hero.ts`:
```ts
export interface HeroCta { href: string; label: string }
export interface HeroVariant { id: 'a' | 'b' | 'c'; eyebrow: string; headline: string; sub: string; primary: HeroCta; secondary: HeroCta; tertiary: HeroCta }
export const HERO_VARIANTS: HeroVariant[] = [
  { id: 'a', eyebrow: 'Sneat AI', headline: 'An AI that already knows your family, your work and your code. It asks before it acts.', sub: 'Chat at sneat.ai, talk to it where you already chat, or add it to the assistant you use. Every change is a typed action you confirm; the model never touches your data on its own.', primary: { href: '/chat', label: 'Open Sneat Chat' }, secondary: { href: '/skills/sneat/', label: 'Add Sneat AI to ChatGPT or Claude' }, tertiary: { href: '/for-developers/', label: 'Developer? Install the skills' } },
  { id: 'b', eyebrow: 'Sneat AI', headline: 'Add Sneat AI to the assistant you already use.', sub: 'ChatGPT, Claude, or a coding agent: one skill, one CLI, one set of typed actions you confirm. Or open Sneat Chat on the web.', primary: { href: '/chat', label: 'Open Sneat Chat' }, secondary: { href: '/skills/sneat/', label: 'Add to your assistant' }, tertiary: { href: '/for-developers/', label: 'Developer? Install the skills' } },
  { id: 'c', eyebrow: 'Sneat AI', headline: 'Talk to your family\'s data where you already chat.', sub: 'Telegram today, WhatsApp next, Sneat Chat on the web. Say "buy milk" or "who can drive on Saturday?" and confirm what it proposes.', primary: { href: '/chat', label: 'Open Sneat Chat' }, secondary: { href: 'https://t.me/SneatBot', label: 'Try @SneatBot on Telegram' }, tertiary: { href: '/for-developers/', label: 'Developer? Install the skills' } },
];
export const HERO: HeroVariant = HERO_VARIANTS[0];
```

- [ ] **Step 4: Run tests**

Run from `website/`: `pnpm test`
Expected: `# pass 7` (build test plus six data tests; if `dist/` is stale run `pnpm build:site` first).

- [ ] **Step 5: Commit**

```bash
git add website/src/data website/tests/data.test.mjs && git commit -m "feat(website): data layer for capabilities, apps, skills, agents, moments, hero variants

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 3: Shared UI components

**Verifies:** sneat-ai-website#ac:skills-hub-data, sneat-ai-website#ac:root-page-order
**Depends-On:** 2
**Status:** complete

**Files:**
- Create: `website/src/components/StatusPill.astro`, `SectionHead.astro`, `CtaBand.astro`, `InstallBlock.astro`, `UiFrame.astro`, `MomentCard.astro`, `CapabilityRow.astro`, `RevealScript.astro`, `ChannelBadges.astro`

**Interfaces:**
- `StatusPill` props `{ status: Status }`.
- `SectionHead` props `{ eyebrow?: string; title: string; lede?: string; center?: boolean }`.
- `CtaBand` props `{ title: string; lede?: string; primary: {href,label}; secondary?: {href,label} }`.
- `InstallBlock` props `{ prerequisite?: string; install: InstallSnippet[] }` renders a `<details>`-based tab list, one `<pre>` per agent, first open; no JS required.
- `UiFrame` props `{ title: string; kind?: 'chat' | 'app' | 'terminal' }` with a default slot; draws a product-like frame (title bar with three dots, body).
- `MomentCard` props `{ moment: Moment }` renders title, three labelled lines (Ask it / Feed it / See it) and the capability's `StatusPill`.
- `CapabilityRow` props `{ capability: Capability }` renders name, blurb, pill, channel badges.
- `ChannelBadges` props `{ channels: ChannelId[] }`.
- `RevealScript` adds `is-in` on `[data-reveal]` via IntersectionObserver.

- [ ] **Step 1: StatusPill**

```astro
---
import type { Status } from '../data/capabilities.ts';
import { STATUS_LABEL } from '../data/capabilities.ts';
interface Props { status: Status }
const { status } = Astro.props;
---
<span class:list={['status', `status--${status}`]}><span class="dot" aria-hidden="true"></span>{STATUS_LABEL[status]}</span>
<style>
  .status { display: inline-flex; align-items: center; gap: 0.4rem; font-family: var(--font-mono); font-size: 0.7rem; font-weight: 600; letter-spacing: 0.02em; padding: 0.22rem 0.55rem 0.22rem 0.45rem; border-radius: var(--radius-pill); background: var(--pill-bg, var(--color-bg-3)); color: var(--pill-fg, var(--color-text-muted)); white-space: nowrap; }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--pill-dot, currentColor); }
  .status--live { --pill-bg: #e5f6ec; --pill-fg: #1c7a45; --pill-dot: #22a35a; }
  .status--beta { --pill-bg: var(--color-accent-soft); --pill-fg: var(--color-accent-strong); --pill-dot: var(--color-accent); }
  .status--coming-soon { --pill-bg: var(--warm-soft); --pill-fg: #92400e; --pill-dot: var(--warm); }
  .status--roadmap { --pill-bg: #eef2ff; --pill-fg: #3730a3; --pill-dot: #6366f1; }
  .status--vision { --pill-bg: var(--color-bg-3); --pill-fg: var(--color-text-muted); --pill-dot: var(--color-text-faint); }
</style>
```

- [ ] **Step 2: SectionHead, CtaBand, ChannelBadges, RevealScript**

`SectionHead.astro`:
```astro
---
interface Props { eyebrow?: string; title: string; lede?: string; center?: boolean }
const { eyebrow, title, lede, center = false } = Astro.props;
---
<div class:list={['section-head', { center }]} data-reveal>
  {eyebrow && <p class="eyebrow">{eyebrow}</p>}
  <h2>{title}</h2>
  {lede && <p>{lede}</p>}
</div>
<style>
  .section-head { margin-bottom: 2.5rem; }
  .center { text-align: center; }
  .center p { margin-inline: auto; }
</style>
```

`CtaBand.astro`:
```astro
---
interface Props { title: string; lede?: string; primary: { href: string; label: string }; secondary?: { href: string; label: string } }
const { title, lede, primary, secondary } = Astro.props;
---
<section class="band section"><div class="container inner" data-reveal>
  <h2>{title}</h2>
  {lede && <p>{lede}</p>}
  <p class="ctas"><a class="btn btn-primary" href={primary.href}>{primary.label}</a>{secondary && <a class="btn btn-secondary" href={secondary.href}>{secondary.label}</a>}</p>
</div></section>
<style>
  .band { background: var(--ink-950); color: #fff; }
  .inner { text-align: center; }
  .inner p { color: rgba(255,255,255,0.75); max-width: 60ch; margin-inline: auto; }
  .ctas { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; margin-top: 1.5rem; }
</style>
```

`ChannelBadges.astro`:
```astro
---
import { CHANNELS, type ChannelId } from '../data/channels.ts';
interface Props { channels: ChannelId[] }
const { channels } = Astro.props;
const items = CHANNELS.filter((c) => channels.includes(c.id));
---
<ul class="badges">{items.map((c) => <li title={c.blurb}>{c.name}</li>)}</ul>
<style>
  .badges { list-style: none; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 0.35rem; }
  li { font-size: 0.75rem; padding: 0.15rem 0.5rem; border-radius: var(--radius-pill); background: var(--color-soft); color: var(--color-text-muted); border: 1px solid var(--color-border); }
</style>
```

`RevealScript.astro`:
```astro
<script>
  const els = document.querySelectorAll('[data-reveal]');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px' });
  els.forEach((el) => io.observe(el));
</script>
```

- [ ] **Step 3: InstallBlock, UiFrame, MomentCard, CapabilityRow**

`InstallBlock.astro`:
```astro
---
import { AGENT_LABEL, type InstallSnippet } from '../data/skills.ts';
interface Props { prerequisite?: string; install: InstallSnippet[] }
const { prerequisite, install } = Astro.props;
---
<div class="install">
  {prerequisite && <div class="pre"><p class="label">Prerequisite</p><pre><code>{prerequisite}</code></pre></div>}
  {install.map((i, idx) => (
    <details open={idx === 0} name="install-agent">
      <summary>{AGENT_LABEL[i.agent]}</summary>
      <pre><code>{i.snippet}</code></pre>
    </details>
  ))}
</div>
<style>
  .install { display: grid; gap: 0.5rem; }
  .label { font-family: var(--font-mono); font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-faint); margin: 0 0 0.3rem; }
  details { border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); }
  summary { cursor: pointer; padding: 0.6rem 0.9rem; font-weight: 600; }
  details pre { margin: 0; border-radius: 0 0 var(--radius-sm) var(--radius-sm); border-width: 1px 0 0; }
</style>
```

`UiFrame.astro`:
```astro
---
interface Props { title: string; kind?: 'chat' | 'app' | 'terminal' }
const { title, kind = 'app' } = Astro.props;
---
<figure class:list={['frame', `frame--${kind}`]}>
  <figcaption class="bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="title">{title}</span></figcaption>
  <div class="body"><slot /></div>
</figure>
<style>
  .frame { margin: 0; border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); box-shadow: var(--shadow); overflow: hidden; }
  .bar { display: flex; align-items: center; gap: 0.6rem; padding: 0.55rem 0.9rem; background: var(--color-bg-2); border-bottom: 1px solid var(--color-border); font-size: 0.8rem; color: var(--color-text-muted); }
  .dots i { display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: var(--color-border); margin-right: 4px; }
  .body { padding: 1rem; font-size: 0.9rem; }
  .frame--terminal .body { background: var(--code-bg); color: var(--code-fg); font-family: var(--font-mono); }
</style>
```

`MomentCard.astro`:
```astro
---
import type { Moment } from '../data/moments.ts';
import { capabilityById } from '../data/capabilities.ts';
import StatusPill from './StatusPill.astro';
interface Props { moment: Moment }
const { moment } = Astro.props;
const cap = capabilityById(moment.capability)!;
---
<article class="moment" data-reveal>
  <header><h3>{moment.title}</h3><StatusPill status={cap.status} /></header>
  <dl>
    <div><dt>Ask it</dt><dd>{moment.ask}</dd></div>
    <div><dt>Feed it</dt><dd>{moment.feed}</dd></div>
    <div><dt>See it</dt><dd>{moment.see}</dd></div>
  </dl>
</article>
<style>
  .moment { border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1.25rem; background: var(--color-surface); display: grid; gap: 0.9rem; }
  header { display: flex; justify-content: space-between; align-items: start; gap: 0.75rem; }
  h3 { margin: 0; }
  dl { margin: 0; display: grid; gap: 0.6rem; }
  dt { font-family: var(--font-mono); font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-accent-strong); }
  dd { margin: 0.15rem 0 0; color: var(--color-text-muted); }
</style>
```

`CapabilityRow.astro`:
```astro
---
import type { Capability } from '../data/capabilities.ts';
import StatusPill from './StatusPill.astro';
import ChannelBadges from './ChannelBadges.astro';
interface Props { capability: Capability }
const { capability: c } = Astro.props;
---
<li class="row" id={c.id}>
  <div class="main"><h3>{c.name}</h3><p>{c.blurb}</p><ChannelBadges channels={c.channels} /></div>
  <div class="side"><StatusPill status={c.status} />{c.source && <p class="src">Source: {c.source}</p>}</div>
</li>
<style>
  .row { display: grid; grid-template-columns: 1fr auto; gap: 1rem; padding: 1rem 0; border-top: 1px solid var(--color-border); }
  h3 { margin: 0 0 0.3rem; font-size: 1.05rem; }
  p { margin: 0 0 0.6rem; color: var(--color-text-muted); }
  .src { font-family: var(--font-mono); font-size: 0.7rem; color: var(--color-text-faint); margin-top: 0.5rem; }
  @media (max-width: 640px) { .row { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: Verify with astro check and build**

Run from `website/`: `pnpm build:site && pnpm test`
Expected: 0 type errors, tests pass.

- [ ] **Step 5: Commit**

```bash
git add website/src/components && git commit -m "feat(website): shared components — status pill, install block, ui frame, moment card

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 4: Root page

**Verifies:** sneat-ai-website#ac:root-page-order
**Depends-On:** 3
**Status:** complete

**Files:**
- Create: `website/src/components/home/Hero.astro`, `WaysIn.astro`, `GraphSection.astro`, `Journey.astro`, `AppsGrid.astro`, `TrustBlock.astro`, `DeveloperBridge.astro`, `AgentsTeaser.astro`
- Modify: `website/src/pages/index.astro`
- Test: `website/tests/pages.test.mjs`

**Interfaces:**
- Each section component renders a `<section id="…">` with these exact ids in order: `hero`, `ways-in`, `graph`, `journey`, `apps`, `trust`, `developers`, `agents`.

- [ ] **Step 1: Write the failing page-order test**

`website/tests/pages.test.mjs`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const dist = new URL('../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');

test('home renders the eight sections in the specified order and the primary CTA goes to /chat', () => {
  const html = read('index.html');
  const ids = ['hero', 'ways-in', 'graph', 'journey', 'apps', 'trust', 'developers', 'agents'];
  const positions = ids.map((id) => html.indexOf(`id="${id}"`));
  for (const [i, pos] of positions.entries()) assert.ok(pos >= 0, `section ${ids[i]} missing`);
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.match(html, /href="\/chat"[^>]*>Open Sneat Chat/);
  assert.doesNotMatch(html, /revolutionary|best-in-class|magic/i);
});
```

- [ ] **Step 2: Run test to see it fail**

Run: `pnpm build:site && pnpm test` — expected FAIL: `section hero missing`.

- [ ] **Step 3: Hero and WaysIn**

`home/Hero.astro`:
```astro
---
import { HERO } from '../../data/hero.ts';
import UiFrame from '../UiFrame.astro';
---
<section id="hero" class="hero"><div class="container grid">
  <div class="copy" data-reveal>
    <p class="eyebrow">{HERO.eyebrow}</p>
    <h1>{HERO.headline}</h1>
    <p class="sub">{HERO.sub}</p>
    <p class="ctas">
      <a class="btn btn-primary" href={HERO.primary.href}>{HERO.primary.label}</a>
      <a class="btn btn-secondary" href={HERO.secondary.href}>{HERO.secondary.label}</a>
    </p>
    <p class="tertiary"><a href={HERO.tertiary.href}>{HERO.tertiary.label} →</a></p>
  </div>
  <div class="visual" data-reveal>
    <UiFrame title="Sneat Chat · Family" kind="chat">
      <p class="you">Who can drive Mia's friends to Saturday's match?</p>
      <p class="ai">Three parents have a car and are free: Anna (Leo's mum), Tom (Sofia's dad), Priya (Arjun's mum). Want me to ask them?</p>
      <div class="card"><strong>Send 3 messages</strong><span>Proposed · nothing sent yet</span><span class="actions"><b>Confirm</b><i>Edit</i><i>Cancel</i></span></div>
    </UiFrame>
  </div>
</div></section>
<style>
  .hero { padding-block: clamp(4rem, 10vw, 7rem) clamp(3rem, 7vw, 5rem); background: radial-gradient(60% 50% at 80% 10%, var(--color-accent-soft) 0%, transparent 70%); }
  .grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 3rem; align-items: center; }
  .sub { font-size: 1.15rem; color: var(--color-text-muted); max-width: 52ch; }
  .ctas { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1.5rem; }
  .tertiary a { color: var(--color-text-muted); }
  .you, .ai { padding: 0.6rem 0.9rem; border-radius: 14px; margin: 0 0 0.6rem; max-width: 90%; }
  .you { background: var(--color-accent); color: #fff; margin-left: auto; }
  .ai { background: var(--color-soft); }
  .card { border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 0.7rem 0.9rem; display: grid; gap: 0.25rem; font-size: 0.85rem; }
  .card span { color: var(--color-text-muted); }
  .actions { display: flex; gap: 0.6rem; margin-top: 0.3rem; }
  .actions b { color: var(--color-accent-strong); } .actions i { font-style: normal; }
  @media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
</style>
```

`home/WaysIn.astro`:
```astro
---
import { CHANNELS } from '../../data/channels.ts';
import StatusPill from '../StatusPill.astro';
import SectionHead from '../SectionHead.astro';
const ways = [
  { title: 'Chat on the web', ids: ['web-chat'], blurb: 'Open sneat.ai/chat. One thread across your Spaces, with a confirm card for every change.', href: '/chat' },
  { title: 'Chat where you already chat', ids: ['telegram', 'whatsapp'], blurb: 'Message @SneatBot on Telegram today. WhatsApp is next on the same runtime.', href: 'https://t.me/SneatBot' },
  { title: 'Bring your own agent', ids: ['agent-skill', 'connector', 'cli'], blurb: 'ChatGPT, Claude, Claude Code, Codex, Hermes or Copilot. Install a thin skill; the CLI does the rest.', href: '/skills/' },
];
const pick = (id: string) => CHANNELS.find((c) => c.id === id)!;
---
<section id="ways-in" class="section"><div class="container">
  <SectionHead eyebrow="Three ways in" title="Use the assistant you already have, or ours." lede="All three reach the same typed actions and the same data. Pick the door that suits you today; the others stay open." center />
  <div class="cards">{ways.map((w) => (
    <a class="way" href={w.href} data-reveal>
      <h3>{w.title}</h3><p>{w.blurb}</p>
      <ul>{w.ids.map((id) => <li>{pick(id).name} <StatusPill status={pick(id).status} /></li>)}</ul>
    </a>))}
  </div>
</div></section>
<style>
  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
  .way { display: block; text-decoration: none; color: inherit; border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1.5rem; background: var(--color-surface); transition: transform 0.2s var(--ease), box-shadow 0.2s var(--ease); }
  .way:hover { transform: translateY(-2px); box-shadow: var(--shadow-sm); }
  .way p { color: var(--color-text-muted); }
  ul { list-style: none; padding: 0; margin: 0.75rem 0 0; display: grid; gap: 0.35rem; font-size: 0.85rem; }
  li { display: flex; justify-content: space-between; gap: 0.5rem; align-items: center; }
  @media (max-width: 860px) { .cards { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: GraphSection and Journey**

`home/GraphSection.astro` (inline SVG of a small relationship graph; nodes labelled Mia, Leo, Anna, Tom, Class 3B, Saturday match):
```astro
---
import SectionHead from '../SectionHead.astro';
import { capabilityById } from '../../data/capabilities.ts';
import StatusPill from '../StatusPill.astro';
const q = capabilityById('graph-relationship-queries')!;
const shared = capabilityById('graph-shared-by-extensions')!;
---
<section id="graph" class="section alt"><div class="container grid">
  <div data-reveal>
    <SectionHead eyebrow="The relationship graph" title="Not a contact list. The parents of your kid's friend." lede="Every Sneat module reads and enriches one graph: who is whose parent, teammate, neighbour, customer. Calendar, lists, events, money, school and club all add edges. The longer you use it, the more questions it can answer." />
    <ul class="points">
      <li><strong>Reused everywhere.</strong> A parent added from a school RSVP shows up when the club needs a driver. <StatusPill status={shared.status} /></li>
      <li><strong>Answers with a path.</strong> "Mia → Leo → Anna (Leo's mum)" so you can see why. <StatusPill status={q.status} /></li>
      <li><strong>Yours to correct.</strong> The assistant proposes merges and links; owner-entered facts are never overwritten.</li>
    </ul>
  </div>
  <figure class="graph" data-reveal aria-label="A small relationship graph: Mia is in Class 3B with Leo and Sofia; Anna is Leo's mum; Tom is Sofia's dad; both are linked to Saturday's match.">
    <svg viewBox="0 0 420 300" role="img">
      <g stroke="var(--color-border)" stroke-width="2">
        <line x1="210" y1="60" x2="120" y2="140"/><line x1="210" y1="60" x2="300" y2="140"/><line x1="210" y1="60" x2="210" y2="150"/>
        <line x1="120" y1="140" x2="80" y2="230"/><line x1="300" y1="140" x2="340" y2="230"/><line x1="80" y1="230" x2="210" y2="260"/><line x1="340" y1="230" x2="210" y2="260"/>
      </g>
      <g font-family="var(--font-sans)" font-size="13" text-anchor="middle">
        <circle cx="210" cy="60" r="26" fill="var(--color-accent-soft)"/><text x="210" y="64">Class 3B</text>
        <circle cx="210" cy="150" r="24" fill="var(--color-accent)"/><text x="210" y="154" fill="#fff">Mia</text>
        <circle cx="120" cy="140" r="22" fill="var(--color-soft)"/><text x="120" y="144">Leo</text>
        <circle cx="300" cy="140" r="22" fill="var(--color-soft)"/><text x="300" y="144">Sofia</text>
        <circle cx="80" cy="230" r="24" fill="var(--warm-soft)"/><text x="80" y="234">Anna</text>
        <circle cx="340" cy="230" r="24" fill="var(--warm-soft)"/><text x="340" y="234">Tom</text>
        <rect x="150" y="242" width="120" height="34" rx="17" fill="var(--ink-950)"/><text x="210" y="264" fill="#fff">Sat match</text>
      </g>
    </svg>
  </figure>
</div></section>
<style>
  .alt { background: var(--color-bg-2); }
  .grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 3rem; align-items: center; }
  .points { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.8rem; color: var(--color-text-muted); }
  .graph { margin: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1rem; }
  svg { width: 100%; height: auto; }
  @media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
</style>
```

`home/Journey.astro`:
```astro
---
import SectionHead from '../SectionHead.astro';
import UiFrame from '../UiFrame.astro';
---
<section id="journey" class="section"><div class="container">
  <SectionHead eyebrow="How it works" title="Feed it from anywhere. Explore it in the app. Ask it back." center />
  <div class="panels">
    <div class="panel" data-reveal>
      <p class="step">1 · Feed it</p>
      <UiFrame title="Any agent" kind="chat"><p class="you">Forward: Electricity bill March.pdf</p><p class="ai">Vendor ESB, €100, due 14 Mar. Matches your monthly schedule (expected €120) and the 60/40 split with Dana. Record it?</p></UiFrame>
      <p>Forward a bill, snap a photo, say "buy milk". The assistant turns it into a typed action and waits for you.</p>
    </div>
    <div class="panel" data-reveal>
      <p class="step">2 · Explore it</p>
      <UiFrame title="Sneat.app · Budget" kind="app"><ul class="rows"><li><span>Electricity</span><span>€100 <small>exp. €120</small></span></li><li><span>School trip · Leo</span><span>€45</span></li><li><span>Swim club · Mia</span><span>€60</span></li></ul></UiFrame>
      <p>The same record in Sneat.app or Sneat.work, beside everything else the household or team keeps.</p>
    </div>
    <div class="panel" data-reveal>
      <p class="step">3 · Ask it back</p>
      <UiFrame title="Any agent" kind="chat"><p class="you">Why are the kids' costs higher next month?</p><p class="ai">Two things: the school trip (€45, 3 Apr) and swim club renewal (€60, 12 Apr). Both are from your own schedules.</p></UiFrame>
      <p>Your agent reads your data through the same facades, in the scope you allow.</p>
    </div>
  </div>
</div></section>
<style>
  .panels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
  .step { font-family: var(--font-mono); color: var(--color-accent-strong); font-size: 0.8rem; }
  .panel > p:last-child { color: var(--color-text-muted); margin-top: 0.9rem; }
  .you, .ai { padding: 0.5rem 0.8rem; border-radius: 12px; margin: 0 0 0.5rem; font-size: 0.85rem; }
  .you { background: var(--color-accent); color: #fff; } .ai { background: var(--color-soft); }
  .rows { list-style: none; padding: 0; margin: 0; } .rows li { display: flex; justify-content: space-between; padding: 0.45rem 0; border-bottom: 1px solid var(--color-border); } small { color: var(--color-text-faint); }
  @media (max-width: 860px) { .panels { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 5: AppsGrid, TrustBlock, DeveloperBridge, AgentsTeaser**

`home/AppsGrid.astro`:
```astro
---
import SectionHead from '../SectionHead.astro';
import StatusPill from '../StatusPill.astro';
import { APPS } from '../../data/apps.ts';
import { capabilitiesForApp } from '../../data/capabilities.ts';
const shown = APPS.filter((a) => ['sneat-app', 'sneat-work', 'sneat-club', 'sneat-money'].includes(a.id));
---
<section id="apps" class="section alt"><div class="container">
  <SectionHead eyebrow="Inside our apps" title="The same assistant, in every Sneat app." lede="Each app shows AI proposals inline, next to the data they touch. Nothing is a separate 'AI tab'." />
  <div class="grid">{shown.map((a) => (
    <article class="app" data-reveal>
      <h3><a href={a.landing ?? a.url}>{a.name}</a></h3><p class="tag">{a.tagline}</p>
      <ul>{capabilitiesForApp(a.id).slice(0, 3).map((c) => <li><span>{c.name}</span><StatusPill status={c.status} /></li>)}</ul>
    </article>))}
  </div>
</div></section>
<style>
  .alt { background: var(--color-bg-2); }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.25rem; }
  .app { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1.5rem; }
  .app h3 a { text-decoration: none; color: inherit; } .tag { color: var(--color-text-muted); }
  ul { list-style: none; padding: 0; margin: 0.75rem 0 0; display: grid; gap: 0.4rem; font-size: 0.9rem; }
  li { display: flex; justify-content: space-between; gap: 0.5rem; align-items: center; }
  @media (max-width: 720px) { .grid { grid-template-columns: 1fr; } }
</style>
```

`home/TrustBlock.astro`:
```astro
---
import SectionHead from '../SectionHead.astro';
const points = [
  ['Typed actions only', 'The model emits actions from a published registry. Application facades execute them. The model never reads or writes the datastore.'],
  ['Propose, then confirm', 'Anything that changes, deletes or spends waits for your confirmation. Read-only questions do not.'],
  ['Your Space, your members', 'Data lives in the Space you own, gated by its membership. No per-user shadow copies.'],
  ['Private storage', 'Keep records in an OpenVaultDB store you control. The assistant reads through the same facades.'],
  ['Your model, your key', 'Claude by default. Bring your own key or provider; the action contract does not change.'],
  ['No anonymous accounts', 'An account exists to connect people. Reading is free of sign-in where it can be; writing is not.'],
];
---
<section id="trust" class="section"><div class="container">
  <SectionHead eyebrow="Trust" title="It cannot do what you did not allow." lede="These are architectural facts, not policies. Read the full description on the trust page." />
  <ul class="points">{points.map(([t, b]) => <li data-reveal><strong>{t}</strong><p>{b}</p></li>)}</ul>
  <p><a class="btn btn-secondary" href="/trust/">How it stays safe →</a></p>
</div></section>
<style>
  .points { list-style: none; padding: 0; margin: 0 0 2rem; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
  li { border-top: 3px solid var(--color-accent); padding-top: 0.9rem; } li p { color: var(--color-text-muted); margin: 0.3rem 0 0; }
  @media (max-width: 860px) { .points { grid-template-columns: 1fr; } }
</style>
```

`home/DeveloperBridge.astro`:
```astro
---
import SectionHead from '../SectionHead.astro';
import StatusPill from '../StatusPill.astro';
import { SKILLS } from '../../data/skills.ts';
import { SITE } from '../../config.ts';
---
<section id="developers" class="section dark"><div class="container grid">
  <div data-reveal>
    <SectionHead eyebrow="Already inside an AI agent?" title="Install the skills. Your agent does the rest." lede="Each skill is a SKILL.md over a CLI you can read. Claude Code, Codex, Hermes, Copilot CLI, Cursor and Gemini CLI." />
    <pre><code>{SITE.cliInstall}
{SITE.pluginMarketplace}
{SITE.pluginInstall}</code></pre>
    <p><a class="btn btn-primary" href="/for-developers/">For developers →</a></p>
  </div>
  <ul class="tiles">{SKILLS.map((s) => <li data-reveal><a href={`/skills/${s.slug}/`}><strong>{s.name}</strong><span>{s.tagline}</span><StatusPill status={s.status} /></a></li>)}</ul>
</div></section>
<style>
  .dark { background: var(--ink-950); color: #fff; }
  .dark :global(.section-head p) { color: rgba(255,255,255,0.75); } .dark :global(.eyebrow) { color: #8ee3d6; }
  .grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 3rem; align-items: center; }
  .tiles { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem; }
  .tiles a { display: grid; gap: 0.35rem; text-decoration: none; color: inherit; border: 1px solid rgba(255,255,255,0.15); border-radius: var(--radius-sm); padding: 1rem; background: rgba(255,255,255,0.04); }
  .tiles span { color: rgba(255,255,255,0.7); font-size: 0.85rem; }
  @media (max-width: 860px) { .grid, .tiles { grid-template-columns: 1fr; } }
</style>
```

`home/AgentsTeaser.astro`:
```astro
---
import SectionHead from '../SectionHead.astro';
import StatusPill from '../StatusPill.astro';
import { AGENTS } from '../../data/agents.ts';
---
<section id="agents" class="section"><div class="container">
  <SectionHead eyebrow="Agents" title="Named agents with a narrow job and a clear 'never'." lede="Each one watches something, proposes something, and states what it will never do on its own." center />
  <ul class="grid">{AGENTS.slice(0, 6).map((a) => <li data-reveal><a href={`/agents/#${a.slug}`}><strong>{a.name}</strong><span>{a.tagline}</span><StatusPill status={a.status} /></a></li>)}</ul>
</div></section>
<style>
  .grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
  a { display: grid; gap: 0.3rem; text-decoration: none; color: inherit; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 1rem; }
  span { color: var(--color-text-muted); font-size: 0.9rem; }
  @media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 6: Assemble index.astro**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import Hero from '../components/home/Hero.astro';
import WaysIn from '../components/home/WaysIn.astro';
import GraphSection from '../components/home/GraphSection.astro';
import Journey from '../components/home/Journey.astro';
import AppsGrid from '../components/home/AppsGrid.astro';
import TrustBlock from '../components/home/TrustBlock.astro';
import DeveloperBridge from '../components/home/DeveloperBridge.astro';
import AgentsTeaser from '../components/home/AgentsTeaser.astro';
import CtaBand from '../components/CtaBand.astro';
import RevealScript from '../components/RevealScript.astro';
import { SITE } from '../config';
import { HERO } from '../data/hero.ts';
---
<BaseLayout title={`${SITE.name} — ${HERO.headline}`} description={SITE.description}>
  <main id="main">
    <Hero /><WaysIn /><GraphSection /><Journey /><AppsGrid /><TrustBlock /><DeveloperBridge /><AgentsTeaser />
    <CtaBand title="Start with the door that suits you." lede="Sneat Chat on the web, @SneatBot on Telegram, or a skill in your own agent." primary={{ href: '/chat', label: 'Open Sneat Chat' }} secondary={{ href: '/skills/', label: 'See the skills' }} />
  </main>
  <RevealScript slot="scripts" />
</BaseLayout>
```

- [ ] **Step 7: Build, test, eyeball**

Run: `pnpm build:site && pnpm test` — expected all pass. Then `pnpm dev` and open the Browser pane at `http://localhost:4321/`; check desktop and 375px; fix layout issues in the component CSS only.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(website): root page — hero, ways in, graph, journey, apps, trust, developer bridge, agents

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 5: Tailored landings — families, work, developers

**Verifies:** sneat-ai-website#ac:tailored-landings
**Depends-On:** 4
**Status:** complete

**Files:**
- Create: `website/src/layouts/TailoredLayout.astro`
- Create: `website/src/pages/for-families.astro`, `website/src/pages/for-work.astro`, `website/src/pages/for-developers.astro`
- Create: `website/src/components/TrustChain.astro`
- Modify: `website/tests/pages.test.mjs`

**Interfaces:**
- `TailoredLayout` props `{ audience: Audience; title: string; description: string; eyebrow: string; headline: string; sub: string; primary: {href,label}; secondary: {href,label}; appIds: AppId[] }` with a default slot rendered between the moments grid and the module list, and a named slot `hero-visual`.
- `TrustChain` no props; renders the seven-node chain diagram: Agent → Skill → sneat CLI → Typed actions → Application facades → DALgo → Your Space.

- [ ] **Step 1: Extend the page test**

Append to `website/tests/pages.test.mjs`:
```js
import { MOMENTS } from '../src/data/moments.ts';

test('tailored landings render, and the families page opens with the relationship graph moment', () => {
  for (const p of ['for-families', 'for-work', 'for-developers']) {
    const html = read(`${p}/index.html`);
    assert.match(html, /class="moments"/, `${p} lacks the moments grid`);
    assert.match(html, /id="modules"/, `${p} lacks the module list`);
  }
  const fam = read('for-families/index.html');
  const first = MOMENTS.filter((m) => m.audience === 'families')[0];
  assert.ok(fam.indexOf(first.title) < fam.indexOf(MOMENTS.filter((m) => m.audience === 'families')[1].title));
  const dev = read('for-developers/index.html');
  assert.match(dev, /Typed actions/);
  assert.match(dev, /sneat convo actions --json/);
});
```

- [ ] **Step 2: TailoredLayout**

```astro
---
import BaseLayout from './BaseLayout.astro';
import MomentCard from '../components/MomentCard.astro';
import CapabilityRow from '../components/CapabilityRow.astro';
import SectionHead from '../components/SectionHead.astro';
import CtaBand from '../components/CtaBand.astro';
import RevealScript from '../components/RevealScript.astro';
import { momentsFor, type Audience } from '../data/moments.ts';
import { capabilitiesForApp } from '../data/capabilities.ts';
import { appById, type AppId } from '../data/apps.ts';
interface Props { audience: Audience; title: string; description: string; eyebrow: string; headline: string; sub: string; primary: { href: string; label: string }; secondary: { href: string; label: string }; appIds: AppId[] }
const { audience, title, description, eyebrow, headline, sub, primary, secondary, appIds } = Astro.props;
const moments = momentsFor(audience);
---
<BaseLayout title={title} description={description}>
  <main id="main">
    <section class="hero"><div class="container grid">
      <div data-reveal><p class="eyebrow">{eyebrow}</p><h1>{headline}</h1><p class="sub">{sub}</p>
        <p class="ctas"><a class="btn btn-primary" href={primary.href}>{primary.label}</a><a class="btn btn-secondary" href={secondary.href}>{secondary.label}</a></p></div>
      <div data-reveal><slot name="hero-visual" /></div>
    </div></section>
    <section class="section"><div class="container">
      <SectionHead eyebrow="Moments" title="What it looks like on a normal day." />
      <div class="moments">{moments.map((m) => <MomentCard moment={m} />)}</div>
    </div></section>
    <slot />
    <section id="modules" class="section alt"><div class="container">
      <SectionHead eyebrow="Modules" title="Every capability, with its status." lede="Statuses are the same on every page of this site and on the roadmap." />
      {appIds.map((id) => <div class="app"><h3>{appById(id)!.name}</h3><ul class="rows">{capabilitiesForApp(id).map((c) => <CapabilityRow capability={c} />)}</ul></div>)}
    </div></section>
    <CtaBand title="Try it the way that suits you." primary={primary} secondary={secondary} />
  </main>
  <RevealScript slot="scripts" />
</BaseLayout>
<style>
  .hero { padding-block: clamp(4rem, 9vw, 6rem) 2rem; }
  .grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 3rem; align-items: center; }
  .sub { font-size: 1.1rem; color: var(--color-text-muted); max-width: 52ch; }
  .ctas { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1.25rem; }
  .moments { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
  .alt { background: var(--color-bg-2); } .rows { list-style: none; padding: 0; margin: 0 0 2rem; }
  @media (max-width: 860px) { .grid, .moments { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 3: TrustChain**

```astro
---
const nodes = ['Your agent', 'SKILL.md', 'sneat CLI', 'Typed actions', 'Application facades', 'DALgo', 'Your Space'];
---
<ol class="chain" aria-label="How a request reaches your data">{nodes.map((n, i) => <li><span>{n}</span>{i < nodes.length - 1 && <i aria-hidden="true">→</i>}</li>)}</ol>
<p class="note">The model sees action definitions and the scope you allow. It never sees the datastore. Read facades return the slice you asked for; write facades run only after a confirmation.</p>
<style>
  .chain { list-style: none; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
  .chain span { display: inline-block; padding: 0.45rem 0.8rem; border-radius: var(--radius-pill); background: var(--color-accent-soft); color: var(--color-accent-strong); font-weight: 600; font-size: 0.85rem; }
  .chain i { margin: 0 0.3rem; color: var(--color-text-faint); font-style: normal; }
  .note { color: var(--color-text-muted); margin-top: 1rem; }
</style>
```

- [ ] **Step 4: The three pages**

`for-families.astro`:
```astro
---
import TailoredLayout from '../layouts/TailoredLayout.astro';
import UiFrame from '../components/UiFrame.astro';
---
<TailoredLayout audience="families" title="Sneat AI for families — an assistant that knows who is who" description="Sneat AI for families: the relationship graph, bills that file themselves, your things on camera, lists by voice. Every change is confirmed by you." eyebrow="For families" headline="It knows the parents of your kid's friend. It still asks before it acts." sub="Sneat.app keeps people, things, money and plans in one private Space. Sneat AI works over that Space from the web, Telegram, or the assistant you already use." primary={{ href: '/chat', label: 'Open Sneat Chat' }} secondary={{ href: 'https://t.me/SneatBot', label: 'Try @SneatBot' }} appIds={['sneat-app', 'sneat-money']}>
  <UiFrame slot="hero-visual" title="Sneat Chat · Family" kind="chat"><p>Which parents from the class trip have I never met?</p><p><em>Four. Two of them are also on Mia's swim team: Priya (Arjun) and Dan (Ella).</em></p></UiFrame>
</TailoredLayout>
```

`for-work.astro`:
```astro
---
import TailoredLayout from '../layouts/TailoredLayout.astro';
import UiFrame from '../components/UiFrame.astro';
---
<TailoredLayout audience="work" title="Sneat AI for work — rituals and data from inside your agent" description="Sneat AI for teams: standups and retros from your coding agent, specs an agent can execute, data questions shown before they run." eyebrow="For work" headline="Standups, retros and data, from wherever you already are." sub="Sneat.work runs the rituals and the flow. Sneat AI drafts and proposes from inside your coding agent; the same typed action posts it." primary={{ href: '/skills/', label: 'Install the skills' }} secondary={{ href: 'https://sneat.work', label: 'See Sneat.work' }} appIds={['sneat-work']}>
  <UiFrame slot="hero-visual" title="Claude Code" kind="terminal"><p>&gt; write my standup</p><p>Done: merged bills-inbox PR, fixed flaky e2e. Today: retro skill. Blockers: none. Post to #team? [y/N]</p></UiFrame>
</TailoredLayout>
```

`for-developers.astro`:
```astro
---
import TailoredLayout from '../layouts/TailoredLayout.astro';
import UiFrame from '../components/UiFrame.astro';
import TrustChain from '../components/TrustChain.astro';
import InstallBlock from '../components/InstallBlock.astro';
import SectionHead from '../components/SectionHead.astro';
import { SKILLS } from '../data/skills.ts';
const sneat = SKILLS.find((s) => s.slug === 'sneat')!;
---
<TailoredLayout audience="developers" title="Sneat AI for developers — skills over CLIs you can read" description="Agent skills for WB, SpecScore, DataTug and the sneat CLI. Typed actions, propose-then-confirm, and a CLI you can audit." eyebrow="For developers" headline="Skills over CLIs you can read. The same skill runs your life." sub="WB, SpecScore and DataTug ship Agent Skills today. The sneat skill uses the same shape to reach your contacts, lists and calendar, through typed actions you confirm." primary={{ href: '/skills/', label: 'All skills' }} secondary={{ href: 'https://sneat.dev', label: 'Sneat.dev' }} appIds={['sneat-dev']}>
  <UiFrame slot="hero-visual" title="sneat convo actions --json" kind="terminal"><pre style="margin:0;border:0;padding:0;background:transparent">{`[{"id":"contacts.add","scope":"contactus","confirm":false},
 {"id":"contacts.delete","scope":"contactus","confirm":true},
 {"id":"lists.item.add","scope":"listus","confirm":false},
 {"id":"calendar.add","scope":"calendarius","confirm":false}]`}</pre></UiFrame>
  <section class="section"><div class="container">
    <SectionHead eyebrow="The chain" title="Typed actions, not prompts with permissions." lede="Every surface, from Telegram to your terminal, goes through the same registry. That is why a skill can stay thin." />
    <TrustChain />
  </div></section>
  <section class="section alt"><div class="container">
    <SectionHead eyebrow="Start here" title="Install the sneat skill." />
    <InstallBlock prerequisite={sneat.prerequisite} install={sneat.install} />
  </div></section>
</TailoredLayout>
<style>.alt { background: var(--color-bg-2); }</style>
```

- [ ] **Step 5: Build, test, commit**

Run: `pnpm build:site && pnpm test` — expected all pass.
```bash
git add -A && git commit -m "feat(website): tailored landings for families, work and developers

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 6: Skills hub, per-skill pages, agents, trust, roadmap

**Verifies:** sneat-ai-website#ac:skills-hub-data, sneat-ai-website#ac:roadmap-status-consistency
**Depends-On:** 5
**Status:** complete

**Files:**
- Create: `website/src/pages/skills/index.astro`, `website/src/pages/skills/[slug].astro`, `website/src/pages/agents.astro`, `website/src/pages/trust.astro`, `website/src/pages/roadmap.astro`
- Modify: `website/tests/pages.test.mjs`

- [ ] **Step 1: Extend tests**

```js
import { SKILLS } from '../src/data/skills.ts';
import { CAPABILITIES, STATUS_LABEL } from '../src/data/capabilities.ts';
import { AGENTS } from '../src/data/agents.ts';

test('skills hub and per-skill pages list every skill with an install snippet and a status', () => {
  const hub = read('skills/index.html');
  for (const s of SKILLS) {
    assert.match(hub, new RegExp(`href="/skills/${s.slug}/"`));
    const page = read(`skills/${s.slug}/index.html`);
    assert.match(page, /<pre><code>/);
    assert.match(page, new RegExp(STATUS_LABEL[s.status]));
    assert.match(page, new RegExp(s.skillSource.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('roadmap lists every capability with the same status label used elsewhere', () => {
  const road = read('roadmap/index.html');
  for (const c of CAPABILITIES) {
    const i = road.indexOf(`id="${c.id}"`);
    assert.ok(i >= 0, `roadmap lacks ${c.id}`);
    assert.ok(road.slice(i, i + 1500).includes(STATUS_LABEL[c.status]), `status mismatch for ${c.id}`);
  }
});

test('agents page names every agent and its never-alone rule', () => {
  const html = read('agents/index.html');
  for (const a of AGENTS) { assert.match(html, new RegExp(`id="${a.slug}"`)); assert.ok(html.includes(a.neverAlone.slice(0, 30))); }
});

test('trust page exists and states the storage isolation fact', () => {
  assert.match(read('trust/index.html'), /never (reads or writes|touches) the datastore/);
});
```

- [ ] **Step 2: skills/index.astro**

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
import SectionHead from '../../components/SectionHead.astro';
import StatusPill from '../../components/StatusPill.astro';
import TrustChain from '../../components/TrustChain.astro';
import CtaBand from '../../components/CtaBand.astro';
import { SKILLS, AGENT_LABEL } from '../../data/skills.ts';
---
<BaseLayout title="Sneat AI skills — for Claude Code, Codex, Hermes, Copilot, Cursor and Gemini" description="Agent Skills for the sneat CLI, WB, SpecScore and DataTug. Thin SKILL.md files over CLIs you can read.">
  <main id="main">
    <section class="section"><div class="container">
      <SectionHead eyebrow="Skills" title="Thin skills over CLIs you can read." lede="A skill is a SKILL.md with instructions and no business logic. Install it in the agent you use; the CLI does the work and the typed-action registry decides what needs a confirmation." />
      <ul class="grid">{SKILLS.map((s) => <li><a href={`/skills/${s.slug}/`}><h3>{s.name}</h3><p>{s.tagline}</p><p class="agents">{s.install.map((i) => AGENT_LABEL[i.agent]).join(' · ')}</p><StatusPill status={s.status} /></a></li>)}</ul>
    </div></section>
    <section class="section alt"><div class="container"><SectionHead eyebrow="Why thin works" title="Every skill ends at the same registry." /><TrustChain /></div></section>
    <CtaBand title="Not a developer?" lede="Sneat Chat on the web and @SneatBot on Telegram reach the same actions without a terminal." primary={{ href: '/chat', label: 'Open Sneat Chat' }} />
  </main>
</BaseLayout>
<style>
  .grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.25rem; }
  .grid a { display: grid; gap: 0.4rem; text-decoration: none; color: inherit; border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1.5rem; }
  .grid p { margin: 0; color: var(--color-text-muted); } .agents { font-size: 0.8rem; font-family: var(--font-mono); }
  .alt { background: var(--color-bg-2); }
  @media (max-width: 720px) { .grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 3: skills/[slug].astro**

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
import SectionHead from '../../components/SectionHead.astro';
import StatusPill from '../../components/StatusPill.astro';
import InstallBlock from '../../components/InstallBlock.astro';
import CapabilityRow from '../../components/CapabilityRow.astro';
import TrustChain from '../../components/TrustChain.astro';
import UiFrame from '../../components/UiFrame.astro';
import { SKILLS } from '../../data/skills.ts';
import { capabilityById } from '../../data/capabilities.ts';
export function getStaticPaths() { return SKILLS.map((s) => ({ params: { slug: s.slug }, props: { skill: s } })); }
const { skill } = Astro.props;
const caps = skill.capabilities.map((id) => capabilityById(id)!);
const jsonld = [{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: `${skill.name} skill`, applicationCategory: 'DeveloperApplication', operatingSystem: 'macOS, Linux', url: `https://sneat.ai/skills/${skill.slug}/`, softwareHelp: skill.docs, downloadUrl: skill.repo, offers: { '@type': 'Offer', price: '0' } }];
---
<BaseLayout title={`${skill.name} skill — ${skill.tagline}`} description={skill.blurb} jsonld={jsonld}>
  <main id="main">
    <section class="section"><div class="container grid">
      <div><p class="eyebrow">Skill · <StatusPill status={skill.status} /></p><h1>{skill.name}</h1><p class="sub">{skill.blurb}</p>
        <p class="links"><a href={skill.skillSource}>Read the SKILL.md</a> · <a href={skill.repo}>Repository</a> · <a href={skill.docs}>Docs</a></p></div>
      <UiFrame title="Example" kind="chat">{skill.example.map((e) => <p class={e.from}>{e.text}{e.action && <code class="act">{e.action}</code>}</p>)}</UiFrame>
    </div></section>
    <section class="section alt"><div class="container"><SectionHead eyebrow="Install" title="Pick your agent." /><InstallBlock prerequisite={skill.prerequisite} install={skill.install} /></div></section>
    <section class="section"><div class="container"><SectionHead eyebrow="What it reaches" title="Capabilities behind this skill." /><ul class="rows">{caps.map((c) => <CapabilityRow capability={c} />)}</ul></div></section>
    <section class="section alt"><div class="container"><SectionHead eyebrow="The chain" title="How a request reaches your data." /><TrustChain /></div></section>
  </main>
</BaseLayout>
<style>
  .grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 3rem; align-items: center; }
  .sub { color: var(--color-text-muted); font-size: 1.1rem; } .alt { background: var(--color-bg-2); }
  .you, .agent { padding: 0.5rem 0.8rem; border-radius: 12px; margin: 0 0 0.5rem; font-size: 0.9rem; } .you { background: var(--color-accent); color: #fff; } .agent { background: var(--color-soft); }
  .act { display: block; margin-top: 0.3rem; font-size: 0.75rem; color: var(--color-text-faint); }
  .rows { list-style: none; padding: 0; margin: 0; }
  @media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 4: agents.astro, trust.astro, roadmap.astro**

`agents.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import SectionHead from '../components/SectionHead.astro';
import StatusPill from '../components/StatusPill.astro';
import ChannelBadges from '../components/ChannelBadges.astro';
import { AGENTS } from '../data/agents.ts';
import { appById } from '../data/apps.ts';
---
<BaseLayout title="Sneat AI agents — narrow jobs, clear limits" description="Bills, Assets, Contacts, Standup, Retro and Sourcer agents: what each watches, proposes and never does on its own.">
  <main id="main"><section class="section"><div class="container">
    <SectionHead eyebrow="Agents" title="Each agent has a narrow job and a clear 'never'." lede="An agent here is a named bundle of typed actions with a watch, a proposal and a limit. The limit is enforced by the runtime, not by the prompt." />
    <ul class="list">{AGENTS.map((a) => <li id={a.slug}><header><h2>{a.name}</h2><StatusPill status={a.status} /></header><p class="tag">{a.tagline}</p>
      <dl><div><dt>Watches</dt><dd>{a.watches}</dd></div><div><dt>Proposes</dt><dd>{a.proposes}</dd></div><div><dt>Never on its own</dt><dd>{a.neverAlone}</dd></div></dl>
      <p class="meta">In {a.apps.map((id) => appById(id)!.name).join(', ')}</p><ChannelBadges channels={a.channels} /></li>)}</ul>
  </div></section></main>
</BaseLayout>
<style>
  .list { list-style: none; padding: 0; margin: 0; display: grid; gap: 1.5rem; }
  li { border: 1px solid var(--color-border); border-radius: var(--radius); padding: 1.5rem; }
  header { display: flex; justify-content: space-between; align-items: center; } h2 { margin: 0; font-size: 1.4rem; }
  .tag { color: var(--color-text-muted); } dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin: 1rem 0; }
  dt { font-family: var(--font-mono); font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-accent-strong); } dd { margin: 0.2rem 0 0; }
  .meta { font-size: 0.85rem; color: var(--color-text-faint); }
  @media (max-width: 860px) { dl { grid-template-columns: 1fr; } }
</style>
```

`trust.astro` — long-form page with these H2 sections and the copy under each (write it fully in the page; the test checks the isolation sentence):
1. **The typed-action contract.** "The model emits actions from a published registry (`sneat convo actions --json`). Each action has a scope, parameters and a confirmation flag. The runtime validates every action before anything runs."
2. **Propose, then confirm.** "Actions that create, change, delete or spend are proposals until you confirm. Reads are not. Destructive actions always confirm, even when an agent is told to auto-approve."
3. **Storage isolation.** "The model never reads or writes the datastore. Application facades do, the same ones the apps use. The model receives action definitions and the slice of data the scope allows."
4. **Space-bounded data.** "Records belong to a Space, and access follows that Space's membership. There is no per-user shadow copy for the assistant."
5. **Private storage.** "OpenVaultDB lets a Space keep its records in a store you control. Sneat AI reads through the same facades; it does not receive a copy."
6. **Your model, your key.** "Claude by default. Bring your own key or provider. The action contract does not change with the model."
7. **No anonymous accounts.** "An account exists to connect people. Reading public things needs no sign-in; writing does. We do not create anonymous accounts."
8. **What we log.** "Actions and confirmations, so you can see what changed and why. Not your conversations for training."
Include `TrustChain` after section 3 and a closing `CtaBand`.

`roadmap.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import SectionHead from '../components/SectionHead.astro';
import CapabilityRow from '../components/CapabilityRow.astro';
import StatusPill from '../components/StatusPill.astro';
import { APPS } from '../data/apps.ts';
import { capabilitiesForApp, STATUSES } from '../data/capabilities.ts';
---
<BaseLayout title="Sneat AI roadmap — every capability and its status" description="Live, beta, coming soon, roadmap and vision: every Sneat AI capability with the status shown everywhere else on this site.">
  <main id="main"><section class="section"><div class="container">
    <SectionHead eyebrow="Roadmap" title="What is live, what is next, what is a vision." lede="This page is generated from the same data as every badge on the site. If a status changes, it changes everywhere." />
    <p class="legend">{STATUSES.map((s) => <StatusPill status={s} />)}</p>
    {APPS.map((a) => <section><h2>{a.name}</h2><ul class="rows">{capabilitiesForApp(a.id).map((c) => <CapabilityRow capability={c} />)}</ul></section>)}
  </div></section></main>
</BaseLayout>
<style>.legend { display: flex; gap: 0.5rem; flex-wrap: wrap; } .rows { list-style: none; padding: 0; margin: 0 0 2rem; } h2 { margin-top: 2.5rem; }</style>
```

- [ ] **Step 5: Build, test, commit**

Run: `pnpm build:site && pnpm test` — expected all pass.
```bash
git add -A && git commit -m "feat(website): skills hub and pages, agents, trust, roadmap

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 7: Machine-readable surfaces — llms.txt, llms-full.txt, JSON-LD

**Verifies:** sneat-ai-website#ac:llms-surfaces
**Depends-On:** 6
**Status:** complete

**Files:**
- Create: `website/src/lib/llms.ts`, `website/src/pages/llms.txt.ts`, `website/src/pages/llms-full.txt.ts`
- Modify: `website/src/layouts/BaseLayout.astro` (site-wide JSON-LD)
- Test: `website/tests/llms.test.mjs`

**Interfaces:**
- `buildLlmsIndex(): string` and `buildLlmsFull(): string` in `website/src/lib/llms.ts`.

- [ ] **Step 1: Failing tests**

`website/tests/llms.test.mjs`:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SKILLS } from '../src/data/skills.ts';
import { AGENTS } from '../src/data/agents.ts';
import { CAPABILITIES, STATUS_LABEL } from '../src/data/capabilities.ts';
const dist = new URL('../dist/', import.meta.url).pathname;
const read = (p) => readFileSync(join(dist, p), 'utf8');

test('llms.txt is a short index with the canonical sections', () => {
  const t = read('llms.txt');
  assert.match(t, /^# Sneat AI/);
  for (const p of ['/for-families/', '/for-work/', '/for-developers/', '/skills/', '/trust/', '/roadmap/', '/llms-full.txt']) assert.ok(t.includes(`https://sneat.ai${p}`), p);
});

test('llms-full.txt names every skill, agent and capability with its status', () => {
  const t = read('llms-full.txt');
  for (const s of SKILLS) assert.ok(t.includes(`## Skill: ${s.name}`) && t.includes(s.skillSource));
  for (const a of AGENTS) assert.ok(t.includes(`## Agent: ${a.name}`) && t.includes(a.neverAlone));
  for (const c of CAPABILITIES) assert.ok(t.includes(`- ${c.name} [${STATUS_LABEL[c.status]}]`), c.id);
});

test('no page uses the forbidden words', () => {
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
  for (const p of walk(dist)) assert.doesNotMatch(readFileSync(p, 'utf8'), /revolutionary|best-in-class|magic/i, p);
});
```

- [ ] **Step 2: llms.ts and the two endpoints**

`website/src/lib/llms.ts`:
```ts
import { SITE } from '../config.ts';
import { APPS } from '../data/apps.ts';
import { CAPABILITIES, STATUS_LABEL, capabilitiesForApp } from '../data/capabilities.ts';
import { SKILLS, AGENT_LABEL } from '../data/skills.ts';
import { AGENTS } from '../data/agents.ts';
import { CHANNELS } from '../data/channels.ts';

const U = (p: string) => `${SITE.url}${p}`;

export function buildLlmsIndex(): string {
  return [
    `# Sneat AI`,
    ``,
    `> ${SITE.description}`,
    ``,
    `Sneat AI is the AI layer of the Sneat ecosystem (Sneat.app for families, Sneat.work for teams, Sneat.club for clubs, Sneat.money brands, Sneat.dev tools). It acts only through typed actions validated by a runtime; the model never accesses storage. Statuses on this site are honest: live, beta, coming soon, roadmap, vision.`,
    ``,
    `## Pages`,
    `- [Home](${U('/')}): consumer-first overview`,
    `- [For families](${U('/for-families/')}): relationship graph, bills, assets, lists, calendar`,
    `- [For work](${U('/for-work/')}): standups, retros, specs, data`,
    `- [For developers](${U('/for-developers/')}): agent skills over CLIs`,
    `- [Skills](${U('/skills/')}): install for Claude Code, Codex, Hermes, Copilot CLI, Cursor, Gemini CLI`,
    ...SKILLS.map((s) => `- [${s.name} skill](${U(`/skills/${s.slug}/`)}): ${s.tagline} Source: ${s.skillSource}`),
    `- [Agents](${U('/agents/')}): named agents with limits`,
    `- [Trust](${U('/trust/')}): typed actions, propose-then-confirm, storage isolation`,
    `- [Roadmap](${U('/roadmap/')}): every capability with status`,
    `- [Sneat Chat](${U('/chat')}): web chat (mockup)`,
    ``,
    `## Full content`,
    `- [llms-full.txt](${U('/llms-full.txt')})`,
    ``,
    `## Install`,
    '```',
    SITE.cliInstall, SITE.pluginMarketplace, SITE.pluginInstall,
    '```',
  ].join('\n');
}

export function buildLlmsFull(): string {
  const out: string[] = [buildLlmsIndex(), '', '# Channels', ...CHANNELS.map((c) => `- ${c.name} [${STATUS_LABEL[c.status]}]: ${c.blurb}`), ''];
  for (const s of SKILLS) {
    out.push(`## Skill: ${s.name}`, s.blurb, `Status: ${STATUS_LABEL[s.status]}`, `Repository: ${s.repo}`, `Docs: ${s.docs}`, `SKILL.md: ${s.skillSource}`, `Prerequisite: ${s.prerequisite}`);
    for (const i of s.install) out.push(`Install (${AGENT_LABEL[i.agent]}):`, '```', i.snippet, '```');
    out.push('');
  }
  for (const a of AGENTS) out.push(`## Agent: ${a.name}`, a.tagline, `Watches: ${a.watches}`, `Proposes: ${a.proposes}`, `Never on its own: ${a.neverAlone}`, `Status: ${STATUS_LABEL[a.status]}`, '');
  out.push('# Capabilities by app');
  for (const app of APPS) { out.push(`## ${app.name} (${app.url})`, app.blurb); for (const c of capabilitiesForApp(app.id)) out.push(`- ${c.name} [${STATUS_LABEL[c.status]}]: ${c.blurb}${c.source ? ` (source: ${c.source})` : ''}`); out.push(''); }
  out.push(`Total capabilities: ${CAPABILITIES.length}`);
  return out.join('\n');
}
```

`website/src/pages/llms.txt.ts`:
```ts
import type { APIRoute } from 'astro';
import { buildLlmsIndex } from '../lib/llms.ts';
export const GET: APIRoute = () => new Response(buildLlmsIndex(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
```

`website/src/pages/llms-full.txt.ts`: same shape with `buildLlmsFull`.

- [ ] **Step 3: Site-wide JSON-LD**

In `website/src/layouts/BaseLayout.astro`, build a default node list and pass it merged with page `jsonld`:
```ts
const siteJsonld = [
  { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Sneat AI', applicationCategory: 'ProductivityApplication', operatingSystem: 'Web, macOS, Linux', url: 'https://sneat.ai', description: site.description, offers: { '@type': 'Offer', price: '0' }, publisher: { '@type': 'Organization', name: 'Sneat Co.', url: 'https://sneat.co' } },
];
```
and pass `jsonld={[...siteJsonld, ...jsonld]}`.

- [ ] **Step 4: Build, test, commit**

Run: `pnpm build:site && pnpm test` — expected all pass, `dist/llms.txt` and `dist/llms-full.txt` exist.
```bash
git add -A && git commit -m "feat(website): llms.txt, llms-full.txt and site-wide JSON-LD

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 8: Sneat Chat mockup — Angular + PrimeNG scaffold, shell, mock data

**Verifies:** sneat-ai-website#ac:chat-desktop, sneat-ai-website#ac:chat-mobile
**Depends-On:** 1
**Status:** complete

**Files:**
- Create: `chat/` via Angular CLI, then `chat/src/app/app.config.ts`, `chat/src/app/app.ts`, `chat/src/app/chat-store.ts`, `chat/src/app/mock/conversation.ts`, `chat/src/app/shell/shell.ts` (+ `.html`, `.scss`), `chat/src/app/rail/space-rail.ts`, `chat/src/app/context/context-panel.ts`, `chat/src/app/composer/composer.ts`
- Test: `chat/src/app/shell/shell.spec.ts`

**Interfaces:**
- `ChatStore` (injectable, signals): `space: WritableSignal<SpaceId>`, `messages: Signal<Message[]>`, `scopes: WritableSignal<Record<ScopeId, boolean>>`, `model: WritableSignal<string>`, `confirm(id: string)`, `cancel(id: string)`, `send(text: string)`.
- `Message` union: `{ id; from: 'you' | 'ai'; text }` | `{ id; kind: 'action'; title; detail; state: 'proposed' | 'confirmed' | 'cancelled' }` | `{ id; kind: 'event' | 'list' | 'asset' | 'graph'; data: … }` (exact shapes below).

- [ ] **Step 1: Scaffold**

Run from the repo root:
```bash
pnpm dlx @angular/cli@22.1.5 new chat --directory chat --standalone --style scss --routing false --skip-git --package-manager pnpm --ssr false --zoneless
cd chat && pnpm add primeng@22.1.0 @primeuix/themes@^3.0.0 primeicons@^8.0.0
```
Then edit `chat/package.json`: set `"name": "sneat-ai-chat"`, `"build": "ng build --configuration production --base-href /chat/"`, `"test": "ng test --watch=false"`. In `chat/angular.json` set `"outputPath": "dist/chat"` and `"outputHashing": "all"`. Pin `typescript` to `6.0.3` if the CLI generated a different range (`pnpm add -D typescript@6.0.3`).

- [ ] **Step 2: app.config.ts and styles**

`chat/src/app/app.config.ts`:
```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideBrowserGlobalErrorListeners(),
    providePrimeNG({ theme: { preset: Aura, options: { darkModeSelector: '.sneat-dark' } } }),
  ],
};
```
`chat/src/styles.scss`: `@import 'primeicons/primeicons.css';` plus `:root { --sneat-accent: #0f766e; }`, `body { margin: 0; font-family: Inter, system-ui, sans-serif; }`.

- [ ] **Step 3: Mock data and store**

`chat/src/app/mock/conversation.ts`:
```ts
export type SpaceId = 'family' | 'private' | 'work';
export type ScopeId = 'contacts' | 'calendar' | 'lists' | 'budget' | 'assets';
export interface TextMessage { id: string; kind: 'text'; from: 'you' | 'ai'; text: string }
export interface ActionMessage { id: string; kind: 'action'; title: string; detail: string; state: 'proposed' | 'confirmed' | 'cancelled' }
export interface EventCard { id: string; kind: 'event'; data: { title: string; when: string; who: string[] } }
export interface ListCard { id: string; kind: 'list'; data: { name: string; items: { text: string; done: boolean }[] } }
export interface AssetCard { id: string; kind: 'asset'; data: { name: string; model: string; value: string; nextService: string } }
export interface GraphCard { id: string; kind: 'graph'; data: { question: string; people: { name: string; path: string }[] } }
export type Message = TextMessage | ActionMessage | EventCard | ListCard | AssetCard | GraphCard;

export const SPACES: { id: SpaceId; name: string; icon: string }[] = [
  { id: 'family', name: 'Family', icon: 'pi pi-home' }, { id: 'private', name: 'Private', icon: 'pi pi-lock' }, { id: 'work', name: 'Work', icon: 'pi pi-briefcase' },
];
export const CONVERSATIONS: Record<SpaceId, Message[]> = {
  family: [
    { id: 'f1', kind: 'text', from: 'you', text: 'Who can drive Mia\'s friends to Saturday\'s match?' },
    { id: 'f2', kind: 'graph', data: { question: 'Parents with a car, free Saturday 10:00', people: [ { name: 'Anna', path: 'Mia → Leo (Class 3B) → Anna, Leo\'s mum' }, { name: 'Tom', path: 'Mia → Sofia (swim team) → Tom, Sofia\'s dad' }, { name: 'Priya', path: 'Mia → Arjun (Class 3B) → Priya, Arjun\'s mum' } ] } },
    { id: 'f3', kind: 'action', title: 'Send 3 messages asking for a lift', detail: 'To Anna, Tom and Priya via Telegram. Text: "Could you drive on Saturday at 10? Match at Riverside." Nothing is sent until you confirm.', state: 'proposed' },
    { id: 'f4', kind: 'text', from: 'you', text: 'Forwarded: Electricity bill March.pdf' },
    { id: 'f5', kind: 'action', title: 'Record electricity bill €100 for March', detail: 'Vendor ESB, due 14 Mar. Matches monthly schedule (expected €120). Split 60/40 with Dana.', state: 'proposed' },
    { id: 'f6', kind: 'event', data: { title: 'Dentist · Leo', when: 'Tue 9:00', who: ['Leo', 'Anna'] } },
    { id: 'f7', kind: 'list', data: { name: 'Groceries', items: [ { text: 'Milk', done: false }, { text: 'Bread', done: true }, { text: 'Apples', done: false } ] } },
    { id: 'f8', kind: 'asset', data: { name: 'Boiler', model: 'Vaillant ecoTEC plus 831', value: '€1,200 (basis: 2019 purchase, 6y depreciation)', nextService: 'Proposed 12 Oct' } },
  ],
  private: [ { id: 'p1', kind: 'text', from: 'ai', text: 'This Space is only you. Ask anything or forward something.' } ],
  work: [
    { id: 'w1', kind: 'text', from: 'you', text: 'Draft my standup.' },
    { id: 'w2', kind: 'action', title: 'Post standup to #team', detail: 'Done: merged bills-inbox PR, fixed flaky e2e. Today: retro skill. Blockers: none.', state: 'proposed' },
  ],
};
export const SCOPES: { id: ScopeId; name: string }[] = [
  { id: 'contacts', name: 'Contacts' }, { id: 'calendar', name: 'Calendar' }, { id: 'lists', name: 'Lists' }, { id: 'budget', name: 'Budget' }, { id: 'assets', name: 'Assets' },
];
export const MODELS = ['Claude (default)', 'Claude · your key', 'Other provider · your key'];
```

`chat/src/app/chat-store.ts`:
```ts
import { Injectable, computed, signal } from '@angular/core';
import { CONVERSATIONS, type Message, type ScopeId, type SpaceId, MODELS } from './mock/conversation';

@Injectable({ providedIn: 'root' })
export class ChatStore {
  readonly space = signal<SpaceId>('family');
  private readonly all = signal<Record<SpaceId, Message[]>>(structuredClone(CONVERSATIONS));
  readonly messages = computed(() => this.all()[this.space()]);
  readonly scopes = signal<Record<ScopeId, boolean>>({ contacts: true, calendar: true, lists: true, budget: true, assets: false });
  readonly model = signal<string>(MODELS[0]);

  private patch(id: string, fn: (m: Message) => Message) {
    this.all.update((all) => ({ ...all, [this.space()]: all[this.space()].map((m) => (m.id === id ? fn(m) : m)) }));
  }
  confirm(id: string) { this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'confirmed' } : m)); }
  cancel(id: string) { this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'cancelled' } : m)); }
  send(text: string) {
    const t = text.trim(); if (!t) return;
    const id = `u${Date.now()}`;
    this.all.update((all) => ({ ...all, [this.space()]: [...all[this.space()], { id, kind: 'text', from: 'you', text: t }, { id: `${id}-ai`, kind: 'text', from: 'ai', text: 'This is a mockup. In the product this becomes a typed action you confirm.' }] }));
  }
}
```

- [ ] **Step 4: Shell, rail, context panel, composer**

`shell.html` (three-column CSS grid; PrimeNG `p-drawer` for rail and panel below 900px):
```html
<div class="shell" [class.shell--mobile]="isMobile()">
  @if (isMobile()) {
    <p-toolbar class="topbar"><ng-template #start><p-button icon="pi pi-bars" [text]="true" (onClick)="railOpen.set(true)" ariaLabel="Spaces" /></ng-template><ng-template #center><strong>Sneat Chat</strong></ng-template><ng-template #end><p-button icon="pi pi-sliders-h" [text]="true" (onClick)="panelOpen.set(true)" ariaLabel="Context" /></ng-template></p-toolbar>
    <p-drawer [(visible)]="railOpen" position="left"><app-space-rail /></p-drawer>
    <p-drawer [(visible)]="panelOpen" position="right"><app-context-panel /></p-drawer>
  } @else {
    <aside class="rail"><app-space-rail /></aside>
  }
  <main class="thread"><app-thread /><app-composer /></main>
  @if (!isMobile()) { <aside class="panel"><app-context-panel /></aside> }
</div>
```
`shell.ts` uses a `signal(window.matchMedia('(max-width: 900px)').matches)` updated by a `matchMedia` listener; `railOpen`/`panelOpen` are `signal(false)`. Imports `Toolbar`, `Button`, `Drawer` from PrimeNG (`primeng/toolbar`, `primeng/button`, `primeng/drawer`).

`space-rail.ts`: renders `SPACES` as a `p-listbox`-style list (use `primeng/listbox` with `optionLabel="name"`), bound to `store.space`; below it "Conversations" (static: "Saturday match", "March bills", "Leo's dentist") and "Agents" (Bills, Assets, Contacts with `p-tag`).

`context-panel.ts`: "What the model can see" with a `p-toggleswitch` per scope bound to `store.scopes`; "Model" as `p-select` over `MODELS` bound to `store.model`; "Channels" as `p-tag`s: Web, Telegram, WhatsApp (severity "secondary"), CLI.

`composer.ts`: `p-inputgroup` with `p-button icon="pi pi-paperclip"`, an `input pInputText`, `p-button icon="pi pi-microphone"`, `p-button icon="pi pi-send"` calling `store.send(value)`; Enter also sends.

- [ ] **Step 5: Shell test**

`chat/src/app/shell/shell.spec.ts`:
```ts
import { TestBed } from '@angular/core/testing';
import { Shell } from './shell';
import { appConfig } from '../app.config';

describe('Shell', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [Shell], providers: appConfig.providers }));
  it('renders rail, thread and panel on desktop', () => {
    window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as any;
    const f = TestBed.createComponent(Shell); f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.rail')).toBeTruthy();
    expect(el.querySelector('.thread')).toBeTruthy();
    expect(el.querySelector('.panel')).toBeTruthy();
  });
  it('collapses to one column with drawers on mobile', () => {
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as any;
    const f = TestBed.createComponent(Shell); f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('.rail')).toBeNull();
    expect(el.querySelector('.panel')).toBeNull();
    expect(el.querySelector('p-drawer')).toBeTruthy();
  });
});
```
Note: `app-thread` is created in Task 9; for this task register a placeholder `Thread` component that renders `<div class="messages"></div>` so the shell compiles.

- [ ] **Step 6: Run, build, commit**

Run from `chat/`: `pnpm test` — expected 2 passing. `pnpm build` — expected `chat/dist/chat/browser/index.html` with `<base href="/chat/">`.
```bash
git add -A && git commit -m "feat(chat): Angular + PrimeNG scaffold, three-column shell, mock store

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 9: Sneat Chat mockup — thread, cards and confirm interaction

**Verifies:** sneat-ai-website#ac:chat-desktop
**Depends-On:** 8
**Status:** complete

**Files:**
- Create: `chat/src/app/thread/thread.ts`, `chat/src/app/thread/action-card.ts`, `chat/src/app/thread/data-card.ts`, `chat/src/app/thread/graph-card.ts`
- Test: `chat/src/app/thread/action-card.spec.ts`

- [ ] **Step 1: Failing test**

```ts
import { TestBed } from '@angular/core/testing';
import { ActionCard } from './action-card';
import { ChatStore } from '../chat-store';
import { appConfig } from '../app.config';

describe('ActionCard', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [ActionCard], providers: appConfig.providers }));
  it('flips to confirmed locally when Confirm is clicked and performs no network call', async () => {
    const store = TestBed.inject(ChatStore);
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const f = TestBed.createComponent(ActionCard);
    f.componentRef.setInput('message', store.messages().find((m) => m.id === 'f3'));
    f.detectChanges();
    (f.nativeElement.querySelector('[data-action="confirm"]') as HTMLButtonElement).click();
    await f.whenStable(); f.detectChanges();
    expect(store.messages().find((m) => m.id === 'f3')).toMatchObject({ state: 'confirmed' });
    expect(f.nativeElement.textContent).toContain('Confirmed');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: ActionCard**

```ts
import { Component, inject, input } from '@angular/core';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { ChatStore } from '../chat-store';
import type { ActionMessage } from '../mock/conversation';

@Component({
  selector: 'app-action-card', imports: [Card, Button, Tag],
  template: `
    <p-card class="action" [class.done]="message().state !== 'proposed'">
      <ng-template #title><span>{{ message().title }}</span>
        <p-tag [value]="label()" [severity]="message().state === 'confirmed' ? 'success' : message().state === 'cancelled' ? 'secondary' : 'warn'" /></ng-template>
      <p class="detail">{{ message().detail }}</p>
      @if (message().state === 'proposed') {
        <div class="actions">
          <p-button label="Confirm" icon="pi pi-check" data-action="confirm" (onClick)="store.confirm(message().id)" />
          <p-button label="Edit" icon="pi pi-pencil" [outlined]="true" />
          <p-button label="Cancel" icon="pi pi-times" [text]="true" severity="secondary" data-action="cancel" (onClick)="store.cancel(message().id)" />
        </div>
      }
    </p-card>`,
  styles: `.detail { color: var(--p-text-muted-color); } .actions { display: flex; gap: .5rem; flex-wrap: wrap; } .done { opacity: .85; }`,
})
export class ActionCard {
  readonly store = inject(ChatStore);
  readonly message = input.required<ActionMessage>();
  label() { const s = this.message().state; return s === 'proposed' ? 'Proposed · nothing changed yet' : s === 'confirmed' ? 'Confirmed' : 'Cancelled'; }
}
```

- [ ] **Step 3: DataCard and GraphCard**

`data-card.ts` renders by `message().kind`: `event` (title, when, `p-chip` per person), `list` (`p-checkbox` per item, disabled), `asset` (name, model, value, next service with a `p-tag` "Proposed"). `graph-card.ts` renders the question and a `p-timeline`-free simple list: name in bold, the relationship path in muted mono text, and a note "Answer cites the path through your graph."

- [ ] **Step 4: Thread**

```ts
@Component({ selector: 'app-thread', imports: [ActionCard, DataCard, GraphCard], template: `
  <div class="messages">
    @for (m of store.messages(); track m.id) {
      @switch (m.kind) {
        @case ('text') { <p class="bubble" [class.you]="m.from === 'you'">{{ m.text }}</p> }
        @case ('action') { <app-action-card [message]="m" /> }
        @case ('graph') { <app-graph-card [message]="m" /> }
        @default { <app-data-card [message]="m" /> }
      }
    }
  </div>` , styles: `.messages { display: grid; gap: .75rem; padding: 1rem; } .bubble { max-width: 70%; padding: .6rem .9rem; border-radius: 14px; background: var(--p-surface-100); margin: 0; } .you { margin-left: auto; background: var(--sneat-accent); color: #fff; }` })
export class Thread { readonly store = inject(ChatStore); }
```

- [ ] **Step 5: Run tests, build, visual check, commit**

Run from `chat/`: `pnpm test` (expected 3 passing) and `pnpm build`. Then `pnpm start` and open the Browser pane at `http://localhost:4200/`; verify three columns at desktop and drawers at 375px via `resize_window`. Take one screenshot of each.
```bash
git add -A && git commit -m "feat(chat): thread with confirm cards, data cards and graph answer card

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
```

---

### Task 10: Worker, assembly, wrangler, CI and deploy smoke

**Verifies:** sneat-ai-website#ac:worker-routing, sneat-ai-website#ac:deploy-smoke, sneat-ai-website#ac:lighthouse
**Depends-On:** 7, 9
**Status:** complete

**Files:**
- Create: `website/worker.js`, `website/scripts/assemble-app.mjs`, `website/scripts/post-deploy-smoke.mjs`, `website/wrangler.jsonc`
- Create: `.github/workflows/build.yml`, `.github/workflows/deploy.yml`
- Test: `website/tests/worker.test.mjs`
- Modify: `README.md`

- [ ] **Step 1: Failing worker test**

`website/tests/worker.test.mjs`:
```js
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
```

- [ ] **Step 2: worker.js**

```js
// Edge router for sneat.ai: static landing first; under /chat an asset miss
// gets the Angular shell (dist/chat/index.html) so deep links load; every
// other miss stays a 404 (auto-trailing-slash + 404-page semantics preserved).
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
```
Because `@sneat/astro` ships source, wrangler bundles the import; add `"test:worker"` to `website/package.json` is unnecessary since `pnpm test` runs `tests/`.

- [ ] **Step 3: assemble-app.mjs and smoke**

`website/scripts/assemble-app.mjs`:
```js
import { access, cp } from 'node:fs/promises';
const browser = '../chat/dist/chat/browser';
try { await access(`${browser}/index.html`); } catch { throw new Error(`Chat build not found at ${browser}/index.html — run pnpm --dir ../chat build first.`); }
await cp(browser, './dist/chat', { recursive: true, force: true });
console.log('Assembled Sneat Chat into dist/chat/.');
```

`website/scripts/post-deploy-smoke.mjs`:
```js
const base = (process.argv[2] || 'https://sneat.ai').replace(/\/$/, '');
const pages = ['/', '/for-families/', '/for-work/', '/for-developers/', '/skills/', '/skills/sneat/', '/agents/', '/trust/', '/roadmap/', '/llms.txt', '/llms-full.txt', '/chat/', '/chat/deep/link'];
const failures = [];
for (const p of pages) {
  let ok = false;
  for (let i = 0; i < 10 && !ok; i++) { const r = await fetch(base + p); ok = r.status === 200; if (!ok) await new Promise((r) => setTimeout(r, 3000)); }
  if (!ok) failures.push(p);
}
if (failures.length) { console.error(`Smoke failed for ${base}: ${failures.join(', ')}`); process.exit(1); }
console.log(`Smoke OK: ${base}`);
```

- [ ] **Step 4: wrangler.jsonc**

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "sneat-ai-website",
  "compatibility_date": "2026-09-01",
  "main": "worker.js",
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "none",
    "run_worker_first": true
  },
  "observability": { "enabled": true, "head_sampling_rate": 0.1 },
  // Apex only, per the house rule; www.sneat.ai gets a zone Redirect Rule → apex (301).
  // The custom domain is attached out-of-band (dashboard/API) because the org CI token lacks Zone:DNS:Edit.
  "routes": [{ "pattern": "sneat.ai", "custom_domain": true }]
}
```

- [ ] **Step 5: CI workflows**

`.github/workflows/build.yml`:
```yaml
name: Build
on:
  pull_request:
  push:
    branches-ignore: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: "24" }
      - run: corepack enable
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter sneat-ai-landing build
      - run: pnpm -r test
```

`.github/workflows/deploy.yml`:
```yaml
name: Deploy to Cloudflare
on:
  push:
    branches: [main]
    paths: [website/**, chat/**, package.json, pnpm-lock.yaml, pnpm-workspace.yaml, .github/workflows/deploy.yml]
  workflow_dispatch:
concurrency: { group: deploy-production, cancel-in-progress: false }
jobs:
  deploy:
    uses: sneat-co/cicd/.github/workflows/cf-deploy.yml@main
    with:
      working-directory: website
      build-command: pnpm build
      cloudflare-account-id: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}
      extra-install-directory: "."
      smoke-command: node scripts/post-deploy-smoke.mjs https://sneat.ai
    secrets:
      CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
```
Check the reusable workflow's `node-version` input exists (`grep -n node-version /Users/alex/projects/sneat-co/cicd/.github/workflows/cf-deploy.yml`); if it does, pass `node-version: "24"`.

- [ ] **Step 6: Full build, all tests, spec wording, README**

Run from the repo root: `pnpm install && pnpm build && pnpm test` — expected `website/dist/chat/index.html` exists and every test passes. Update `README.md` with the two-package layout and the commands.

- [ ] **Step 7: Local end-to-end with wrangler**

Run from `website/`: `pnpm exec wrangler dev` and open the Browser pane at the printed localhost URL: `/`, `/skills/wb/`, `/chat/`, `/chat/deep/link` all 200; `/nope/` is the 404 page. Screenshot `/` and `/chat/`.

- [ ] **Step 8: Lighthouse**

With `wrangler dev` still running, from `website/`:
```bash
pnpm dlx lighthouse@latest http://localhost:8787/ --only-categories=accessibility,best-practices --form-factor=mobile --chrome-flags="--headless=new" --output=json --output-path=./lighthouse-home.json --quiet && node -e "const r=require('./lighthouse-home.json').categories;console.log('a11y',r.accessibility.score*100,'bp',r['best-practices'].score*100);process.exit(r.accessibility.score<0.9||r['best-practices'].score<0.9?1:0)"
```
Repeat for `/for-families/` and `/chat/`. Expected: both scores at least 90 on every page. Fix findings in the components; add `lighthouse-*.json` to `.gitignore`.

- [ ] **Step 9: Commit and open the PR**

```bash
git add -A && git commit -m "feat: root-mount worker for /chat, wrangler config, CI build and deploy

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" && git push
gh pr create --title "sneat.ai vision website and Sneat Chat mockup" --body "Implements spec/features/sneat-ai-website. Astro landing + Angular/PrimeNG chat mockup on one Cloudflare Worker.

🤖 Generated with [Claude Code](https://claude.com/claude-code)"
```
Report the PR URL, the branch SHA and the two screenshots to the landing owner. Do not merge.

## Open Questions

- The `sneat.ai` custom domain must be attached to the `sneat-ai-website` Worker out of band and `www.sneat.ai` needs a zone Redirect Rule; both are founder or dashboard actions.
- Hero variants B and C ship as data only; traffic splitting is a later Worker change.

---

## Resolution

**Reconciled Approved → Implemented outside the tracked `change-status` flow** (10 task(s) marked complete; this did not walk the legal-transition matrix).

All ten tasks implemented via subagent-driven development on branch sneat-ai-website-bootstrap; per-task and whole-branch reviews approved

Evidence: ed832c1
*This document follows the https://specscore.org/plan-specification*

---
*This document follows the https://specscore.org/plan-specification*
