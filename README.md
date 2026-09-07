# sneat-ai-website

Marketing and vision website for [sneat.ai](https://sneat.ai) — the AI front door of the Sneat ecosystem — plus the Sneat Chat mockup served at `sneat.ai/chat`. Both are served from one Cloudflare Worker on one origin.

## Layout

- `website/` — Astro 7 landing on `@sneat/astro`, plus the root-mount edge `worker.js` that serves the landing's static assets and falls back to the Sneat Chat app shell under `/chat`.
- `chat/` — Angular 22 + PrimeNG mockup of Sneat Chat, built with a `/chat/` base href and assembled into `website/dist/chat/` at build time.
- `spec/` — SpecScore specs and plans.

## Root commands

Run from the repository root:

```bash
pnpm install   # installs both workspace packages
pnpm build     # builds chat, then the landing, then assembles chat into website/dist/chat/
pnpm test      # runs website's node --test suite and chat's ng test
```

`pnpm build` produces `website/dist/chat/index.html` as its final artifact — the landing's static output plus the assembled Angular app.

## Per-package dev commands

From `website/`:

```bash
pnpm dev              # astro dev
pnpm exec wrangler dev  # local edge simulation of worker.js + dist/ (after pnpm build)
```

From `chat/`:

```bash
pnpm start   # ng serve
```

## Deploy model

A push to `main` that touches `website/`, `chat/`, or the workspace manifests runs `.github/workflows/deploy.yml`, which calls the shared `sneat-co/cicd` Cloudflare deploy workflow: it builds `website/` (which builds `chat/` first), publishes `website/dist/` and `website/worker.js` via Wrangler, then runs `website/scripts/post-deploy-smoke.mjs` against the live site. `.github/workflows/build.yml` runs the same build and full test suite on every pull request and on pushes to any branch other than `main`.

## Reveal animation A/B

`website/src/components/RevealScript.astro` mounts once, site-wide, from `BaseLayout.astro`. It picks a mode and stamps it as `document.documentElement.dataset.reveal`:

- `?reveal=script` or `?reveal=js` (the default) — the script hides `[data-reveal]` elements with inline styles right before it reveals them on intersection, so nothing is ever hidden by a stylesheet alone. No-JS and `prefers-reduced-motion: reduce` both fall through to fully visible content; a 2s safety timeout reveals anything still pending.
- `?reveal=css` — a pure CSS scroll-driven `animation-timeline: view()` reveal, for comparison.
- `?reveal=none` — no reveal effect at all.

The chosen mode is remembered in `localStorage['sneat-reveal']` per browser; visit `?reveal=` (empty value) to clear it and fall back to the default.

## PrimeUI license

`chat/` uses PrimeNG 22, which verifies a PrimeUI license at app init. For local
dev, put `PRIMEUI_LICENSE=…` in `chat/.env.local` (gitignored); `chat`'s
`prepare:config` script (run automatically before `start`, `build`, and `test`)
reads it into the gitignored `chat/src/app/primeui-license.local.ts`. CI reads
the license from the org-level `PRIMEUI_LICENSE` secret instead. Without a key
the mockup still runs — PrimeNG just shows its "Invalid PrimeUI License"
banner.

## Out-of-band steps

These are founder or Cloudflare-dashboard actions, not part of CI:

- Attach the `sneat.ai` custom domain to the `sneat-ai-website` Worker (the CI token does not have `Zone:DNS:Edit`).
- Add a Cloudflare zone Redirect Rule sending `www.sneat.ai` to the apex `sneat.ai` (301) — the Worker itself only routes the apex.

Private repository.
