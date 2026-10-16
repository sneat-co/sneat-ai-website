# sneat-ai-website

Marketing and vision website for [sneat.ai](https://sneat.ai) — the AI front door of the Sneat ecosystem — plus the Sneat Chat mockup served at `sneat.ai/chat`. Both are served as Cloudflare static assets (no Worker script) on one origin.

## Layout

- `website/` — Astro 7 landing on `@sneat/astro`, plus `public/_headers` (COOP for `/chat`). The site is assets-only: `wrangler.jsonc` has no `main`, so requests never invoke a Worker.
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
pnpm exec wrangler dev  # local assets-only simulation of dist/ (after pnpm build)
```

From `chat/`:

```bash
pnpm start   # ng serve
```

## Deploy model

A push to `main` that touches `website/`, `chat/`, or the workspace manifests runs `.github/workflows/deploy.yml`, which calls the shared `sneat-co/cicd` Cloudflare deploy workflow: it builds `website/` (which builds `chat/` first), publishes `website/dist/` (assets-only, no Worker script) via Wrangler, then runs `website/scripts/post-deploy-smoke.mjs` against the live site. `.github/workflows/build.yml` runs the same build and full test suite on every pull request and on pushes to any branch other than `main`.

## Reveal animation A/B

`website/src/components/RevealScript.astro` mounts once, site-wide, from `BaseLayout.astro`. It picks a mode and stamps it as `document.documentElement.dataset.reveal`:

- `?reveal=script` or `?reveal=js` (the default) — the script hides `[data-reveal]` elements with inline styles right before it reveals them on intersection, so nothing is ever hidden by a stylesheet alone. No-JS and `prefers-reduced-motion: reduce` both fall through to fully visible content; a 2s safety timeout reveals anything still pending.
- `?reveal=css` — a pure CSS scroll-driven `animation-timeline: view()` reveal, for comparison.
- `?reveal=none` — no reveal effect at all.

The chosen mode is remembered in `localStorage['sneat-reveal']` per browser; visit `?reveal=` (empty value) to clear it and fall back to the default.

## Chat: real vs. mockup

`/chat` starts as the mockup (canned replies, nothing saved). Signing in
(top-right of the thread) switches it to a real chat: messages POST to
`<apiBaseUrl>/v0/sneatai/chat_send` on the [Action Protocol backend]
(sneat-ai-backend), replies render with any Sneat deep links as clickable
anchors, and the conversation id is kept in `sessionStorage` per space so a
page reload continues the same conversation. Sign-in uses the Firebase Web
SDK directly (same `sneat-eur3-1` project as sneat.app), loaded lazily so
the mockup never pays for it until someone actually signs in.

`apiBaseUrl` resolves automatically: `https://api.sneat.cloud/v0/` in
production, `http://localhost:4310/v0/` when served from `localhost` or
`127.0.0.1`, or a `?api=<url>` query override for pointing at any other host
without rebuilding.

[sneat-ai-backend]: https://github.com/sneat-co/sneat-ai-backend

### Run the chat locally

1. Start the local Sneat API with a chat runner, from `sneat-go`:

   ```bash
   SNEAT_AI_CHAT_RUNNER=claude-cli SNEAT_AI_PLUGIN_DIR=/path/to/sneat-ai \
     go run ./cmd/sneat-local-server
   ```

   This serves the real Action Protocol + chat routes at
   `http://127.0.0.1:4310/v0/` over an in-memory database, and answers
   `chat_send` by spawning the local `claude` CLI (see
   `sneat-ai-backend/chatrunner/claudecli`). `SNEAT_AI_CLAUDE_MODEL`
   overrides the model (default `haiku`).

2. Start the chat app: `pnpm dev:local` from `chat/` (an alias for `pnpm
   start` — `ng serve` on `localhost` already resolves `apiBaseUrl` to the
   local server above).

3. Sign in. **Local mode needs the dev bearer**, not a real Firebase token —
   the local server only accepts `Authorization: Bearer dev:<uid>`. The app
   handles this automatically once `apiBaseUrl` is local: it still runs
   Firebase sign-in (so you have a stable uid across reloads) but sends
   `dev:<uid>` as the bearer instead of the Firebase ID token. To skip
   Firebase sign-in entirely in local dev, add `?dev-uid=<any-id>` to the
   URL — this is dev-only and never accepted by `api.sneat.cloud`.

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
