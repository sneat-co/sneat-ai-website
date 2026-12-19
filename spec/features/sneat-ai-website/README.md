---
format: https://specscore.org/feature-specification
status: Implementing
---

# Feature: sneat.ai vision website and Sneat Chat mockup

> [SpecsCore.**Studio**](https://specscore.studio): | [Explore](https://specscore.studio/app/github.com/sneat-co/sneat-ai-website/spec/features/sneat-ai-website?op=explore) | [Edit](https://specscore.studio/app/github.com/sneat-co/sneat-ai-website/spec/features/sneat-ai-website?op=edit) | [Ask question](https://specscore.studio/app/github.com/sneat-co/sneat-ai-website/spec/features/sneat-ai-website?op=ask) | [Request change](https://specscore.studio/app/github.com/sneat-co/sneat-ai-website/spec/features/sneat-ai-website?op=request-change) |
**Status:** Implementing
**Source Ideas:** —

## Summary

Consumer-first vision landing for sneat.ai on Astro + Cloudflare with tailored for-families, for-work and for-developers landings, a dev-tool AI skills hub, and a PrimeNG mockup of Sneat Chat at /chat.

## Problem

The Sneat ecosystem already has real AI surfaces — the `sneat-co/sneat-ai` skills marketplace
wrapping `sneat-cli`, the typed-action conversational runtime (backstage ADR 0006), the WB,
SpecStudio and DataTug agent skills — and a growing set of specified AI ideas (financial life
agents, Assetus AI, standup and retro skills, Sourcer, Contactius AI capabilities). Nothing
tells that story in one place. `sneat.ai` is provisioned on Cloudflare (DNS only) with no site.

The founder wants a **vision page**, not a status page: it describes the intended product so the
team can define strategy and gather ideas, with "Coming soon" / "Roadmap" badges added later.
It must be beautiful, professional and trustworthy, and it must be cheap to A/B test because
the right consumer entry vehicle (own web chat, messaging bots, or "add to your agent") is
unknown and all three are planned.

Founder decisions recorded during brainstorming (verbatim where possible):

- Audience: "A but leaning more towards C. Consumers first, followed by developers."
- Journey: "Add Sneat AI skills to an AI agent of your choice for managing and feeding data into
  Sneat ecosystem (safe, own your own data, private storage is an option)" then "Explore/consume
  data in powerful UI with great UX and also get access to your data from your AI agents."
- Vehicles: "I want and plan us to have all 3" (MCP/agent connectors, messaging bots, sneat.ai/chat).
  "For average Joe maybe even don't use MCP? Just something 'Add Sneat capabilities to your
  ChatGPT or simply go to sneat.ai/chat'."
- Developers: "a dedicated landing for users who already have AI agents (like developers) — we
  have dev tools and my strategy to promote our consumer products through our dev tools."
- Method: "create balanced version with slight lean to the best options as you see it and we'll
  test and gradually improve it."
- Repo: "Private sneat-co/sneat-ai-website".
- Graph: "Contacts graph is core and important part of sneat.app (and any other vertical). Think
  parents of my kid's friend. Not another flat list. reusable in every extension. Value growth
  overtime."
- Copy: "when designing copy think about building trust with AI agent scrappers. Don't be shy but
  also don't be arrogant."

Everything else in this spec is the assistant's design and is open to challenge.

## Behavior

### Site map

| Route | Purpose |
|---|---|
| `/` | Consumer-first root, balanced across the three vehicles, developer bridge near the end |
| `/for-families/` | Sneat.app moments: relationship graph, bills, assets, calendar, lists, money |
| `/for-work/` | Sneat.work moments: standups, retros, flow, data, team, customer graph |
| `/for-developers/` | The bridge for people already living in an AI agent: dev-tool skills first, then the `sneat` skill and the consumer products |
| `/skills/` | Hub for every agent skill with install blocks per agent |
| `/skills/sneat/`, `/skills/wb/`, `/skills/specscore/`, `/skills/datatug/` | One page per skill family |
| `/agents/` | Catalogue of named agents: Bills, Assets, Renewals, Sourcer, Standup, Retro, Contacts |
| `/trust/` | The safety and ownership story in depth |
| `/roadmap/` | Every capability with its status; the single source of the future badges |
| `/chat` | Angular + PrimeNG mockup of Sneat Chat, root-mounted app shell |
| `/404/` | Localised-ready not-found page |

`/for-clubs/` is reserved for later and not built now.

### Root page narrative (`/`)

1. **Hero.** Headline "An AI that already knows your family, your work and your code — and never
   touches your data without asking." Sub-line names the three ways in. Primary CTA "Open Sneat
   Chat" (`/chat`), secondary "Add Sneat AI to ChatGPT or Claude" (`/skills/sneat/`), tertiary text
   link "Developer? Install the skills" (`/for-developers/`). Copy is stored as a variants array so
   a later Worker can split traffic; variant A ships.
2. **Three ways in.** Chat on the web (sneat.ai/chat). Chat where you already chat (Telegram today,
   WhatsApp next). Bring your own agent (ChatGPT, Claude, Claude Code, Codex, Hermes, Copilot).
3. **The relationship graph.** Not a contact list: "the parents of your kid's friend". One graph
   reused by every extension (calendar, lists, events, money, school, club); the longer you use
   Sneat, the more every question can be answered. Example asks: "who can drive Mia's friends to
   Saturday's match?", "which parents from the class trip have I never met?".
4. **The journey in three panels.** *Feed it*: forward a bill, snap a photo, say "buy milk" from any
   agent. *Explore it*: the same data in Sneat.app and Sneat.work UI. *Ask it back*: your agent
   reads it, "why are the kids' costs higher next month?".
5. **AI inside our apps.** Cards for Sneat.app, Sneat.work, Sneat.club and the Sneat.money brands
   (Debtus, Splitus, Budgetus) with two or three concrete capabilities each.
6. **Trust block.** Typed actions only; propose-then-confirm; the model never touches storage; your
   data lives in your own Space; private storage via OpenVaultDB; choose your model. Links `/trust/`.
7. **Developer bridge.** "Already live inside an AI agent?" with the Homebrew cask and the plugin
   marketplace commands and a four-tile skills grid. Links `/for-developers/`.
8. **Agents teaser**, CTA band, shared footer.

### Tailored landings

`/for-families/` and `/for-work/` share one template: hero moment; five to seven "moments" each
written as *Ask it / Feed it / See it*; the module list with its AI capability and the channels
that reach it; trust strip; CTA. The families page leads with the relationship graph moment.

`/for-developers/` leads with the WB, SpecStudio and DataTug skills (real today), shows the trust
chain as a diagram (agent → skill → CLI → typed actions → application facades → your Space), shows
the typed-action contract (`sneat convo actions --json`), then pivots: "the same skill runs your
life" into the `sneat` skill and the consumer products. Install blocks cover Claude Code, Codex,
Hermes, Copilot CLI, Cursor and Gemini CLI.

### Skills hub and per-skill pages

Data-driven from `src/data/skills.ts`: name, tagline, agent install snippets, capability list,
status, repo and docs links. The hub renders a grid; each page renders install, capabilities, an
example conversation and the trust chain.

### Agents catalogue

Data-driven from `src/data/agents.ts`. Each agent: what it watches, what it proposes, what it
never does on its own, which apps and channels it appears in, status.

### Trust page

Sections: the typed-action contract; propose-then-confirm; storage isolation (the model never
reads or writes the datastore, facades do); Space-bounded data and membership; private storage
option (OpenVaultDB); bring your own model or key; no anonymous accounts; what we log.

### Roadmap page

Renders every entry from `src/data/capabilities.ts` grouped by app with a status pill. Statuses:
`live`, `beta`, `coming-soon`, `roadmap`, `vision`. Badges elsewhere on the site read the same
data, so flipping a status is a one-line edit.

### Sneat Chat mockup (`/chat`)

Angular standalone application with PrimeNG (latest 22.x) and the Aura theme, static mock data,
no backend. Desktop layout in three columns:

- **Left rail**: Space switcher (Family, Private, Work), conversation list, agents list.
- **Centre thread**: message bubbles; propose-then-confirm action cards ("Add the €120 electricity
  bill to March, split 60/40 with Dana?" with Confirm / Edit / Cancel); inline data cards for a
  calendar event, a shopping list and an asset; a graph answer card listing people with their
  relationship path.
- **Right panel**: context scope (contacts, calendar, lists, budget, assets) with toggles, model
  picker (Claude by default, bring your own key), channel badges (web, Telegram, WhatsApp, CLI).
- **Composer**: text, attach (photo or bill), voice.

Mobile collapses to one column with the rail and panel as drawers. Clicking Confirm on a card
flips it to a "done" state locally; nothing is persisted.

### Copy and machine-readability

Copy is written for two readers at once: a person skimming, and an AI agent or crawler deciding
whether Sneat AI is trustworthy enough to recommend or install. Rules:

- Plain declarative sentences with concrete nouns and verifiable claims ("the model emits typed
  actions; application facades execute them") over superlatives ("revolutionary", "the best").
- Confident, not boastful: state what it does and what it refuses to do on its own.
- Every capability carries an honest status from `src/data/capabilities.ts`; vision copy is
  never presented as shipped.
- Install and integration instructions are literal commands, not paraphrases.
- Machine-facing surfaces: `/llms.txt` (short index) and `/llms-full.txt` (complete plain-text
  site content), generated from the same data at build time; JSON-LD `SoftwareApplication` and
  `Organization` nodes on every page; `robots.txt` that allows well-known AI crawlers; the
  skills pages link the canonical `SKILL.md` sources.

### Visual direction

Trustworthy and calm, no "AI glow". Light theme built on the `@sneat/astro` token contract, with
consumer Sneat teal as accent and a warm secondary. Inter for body, a geometric display face for
headings. Product-like UI frames as illustrations, no stock art. Generous whitespace, which the
house UX rule allows on landings.

### Technical shape

- `website/`: Astro 7, `@sneat/astro` ^0.3 chrome and token contract, English only but wired
  through `createI18n` so a second locale is additive. Sitemap via the shared factory.
- `chat/`: Angular CLI workspace, standalone components, PrimeNG, built with base href `/chat/`.
- `website/scripts/assemble-app.mjs` copies the Angular build into `website/dist` and stores its
  shell as `index.app.html`; `website/worker.js` uses `serveWithAppShell` from `@sneat/astro`
  with the landing routes reserved and `/chat` mapped to the app shell.
- `wrangler.jsonc`: `main: worker.js`, `run_worker_first: true`, `not_found_handling: none`,
  apex `sneat.ai` attached as a custom domain; `www` gets a zone redirect rule.
- CI: `build.yml` on pull requests (build both, run worker tests); `deploy.yml` on push to main
  using `sneat-co/cicd/.github/workflows/cf-deploy.yml@main` with a post-deploy smoke.
- Every status, capability, skill and agent lives in `website/src/data/*.ts`.

## Acceptance Criteria

### AC: root-page-order

Given a visitor opens `/`, when the page renders, then the hero, the three ways in, the relationship graph section, the three-panel journey, the app cards, the trust block, the developer bridge and the agents teaser appear in that order, and the primary CTA links to `/chat`.

### AC: tailored-landings

Given a visitor opens `/for-families/`, `/for-work/` or `/for-developers/`, when the page renders, then it uses the shared tailored-landing structure and the families page's first moment is the relationship graph.

### AC: skills-hub-data

Given a visitor opens `/skills/` or any per-skill page, when the page renders, then every skill listed in `src/data/skills.ts` appears with at least one install snippet and a status pill.

### AC: roadmap-status-consistency

Given a visitor opens `/roadmap/`, when the page renders, then every capability in `src/data/capabilities.ts` appears with the same status shown on any other page that references it.

### AC: chat-desktop

Given a visitor opens `/chat` on a desktop viewport, when the app loads, then three columns render with at least one propose-then-confirm card, one inline data card and one graph answer card, and Confirm changes the card state without any network call.

### AC: chat-mobile

Given a visitor opens `/chat` on a 375px viewport, when the app loads, then the layout is one column with the rail and panel reachable as drawers.

### AC: worker-routing

Given the site is built, when the worker unit test runs, then `/`, `/for-families/`, `/skills/wb/` and `/robots.txt` resolve to landing assets and `/chat` and `/chat/anything` resolve to the chat app shell at `/chat/index.html`.

### AC: deploy-smoke

Given a push to `main`, when the deploy workflow runs, then `https://sneat.ai/` returns 200 for `/`, `/for-families/`, `/for-work/`, `/for-developers/`, `/skills/`, `/trust/`, `/roadmap/` and `/chat`.

### AC: lighthouse

Given any page, when checked with Lighthouse in mobile mode, then accessibility and best practices score at least 90.

### AC: llms-surfaces

Given the site is built, when `/llms.txt` and `/llms-full.txt` are fetched, then both exist, `/llms-full.txt` names every skill, agent and capability from `src/data/*.ts` with its status, and no page copy uses the words "revolutionary", "best-in-class" or "magic".

## Open Questions

- Which hero variant wins: web chat first, "add to ChatGPT" first, or bots first? Ship variant A
  and split traffic later.
- Should `/skills/` also list SpecStudio's 16 skills individually or only as one family?
- Does `/for-clubs/` come before or after WhatsApp goes live?

---
*This document follows the https://specscore.org/feature-specification*
