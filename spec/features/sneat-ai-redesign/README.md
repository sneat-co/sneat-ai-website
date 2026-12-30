---
format: https://specscore.org/feature-specification
status: Implementing
---

# Feature: sneat.ai redesign: human-first landing and Today chat

> [SpecsCore.**Studio**](https://specscore.studio): | [Explore](https://specscore.studio/app/github.com/sneat-co/sneat-ai-website/spec/features/sneat-ai-redesign?op=explore) | [Edit](https://specscore.studio/app/github.com/sneat-co/sneat-ai-website/spec/features/sneat-ai-redesign?op=edit) | [Ask question](https://specscore.studio/app/github.com/sneat-co/sneat-ai-website/spec/features/sneat-ai-redesign?op=ask) | [Request change](https://specscore.studio/app/github.com/sneat-co/sneat-ai-website/spec/features/sneat-ai-redesign?op=request-change) |
**Status:** Implementing
**Source Ideas:** —

## Summary

Redesign of sneat.ai per docs/design/2026-09-07-critical-review.md: hero A with the provided photo, warm design system on a free display face, prompt placeholders for missing imagery, consumer pages without system vocabulary, and Sneat Chat rebuilt around a Today proposal feed.

## Problem

The first version of sneat.ai (feature `sneat-ai-website`) is consistent and honest but reads as
generated: nine same-shaped bands of bordered cards, zero photographs, monospace eyebrows, fake
window frames as illustration, a 14-word hero addressing three audiences at once, an engineering
backlog rendered on consumer pages, and a three-column console as the chat. The founder's bar is
the reference mock in `docs/design/reference-landing-mock.png` ("Less noise. More you.", one warm
desk photo, borderless benefit tiles, four use-case cards, an ecosystem strip). The full critique,
scorecard, AI-slop audit, copy audit, chat paradigms, art direction and design philosophy are in
`docs/design/2026-09-07-critical-review.md`; this Feature turns that review plus the founder's
decisions into acceptance criteria. The review is the design source; where this spec and the
review disagree, this spec wins.

Founder decisions (2026-09-07, verbatim):

1. Hero: "A" — the review's option A, "Less noise. More life." with "asks before it changes
   anything" in the sub-line, primary CTA to Telegram, "Also for your team and your terminal."
2. Chat: "Yes" to the review's Paradigm 2, "Today, that talks", with Paradigm 3's notebook look
   for the empty state and the website hero.
3. Imagery: "use the photo provided for hero. If more photo needed put placeholders with prompts
   inside for ai image generator."
4. Typeface: "Free."
5. Quick wins first: "Ok."

Founder decision, 2026-12-30, replacing decisions 1, 3 and 4 above for the website (the chat is
unchanged): "current feels like corporate boring website. It has no soul in it" and "chat on the
go". sneat.ai takes sneat.family's look: white pages, soft lilac bands, a rose accent, Young Serif
over Instrument Sans, and a full-width illustration with the headline over it. It is light by
default, with a dark theme from the device setting or the header's button. The home page shows
people saying things in the middle of a day. Illustrations are generated; no page may show an image
placeholder or prompt.

Founder, 2026-12-30: "We should explain that it can work inside AI agent of your choice (like
ChatGPT using web MCP server) or as a standalone app." The home page's `where` section is built on
those two ways, and the hero links to it.

Earlier decisions still bind: consumers first, three ways in, the relationship graph is core,
trust is architectural, copy builds trust with AI-agent readers without arrogance, never a bare
"Sneat", statuses honest, and the reveal effect stays a fail-safe script switchable with
`?reveal=js|css|none` (the review's recommendation to delete it is overridden by the founder's
earlier choice).

## Behavior

### Phase 1: quick wins on the current site

The review's quick-win table items 1 to 6 and 9 to 14 are applied as-is (item 7 is overridden,
item 8 is upstream in `@sneat/astro` and is filed there, not done here). In short: primary CTA is
"Try @SneatBot on Telegram" everywhere and the chat CTA reads "Preview Sneat Chat"; consumer
pages show Live and Beta capabilities only, without `Source:` paths, plus a roadmap link; `/skills/`
pills no longer stretch; the chat context-panel `.scope-row` is styled; the `/for-developers/` hero
JSON wraps; eyebrows become sentence-case body font; the ground warms to `#FFFDF9` / `#F6F1E8` /
`#DED8CD`; the hero becomes option A; indigo leaves the status palette; the three audience pages
get distinct H2 sets; relationship paths render as sentences.

### Phase 2: design system

`website/src/styles/tokens.css` and `global.css` implement the review's section 7: the palette
table (Ink `#0F1A18`, Ink muted `#4A5C58`, Paper `#FFFDF9`, Paper 2 `#F6F1E8`, Teal `#0F766E`,
Teal deep `#0B4F4A`, Teal wash `#E3F0EC`, Sun `#E9A23B`, Sun wash `#FBEFD9`, Ash `#DED8CD`);
display face Bricolage Grotesque (`@fontsource-variable/bricolage-grotesque`), body Inter at
17px/1.6 on consumer pages, accent handwriting Caveat (`@fontsource/caveat`) at most twice per
page, monospace only in code; the 64/44/30/22/17/15/13 scale and weight rules; the
4/8/12/20/32/52/84/136 spacing scale with 136px tentpole and 84px supporting sections; warm-tinted
shadows; the motion policy (buttons and confirm resolution only; no card hover lift, no stagger).
`UiFrame.astro` is deleted; nothing on the site draws a fake window.

### Phase 3: imagery

The provided photo `docs/design/reference-hero-photo.png` becomes `website/public/img/hero-desk.jpg`
(and a `.webp`), resized to 1600px wide and under 350 KB, with a real `alt`. Every other image
slot renders an `ImagePlaceholder.astro` component: a warm-ash box at the final aspect ratio,
labelled "Image placeholder", showing the generation prompt in full (the review's prompt spine plus
the subject clause) and the intended alt text, both also present in `website/src/data/images.ts`
so the prompts are one list. The relationship graph is a hand-drawn-style SVG with labelled edges
("mum of", "class 3B", "swim team") replacing the label scatter.

### Phase 4: home page

Section sequence, in this order and no other: photo hero (copy left, photo right, bleeding under
the nav) → four borderless benefit tiles (Knows your world / Helps you act / Private by design /
Built for real life) → the graph section, asymmetric, on a Paper 2 band → one real screenshot of
the confirm moment captured from the chat mockup (no frame chrome) with one caption → four
use-case cards with a quoted ask each (Plan / Organise / Understand / Coordinate) → trust as a
two-column list of six facts on the Teal deep band with "How it stays safe →" → the ecosystem
strip (Calendarius, Contactius, Budgetus, Splitus, Debtus, Assetus, Eventius, and more) → a
photo-backed CTA with one button. No two consecutive sections share a container shape; at most two
card grids and one dark band on the page. The developer bridge leaves the home page except for the
hero's "Also for your team and your terminal." line and the footer.

### Phase 5: audience and secondary pages

`/for-families/` and `/for-work/` use the design system, an audience-specific hero placeholder
(kitchen/hallway, evening light; the same person's tidier desk), moments as prose-led cards, Live
and Beta capabilities only, and copy free of "typed action", "registry", "facade", "runtime",
"scope" and "Space" (say "your family's private area"). `/for-developers/` keeps system vocabulary
and shows one real terminal capture. `/skills/*`, `/agents/`, `/trust/`, `/roadmap/` are restyled
on the system with generous type and no photography.

### Phase 6: Sneat Chat as Today

`chat/` replaces the three-column shell with the review's Paradigm 2: a "Today" feed of cards
(match needs a lift, bill proposed and waiting, dentist on Tuesday) each with an inline action;
proposals carry a "Waiting for you" badge; a persistent bottom composer; asking pushes a
conversation sheet over Today and a resolved answer lands back as a card; the confirm sheet states
what will change, to whom, on which channel, and what will not; Confirm collapses the card to a
receipt with a 30-second Undo; the empty state is the notebook ("Nothing needs you today." plus
two set-up nudges and suggested asks in the product's voice); the Space switcher is a header chip;
scopes and the model choice live behind one "What Sneat AI can see" link; no permissions rail, no
model picker on screen, no channel tag row; relationship paths render as sentences. The mockup
disclosure strip remains. Static mock data, no network calls.

### Phase 7: creative review and landing

A fresh reviewer acting as creative director compares every page and the chat against the
reference mock and the review's scorecard before deploy; Important findings are fixed in one wave.

## Acceptance Criteria

### AC: quick-wins-live

Given the current site, when Phase 1 lands, then the nav, hero and CTA bands link primarily to `https://t.me/SneatBot`, `/for-families/` and `/for-work/` list only Live and Beta capabilities without `Source:` text, no `.eyebrow` is monospace or uppercase, and the page ground is white.

### AC: design-system-tokens

Given the built CSS, when inspected, then it contains the sneat.family palette values in `tokens.css`, references Young Serif as `--font-display` and Instrument Sans as `--font-sans`, sets consumer body text to 17px, uses monospace only inside `pre`, `code` and terminal captures, and contains no `#6366f1` and no `#5b53f0`.

### AC: dark-theme

Given any built page except `/v2/`, when the device prefers dark or the reader picks dark with the header button, then the page uses the dark palette with every text pair at 4.5:1 or better, and a picked theme survives a reload; with scripting off, the device setting applies and no button shows.

### AC: home-illustrations

Given the built site, when it renders, then every home illustration is a `<picture>` with a non-empty alt, both formats at both widths and each file under 350 KB, only the first loads eagerly, and no page contains an image placeholder or an image-generation prompt.

### AC: home-section-sequence

Given the home page, when it renders, then its `<main>` contains, in order, sections with ids `hero`, `say`, `where`, `next`, `trust`, `cta`; every item in `say` is a `live` Telegram capability, no item in `next` is `live`, and `where` shows both ways to use it: inside an AI the reader already has, and on its own.

### AC: consumer-copy-vocabulary

Given `/`, `/for-families/` and `/for-work/`, when their text is extracted, then it contains none of "typed action", "registry", "facade", "runtime", "scope", or the standalone word "Space", and every headline is under 40 characters.

### AC: today-chat

Given `/chat/` on desktop and at 375px, when the app loads, then a single-column Today feed renders at least one proposal card with a "Waiting for you" badge, one event card, and a bottom composer; no element matches `.rail`, `.panel`, `p-select`, or "What the model can see"; Confirm on a proposal replaces it with a receipt carrying an Undo control that restores the proposal within 30 seconds; asking a question opens a sheet and its answer lands in Today as a card; the empty Private space shows the notebook empty state.

### AC: overflow-and-visibility

Given every built page and the chat at 375px, when measured, then `document.documentElement.scrollWidth` is 375 and no stylesheet rule sets `opacity: 0` outside `@keyframes`.

### AC: creative-review

Given the finished branch, when the creative-director review runs against `docs/design/reference-landing-mock.png`, then every scorecard item scores at least 4 of 5 or has a named follow-up, and no Important finding remains open at merge.

## Open Questions

- Mobile nav collapsing to a single "Chat" pill is `@sneat/astro` Header behaviour; fix upstream in `sneat-co/sneat-astro`, then bump.
- Whether the real-screenshot capture (confirm moment, terminal) becomes a CI job later; this feature commits static captures.

---
*This document follows the https://specscore.org/feature-specification*
