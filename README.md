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

## Out-of-band steps

These are founder or Cloudflare-dashboard actions, not part of CI:

- Attach the `sneat.ai` custom domain to the `sneat-ai-website` Worker (the CI token does not have `Zone:DNS:Edit`).
- Add a Cloudflare zone Redirect Rule sending `www.sneat.ai` to the apex `sneat.ai` (301) — the Worker itself only routes the apex.

Private repository.
