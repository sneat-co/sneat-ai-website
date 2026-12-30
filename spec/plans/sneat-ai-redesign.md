---
format: https://specscore.org/plan-specification
status: Approved
---
# Plan: sneat.ai redesign

**Status:** Approved
**Source Feature:** sneat-ai-redesign
**Date:** 2026-09-07
**Owner:** alex
**Supersedes:** —

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Every task's brief is the Feature spec `spec/features/sneat-ai-redesign/README.md` plus the named sections of `docs/design/2026-09-07-critical-review.md`; the review holds the detailed design decisions (palette, type scale, spacing, section sequence, copy, chat paradigm) and is not repeated here.

**Goal:** Turn sneat.ai from a templated card page into the human-first landing and Today chat described by the review, at the level of the founder's reference mock.

**Architecture:** Same two packages. `website/` keeps its data-driven pages; the design system changes tokens and global CSS, a new `ImagePlaceholder` component and `src/data/images.ts` carry every image slot and prompt, and `UiFrame` is deleted. `chat/` keeps `ChatStore`, `ActionCard`, `DataCard`, `GraphCard` and gains a `today/` feature (feed, ask sheet, suggestions, empty state, receipt with undo) replacing `shell`, `rail` and `context`.

**Tech Stack:** unchanged (Astro 7, `@sneat/astro` ^0.3, Angular 22, PrimeNG 22) plus `@fontsource-variable/bricolage-grotesque` ^5.3.0 and `@fontsource/caveat` ^5.3.0; `sharp` (already a devDependency) for the hero image.

## Global Constraints

- Everything in `spec/plans/sneat-ai-website.md` Global Constraints still binds (brand suffix rule, forbidden words, status vocabulary, data files as the single source, commit trailer, WB worktree, `wb run --` for builds and tests).
- The reveal effect stays as shipped (`RevealScript.astro`, `?reveal=js|css|none`); do not delete it. Its per-element stagger and card hover lift go per the motion policy.
- Only free typefaces: Bricolage Grotesque (display), Inter (body), Caveat (accent), JetBrains Mono (code only).
- The provided photo is the only real photograph; every other image is an `ImagePlaceholder` with its prompt visible.
- Consumer pages (`/`, `/for-families/`, `/for-work/`) never use "typed action", "registry", "facade", "runtime", "scope" or standalone "Space".
- Existing tests must keep passing or be updated with the feature, never deleted; add the tests named in each task.

---

## Summary

Seven tasks. Task 1 is the quick-wins pass on the current site and lands on its own so the live site improves today. Tasks 2 to 6 build the redesign on the same branch. Task 7 is the creative-director review and fix wave.

## Approach

Quick wins first (founder: "Ok"), then design system before pages so every page task inherits tokens, then home, then audience and secondary pages, then the chat, then a creative review against the reference mock before deploy.

## Tasks

### Task 1: Quick wins on the current site

**Verifies:** sneat-ai-redesign#ac:quick-wins-live
**Depends-On:** —
**Status:** planning

Apply review section 8 "Quick wins" items 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14 exactly as the table specifies (item 7 overridden; item 8 filed upstream in `sneat-co/sneat-astro` as an issue, link it in the report). Hero becomes option A from review section 4 with `primary` → `https://t.me/SneatBot` "Try it on Telegram", `secondary` → `/#how` "See how it works" (anchor to the journey section), and the tertiary line "Also for your team and your terminal." linking `/for-developers/`. `CapabilityRow` gains `showSource` (default false; true only on `/roadmap/` and `/for-developers/`). Update `tests/data.test.mjs` (hero primary href) and add to `tests/pages.test.mjs`: consumer pages contain no `Source:`; `.eyebrow` CSS is not monospace (grep built CSS); built CSS contains `#fffdf9` and not `#6366f1`. Chat: style `.scope-row` (flex, space-between, gap) and render graph paths as sentences. Update `spec/features/sneat-ai-website` nothing; this task ships on its own PR and deploys.

### Task 2: Design system

**Verifies:** sneat-ai-redesign#ac:design-system-tokens, sneat-ai-redesign#ac:dark-theme
**Depends-On:** 1
**Status:** planning

Implement review section 7 Typography, Colour and light, Layout rhythm, Motion in `tokens.css` and `global.css`: palette table verbatim, Bricolage Grotesque display and Caveat accent via Fontsource, scale and weights, spacing scale with `.section--tentpole` (136px) and `.section` (84px), warm shadows, motion policy (remove card hover lift, remove the stagger in `RevealScript.astro`, keep its fail-safe mode logic). Map the `@sneat/astro` contract variables onto the new palette. Delete `UiFrame.astro` and every usage (replace temporarily with plain content; Tasks 4 and 5 finish those spots). Add `ImagePlaceholder.astro` (props `slot: string` keyed into `src/data/images.ts`, renders aspect box, "Image placeholder" label, full prompt text, alt) and `src/data/images.ts` (`{ id, page, aspect, alt, prompt }[]` using the review section 6 prompt spine plus subject clauses for: home hero photo (real, not a placeholder), families kitchen, families hallway pinboard, work desk, developers terminal capture, home CTA background, confirm-moment screenshot). Tests: `tests/design-system.test.mjs` asserting the AC's CSS facts; `tests/data.test.mjs` asserts every image id unique and prompt non-empty.

### Task 3: Hero photo and graph illustration

**Verifies:** sneat-ai-redesign#ac:home-illustrations
**Depends-On:** 2
**Status:** planning

Convert `docs/design/reference-hero-photo.png` with `sharp` into `website/public/img/hero-desk.jpg` (1600px wide, quality 78) and `hero-desk.webp`, under 350 KB each; add `<picture>` usage in the hero with alt "A notebook with handwritten asks such as 'Plan our weekend?' beside a mug, a phone showing Sneat AI, and books labelled Health, Family, Work, Adventures". Draw `RelationshipGraph.astro`: an inline SVG in a hand-drawn style (slightly irregular strokes, Caveat labels) with nodes Mia, Leo, Sofia, Anna, Tom, Class 3B, Swim team, Saturday match and labelled edges "mum of", "dad of", "class 3B", "swim team", "needs a lift"; accessible title and description. Tests: `tests/build.test.mjs` asserts both hero files exist and are under 350 KB; `tests/pages.test.mjs` asserts the home page references `/img/hero-desk` and that every placeholder prompt from `images.ts` appears on exactly one built page.

### Task 4: Home page rebuild

**Verifies:** sneat-ai-redesign#ac:home-section-sequence, sneat-ai-redesign#ac:consumer-copy-vocabulary
**Depends-On:** 3
**Status:** planning

Rebuild `pages/index.astro` and `components/home/*` to the mandated sequence in the Feature (ids `hero`, `benefits`, `graph`, `confirm`, `use-cases`, `trust`, `ecosystem`, `cta`) using review section 7 Layout rhythm and section 4 copy (hero A; section titles from the copy audit; benefit tiles and use-case cards from the reference mock's structure with Sneat AI's real asks). The confirm-moment image is a real PNG screenshot of the chat's confirm card captured from the current mockup (until Task 6 replaces it) saved as `public/img/screens/confirm-card.png`. Delete `WaysIn`, `Journey`, `AppsGrid`, `DeveloperBridge`, `AgentsTeaser` from home (developer bridge lives in the footer and `/for-developers/`; "three ways in" becomes one line under the hero). Update `tests/pages.test.mjs` section-order test to the new ids and add the vocabulary and headline-length checks from the AC.

### Task 5: Audience and secondary pages

**Verifies:** sneat-ai-redesign#ac:consumer-copy-vocabulary, sneat-ai-redesign#ac:overflow-and-visibility
**Depends-On:** 4
**Status:** planning

Restyle `TailoredLayout` and the three audience pages per Feature Phase 5 and review section 6 "Per audience page" (placeholders per page; real terminal capture on developers, a PNG of `sneat convo actions --json` output rendered in a terminal, cropped, no frame chrome). Rewrite `data/moments.ts` and `data/capabilities.ts` consumer blurbs to remove system vocabulary (keep it in developer-facing entries). Restyle `/skills/*`, `/agents/`, `/trust/`, `/roadmap/` on the system, plain, no imagery. Extend the overflow test: every built page at 375px measures scrollWidth 375 (use a Node script with `linkedom`? No: keep the existing manual browser check and add a static guard test that no stylesheet sets a fixed width over 375px on any `.grid`, `.cards`, `pre`, `img`). Verify in the Browser pane at mobile and desktop.

### Task 6: Sneat Chat as Today

**Verifies:** sneat-ai-redesign#ac:today-chat
**Depends-On:** 2
**Status:** planning

Implement Feature Phase 6 in `chat/`: new `today/` feature (`TodayFeed`, `TodayCard`, `AskSheet`, `Suggestions`, `EmptyState`, `Receipt`), header with Space chip and "What Sneat AI can see" link opening a PrimeNG `Drawer` with the existing scope toggles and model choice; delete `shell/`, `rail/`, `context/`; keep `ChatStore` and extend it with `today` (derived from messages: proposals first, then events, lists, assets), `undo(id)` with a 30-second window, `ask(text)` returning an answer card into Today. Keep `ActionCard` (restyled: Sun-wash ground, "Waiting for you" badge, full width) and `DataCard`; `GraphCard` renders sentences. Preserve the disclosure strip and the PrimeUI license wiring. Tests: `today-feed.spec.ts` (feed order, badge, confirm → receipt → undo restores), `ask-sheet.spec.ts` (ask lands a card), `empty-state.spec.ts` (Private space shows the notebook), and the existing `action-card.spec.ts` updated. Capture `public/img/screens/confirm-card.png` and `today.png` from the new UI for the website and replace Task 4's temporary capture.

### Task 7: Creative-director review and fix wave

**Verifies:** sneat-ai-redesign#ac:creative-review
**Depends-On:** 5, 6
**Status:** planning

Dispatch a fresh reviewer (most capable model) acting as creative director: score every page and the chat against `docs/design/reference-landing-mock.png` and the review's 13-item scorecard, list Critical/Important/Minor with file:line, and state whether the site now clears the founder's bar. Apply one fix wave for Critical and Important; re-review; then land via PR with the deploy smoke green and the SpecScore artifacts transitioned.

## Open Questions

- The `@sneat/astro` mobile nav fix is upstream; until it ships, the footer carries the section links on phones.

---
*This document follows the https://specscore.org/plan-specification*
