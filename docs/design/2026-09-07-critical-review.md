# Sneat AI website — critical design review

**Date:** 2026-09-07
**Reviewer role:** senior product UI/UX designer + creative director
**Reviewed:** https://sneat.ai/ · /for-families/ · /for-work/ · /for-developers/ · /skills/ · /skills/sneat/ · /agents/ · /trust/ · /roadmap/ · /chat/ (desktop 1280–1440 and mobile 375×812), plus source in `website/src` and `chat/src/app`.
**Reference bar:** `docs/design/reference-landing-mock.png`, `docs/design/reference-hero-photo.png`.
**Excluded by instruction:** the red "Invalid PrimeUI License" badge on /chat/.

---

## 1. Verdict in five sentences

No stranger would call this beautiful — it is a competent, disciplined, entirely un-designed document: nine near-identical bands of bordered white cards on alternating white/mint grounds, with not a single photograph, illustration or human face on the entire site. It reads as trustworthy in the narrow engineering sense (the trust page is genuinely excellent and the status data is honest) but not in the human sense, because trust for a parent is built by warmth and specificity of *life*, and every surface here is built from the vocabulary of a developer console: monospace eyebrows, status chips, fake window frames, and a capability table that ships internal repo paths like `backstage/spec/ideas/contactius.md` onto a page addressed to families. Within five seconds a stranger learns that this is an AI, that it involves family and work and code, and that it "asks before it acts" — but the hero says all three audiences at once in a 14-word sentence, so nobody learns that it is *for them*, which is precisely the promise the reference mock lands in four words. The reference is warmer, calmer and more confident with a fraction of the words, and the gap is not a matter of polish: it is a different design thesis, photographic and human-first versus schematic and inventory-first. And the loudest, most repeated button on the site — "Open Sneat Chat", in the sticky nav on every page — leads to a page whose own first line says "Preview mockup — nothing is saved", which is the single most expensive credibility mistake here.

---

## 2. Scorecard

| Dimension | Score | Evidence |
|---|---|---|
| First impression | **2** | Home hero at 1280×900: a black 4-line headline, two pill buttons, and a grey fake chat window. Nothing warm, nothing photographic, ~110px of empty white below the CTAs before the fold ends. |
| Clarity of promise | **2** | The H1 names three audiences and two promises in one sentence ("family, your work and your code. It asks before it acts."). The reference says "Less noise. More you." and is understood instantly. |
| Visual craft | **2** | Real defects visible without hunting: /skills/ status pills stretch full card width into what reads as a broken progress bar; /for-developers/ hero JSON is clipped mid-token at the frame's right edge; /chat/ context-panel toggles overlap their own labels ("Calendari", "Budget"). |
| Typography | **3** | Manrope + Inter + JetBrains Mono is a clean, safe, extremely common 2023-25 AI-startup stack. One display size (`clamp(2.2rem,5vw,3.6rem)`) and one H2 size for nine sections means no typographic hierarchy beyond big/medium. |
| Colour and light | **2** | Exactly one accent (`--color-accent: #0f766e` teal) plus one nearly unused warm (`--warm: #d97706`). Backgrounds are `#fff` / `#f6f9f8` — a 1.5% value difference, so "alternating" sections barely register. The only light effect on the site is a single `radial-gradient` blob in the hero. |
| Imagery | **1** | `website/public/` contains one favicon, one OG image and `robots.txt`. There is no photography, illustration, or texture anywhere on any page. The graph "diagram" is CSS-positioned name labels. |
| Information architecture | **3** | Good page set and a genuinely useful /roadmap/. But `/for-families/`, `/for-work/` and `/for-developers/` are the same four-section template with the same two H2s verbatim ("What it looks like on a normal day." / "Every capability, with its status."), so the three audiences feel like three filters on one database, not three products. |
| Copy voice | **3** | Individually the sentences are precise and unhedged — a real strength. Collectively they are engineer-voiced: "typed action", "registry", "facades", "Space", "runtime", "scope" appear on the family page. |
| Trust signals | **4** | The strongest thing on the site. /trust/ is numbered, concrete, architectural, and refuses to hedge. The status system is honest and data-driven. Loses a point because the site's loudest CTA contradicts it. |
| Mobile | **2** | At 375px the entire nav collapses to a single "Chat" pill — Families / Work / Developers / Skills / Trust are unreachable except from the footer. Hero H1 takes 5 lines and 560px of a 812px screen. |
| Chat UX | **1** | `grid-template-columns: 260px 1fr 300px` (`chat/src/app/shell/shell.scss`). A three-pane IDE with a "What the model can see" permissions rail, a model picker, and an unstyled `<ul>` of conversations with browser-default disc bullets. |
| Brand distinctiveness | **2** | Remove the wordmark and this is indistinguishable from any teal-accented dev-tool landing page of the last three years. The reference mock, by contrast, is recognisable from its photograph alone. |
| "Made by humans" feeling | **2** | Every section is `eyebrow → H2 → lede → grid of bordered cards`, nine times. No asymmetry, no editorial moment, no hand, no photograph, no signature. |

---

## 3. AI-slop audit

Exhaustive. Each item: page → element → why it reads as generated.

**Structural / rhythm**

1. **Identical section rhythm nine times over.** Home has 9 `<section>` blocks (`hero`, `section`, `section alt`, `section`, `section alt`, `section`, `section dark`, `section`, `band section`) and eight of them are literally `eyebrow → H2 → lede → grid of bordered rounded cards`. Nothing on the page is allowed to be a different *shape*. A human art director varies the container; a generator varies the words.
2. **Three audience pages built from one template.** `/for-families/`, `/for-work/`, `/for-developers/` all run hero-with-fake-frame → "What it looks like on a normal day." → "Every capability, with its status." → CTA band. The two H2s are byte-identical across the three pages. This is the clearest tell on the whole site: the pages are *rendered from a data model*, and it shows.
3. **Every card is the same card.** `border: 1px solid var(--color-border); border-radius: 18px; background: white` recurs in `WaysIn.astro`, `AppsGrid.astro`, `AgentsTeaser.astro`, `MomentCard.astro`, `UiFrame.astro`, `/skills/`, `/agents/`. Six sections, one visual object.
4. **Three-up icon-less card grids.** `repeat(3, 1fr)` on Ways In, Moments, Trust, Agents. The "three benefits in a row" is the single most templated layout on the web; here it appears four times without even the icons that would give it a silhouette.
5. **`grid: 1.1fr 0.9fr` split hero, four times.** Home, for-families, for-work, for-developers all use copy-left / fake-UI-right at nearly the same ratio. By the fourth page the reader has learned there is nothing to look at on the right.

**Illustration and "product shots"**

6. **Fake UI frames as illustration.** `UiFrame.astro` draws a macOS-ish title bar with three grey `<i>` dots and a caption, then puts hand-typed HTML "messages" inside. It appears on the home hero, all three audience heroes, the Journey section (three times), and /skills/sneat/. Nine hand-drawn fake windows and zero real screenshots reads exactly like an LLM asked to "illustrate a product it cannot photograph".
7. **Three grey dots.** `.dots i { width:9px; height:9px; border-radius:50%; background: var(--color-border) }` — the traffic-light cliché, greyed out so it doesn't even carry the charm of the original.
8. **The "relationship graph" visual is not a graph.** `GraphSection.astro` renders six absolutely-positioned name labels ("Class 3B", "Mia", "Leo", "Sofia", "Anna", "Tom", "Sat match") in a rounded box with no edges drawn between them. The one concept the founder calls core has the weakest image on the site: a scatter of words claiming to be a network.
9. **Terminal-as-decoration.** `/for-developers/` hero shows a `sneat convo actions --json` frame whose JSON is clipped mid-token at the right edge (`"confirm":fa`, `"confirm":fol`). Fake code that doesn't even fit is the definitive generated-asset smell.
10. **Gradient blob.** `radial-gradient(60% 50% at 80% 10%, var(--color-accent-soft) 0%, transparent 70%)` in the hero — the mandatory pale-tint corner wash, present on every AI landing page since 2023, and here so faint it registers as a printing error rather than a design choice.

**Typographic tics**

11. **Monospace uppercase eyebrows on every single section.** `.eyebrow { font-family: var(--font-mono); text-transform: uppercase; letter-spacing: 0.08em }` — "SNEAT AI", "THREE WAYS IN", "THE RELATIONSHIP GRAPH", "HOW IT WORKS", "INSIDE OUR APPS", "TRUST", "ALREADY INSIDE AN AI AGENT?", "AGENTS", "FOR FAMILIES", "MOMENTS", "MODULES", "THE CHAIN", "START HERE", "PREREQUISITE", "WHAT IT REACHES", "ROADMAP", "SKILLS", "INSTALL". Eighteen distinct mono all-caps labels. Monospace signals "for machines"; using it as the *entry point to every idea* on a consumer site is a category error, and using it 18 times is a tic.
12. **Micro-labels in mono inside cards.** `MomentCard` uses `ASK IT` / `FEED IT` / `SEE IT` in the same mono caps at ~0.65rem. Fifteen moment cards × 3 = 45 more mono labels. Below ~11px, letterspaced mono caps stop being legible and become texture.
13. **Sentence-case headlines that are actually full sentences with terminal full stops.** "Use the assistant you already have, or ours." / "Feed it from anywhere. Explore it in the app. Ask it back." / "The same assistant, in every Sneat app." / "It cannot do what you did not allow." Every H2 on the site ends in a period and most are complete declarative sentences. That is a *prose* rhythm, not a *headline* rhythm — it is what a language model writes when asked for section titles.
14. **The "Not X. Y." construction, repeated.** "Not a contact list. The parents of your kid's friend." / "Typed actions, not prompts with permissions." / "Skills over CLIs you can read." / "Thin skills over CLIs you can read." Once it is a voice; four times it is a template.
15. **One display size for everything.** `h1: clamp(2.2rem, 5vw, 3.6rem)`, `h2: clamp(1.7rem, 3.4vw, 2.4rem)`, `h3: 1.2rem`. Three sizes for a nine-section page means no section can be typographically *bigger news* than another.

**Colour and chrome**

16. **Decorative status pills as wallpaper.** `StatusPill` is a mono, 0.7rem, dotted, five-colour pill (green/teal/amber/indigo/grey). Home alone renders roughly 30 of them; /roadmap/ and the capability tables render 32 more per page. The intent (honesty) is right, the execution turns every card into a dashboard row and drains the eye. Indigo `#6366f1` for "Roadmap" is also the only colour on the site outside the teal/warm system — a stock Tailwind default dropped in.
17. **Channel chips as a second pill system.** `Telegram` / `Terminal` / `Agent skills` / `Sneat apps` grey chips sit under every capability row, so a single row can carry a status pill, a source path, and four chips. Two pill vocabularies competing in one component.
18. **Near-invisible section alternation.** `--color-bg: #ffffff` vs `--color-bg-2: #f6f9f8`. The two "dark" bands (`#07110f`) are the only real value contrast on the page, and they land on the developer strip and the CTA — i.e. the darkest, heaviest moments are given to the *least* consumer-facing content.
19. **Stock-ish token naming and values.** `#0f766e` is Tailwind `teal-700` verbatim; `#6366f1` is `indigo-500`; `#d97706` is `amber-600`; `#e5f6ec/#1c7a45` are hand-tuned but sit in the same family. The palette was assembled from a utility framework's defaults, not authored.
20. **Warmth declared but unused.** `--warm: #d97706` and `--warm-soft: #fdf1dc` exist in `tokens.css` and appear only inside the "Coming soon" pill. The single warm token in the system is spent on a caveat.

**Copy-level slop**

21. **Hedge-free but jargon-dense on the wrong page.** `/for-families/` — a page for parents — contains "typed actions", "the runtime", "Space", "facades", "registry", "scope", "OpenVaultDB". Correct, and wrong audience.
22. **Internal repo paths shipped to consumers.** `CapabilityRow.astro` renders `Source: {c.source}`, so `/for-families/` displays `Source: backstage/spec/ideas/contactius.md`, `.../financial-life-agents.md`, `.../assetus-ai.md`, `backstage/spec/ideas/ECOSYSTEM-FUNNEL.md`. 18 of 32 capabilities carry one. A parent reading this sees a private engineering backlog. (Keep the mechanism for /roadmap/ and /for-developers/; remove it from the consumer surface.)
23. **Inventory presented as marketing.** 32 capabilities on the site; **8 Live, 3 Beta, 7 Coming soon, 13 Roadmap, 1 Vision**. The consumer pages devote their largest section to enumerating 21 things that do not exist yet. Honest, but a landing page that lists more unbuilt features than built ones reads as a spec dump.
24. **"What it looks like on a normal day."** used verbatim as the H2 on three different pages. A human writes three headlines.
25. **Two CTA bands with the same words.** "Try it the way that suits you." on /for-families/ and /for-work/; "Start with the door that suits you." on home. The "door" metaphor is introduced in the Ways In lede ("Pick the door that suits you today") and then reused twice more without ever being *shown*.
26. **The nav CTA promises something that isn't there.** "Open Sneat Chat" is the primary button in the sticky header of every page, the hero primary, and both CTA bands — and `channels.ts` marks `web-chat` as `coming-soon` while /chat/ opens with "Preview mockup — nothing is saved." The site's own honesty system contradicts its own loudest CTA on every page.

**Motion / robustness**

27. **Content hidden by script, revealed by IntersectionObserver.** `RevealScript.astro` sets `opacity: 0; transform: translateY(12px)` inline on every `[data-reveal]` below the fold and relies on IO to restore it. There is a 2s safety timer (good, and clearly written after a scare), but the mechanism still means the default state of most of the page is invisible. In this review, screenshots taken while the browser pane was not compositing rendered blank pages. Content must never depend on a script to be visible.
28. **Staggered 80ms delays on card groups.** `delayIndex * 80` up to 400ms. A four-card row that assembles itself over 0.4s is the house style of every AI-generated landing page of the last two years.
29. **`transform: translateY(-1px)` on every button hover and `-2px` on every card.** One motion idea, applied globally.

---

## 4. Copy audit

### What the hero does now

> **SNEAT AI**
> **An AI that already knows your family, your work and your code. It asks before it acts.**
> Chat at sneat.ai, talk to it where you already chat, or add it to the assistant you use. Every change is a typed action you confirm; the model never touches your data on its own.
> `[Open Sneat Chat]` `[Add Sneat AI to ChatGPT or Claude]` · Developer? Install the skills →

**Doing work:** "It asks before it acts" — six words, the whole trust promise, memorable, and unique to this product. Keep it forever.
**Noise:** "An AI that already knows…" — every product says an AI knows things; "already" is doing rhetorical work the reader hasn't earned yet. "your family, your work and your code" tries to seat three audiences in one sentence and therefore seats none: a parent stops reading at "your code". The eyebrow "SNEAT AI" restates the wordmark that is 100px away.
**Cut:** the sub-headline's second half. "Every change is a typed action you confirm; the model never touches your data on its own" is a *trust page* sentence — "typed action" is meaningless to a consumer and "never touches your data" invites the reader to picture data being touched. Also cut the third CTA: three CTAs in a consumer hero is a decision the page is refusing to make. Put "Developer? →" in the nav.

### Three hero options

**A — closest to the reference, consumer-first (recommended)**

> **Less noise. More life.**
> Sneat AI keeps track of the people, plans and money your family actually runs on — and asks before it changes anything.
> `[Try it on Telegram]` `[See how it works]`
> *Also for your team and your terminal.*

**B — leads with the graph, the actual differentiator**

> **It knows who Leo's mum is.**
> Not another contact list. Sneat AI knows which parent belongs to which child, class and team — so "who can drive on Saturday?" has an answer. It asks before it acts.
> `[Try it on Telegram]` `[How it knows]`

**C — leads with the promise the category doesn't make**

> **The assistant that asks first.**
> Sneat AI reads your family's plans, people and money, then proposes. Nothing is sent, spent or changed until you tap Confirm.
> `[Try it on Telegram]` `[What it can do today]`

All three keep "asks before it acts" / "asks first" in the hero. All three drop "your code" from the consumer hero — developers arrive via `/for-developers/`, which is the founder's own strategy ("promote our consumer products through our dev tools" means the dev tools are the *channel*, not the headline).

### Section titles

| Now | Verdict | Replace with |
|---|---|---|
| "Use the assistant you already have, or ours." | Doing work; slightly cold | "Three doors. Same assistant." |
| "Not a contact list. The parents of your kid's friend." | **Best line on the site.** Keep. | — |
| "Feed it from anywhere. Explore it in the app. Ask it back." | Three verbs, no picture | "Tell it once. It remembers where it belongs." |
| "The same assistant, in every Sneat app." | Inward-facing (assumes you know the apps) | "It lives where your life already is." |
| "It cannot do what you did not allow." | Strong, slightly defensive double negative | "It can only do what you allowed." |
| "Named agents with a narrow job and a clear 'never'." | Jargon ("named agents") + a quoted word in a headline | "Small helpers. Each with one job and one thing it will never do." |
| "What it looks like on a normal day." ×3 | Repeated verbatim | Families: "A Tuesday, handled." · Work: "Standup, without the standup." · Developers: "In the terminal you're already in." |
| "Every capability, with its status." ×3 | Reads like a release matrix | Families: "What it can do today — and what's coming." Move the full matrix to /roadmap/. |

### CTAs

- **"Open Sneat Chat"** — must not be the primary CTA while /chat/ is a mockup. Either ship it or demote it to `Preview Sneat Chat` and promote `Try @SneatBot on Telegram` (status: **Live**) to primary. This is the highest-impact copy change on the site.
- **"Add Sneat AI to ChatGPT or Claude"** — describes a `roadmap` connector; today it links to a SKILL.md install page requiring Homebrew. Retitle to "Use it inside Claude or ChatGPT" only when the connector is real; until then "Install the skill (for developers)".
- **"See the skills" / "All skills" / "Install the skills" / "For developers →"** — four different labels for the same destination.
- **"How it stays safe →"** — good. Make it more prominent than one small pill at the end of the trust section.

---

## 5. Chat UX critique and alternatives

### What is wrong

`chat/src/app/shell/shell.scss`: `grid-template-columns: 260px 1fr 300px`. That is a developer console — VS Code's silhouette, or an LLM playground's. Specifically, for a parent:

- **Left rail** is a raw `p-listbox` of Spaces (Family / Private / Work) plus a hardcoded `<ul>` of three conversations rendering with **browser-default disc bullets** and no styling at all (`rail/space-rail.ts` has no `styles`), plus three `p-tag` "Agents" chips. It looks like an unfinished admin screen.
- **Right rail** is "**What the model can see**" — five toggles (Contacts, Calendar, Lists, Budget, Assets), a **model picker** ("Claude (default)"), and channel tags. This asks a parent to perform data-governance configuration before asking a question. It also renders broken: `.scope-row` has no CSS anywhere in the component, so the toggle overlaps its own label at 1440px ("Calendari", "Budget" collide with the switch).
- **The thread column** is ~420px wide inside a 1440px window, so two thirds of the screen is chrome for controls a family user will touch once, never.
- **No empty state, no suggested asks.** The composer is a bare `pInputText` with placeholder "Message Sneat Chat…". A first-time user faces a blank prompt — the single hardest UX problem in conversational products, and it is unaddressed.
- **The graph answer is rendered in monospace** (`Mia → Leo (Class 3B) → Anna, Leo's mum`). Provenance is a genuinely great idea; rendering it as an ASCII path turns a human relationship into a stack trace.
- **Mobile is better than desktop** (drawers + single column), which tells you the desktop layout is the mistake, not the content.

What is *right* and must survive: the **confirm card** (`Proposed · nothing changed yet` + Confirm / Edit / Cancel with the exact message text shown before sending) is the best-designed object in the entire product. Everything below builds around it.

### What the reference metaphor suggests

The reference hero is not a chat window. It is **a notebook with six handwritten asks, half of them already ticked**, next to a phone that says "Here when you need it." That image proposes a completely different mental model from a chat console:

- Asks are **objects you can see before you type them** — the blank-page problem is solved by a page that is never blank.
- Progress is **ticks**, not a transcript.
- The assistant is **ambient and patient**, not a conversational partner demanding turn-taking.
- The books labelled Health / Family / Work / Adventures are the **Spaces**, shown as things on a desk rather than as a listbox.

### Three paradigms

**Paradigm 1 — One calm column (evolutionary)**

- *First screen:* single centred column, max 680px. Greeting at top: "Morning, Alex." Below it, 5–6 **suggested asks as tappable cards** in the product's own voice, drawn from the user's actual data ("Who can drive Mia on Saturday?", "What's due this week?", "Why is next month more expensive?"). Composer pinned at the bottom. Space switcher is a small chip in the header ("Family ▾"), not a rail. **No permissions rail, no model picker** — scopes move behind a single "What Sneat can see" link in the header, opened only on demand.
- *Confirm moment:* the confirm card as it exists today, but full column width, with the exact outgoing text quoted, a per-recipient checkbox row, and a persistent amber left border until resolved. After Confirm it collapses to a one-line receipt with an Undo affordance for 30s.
- *Empty state:* the notebook. "Nothing yet. Here's what people ask on a Tuesday:" plus the six suggestion cards.
- *Cost:* small. Delete two rails, add a suggestions component.

**Paradigm 2 — Today, that talks (recommended)**

- *First screen:* not a chat at all. A **"Today" page** — a short, scannable card list of what is actually happening: *Saturday match · needs a lift (3 parents free)*, *Electricity bill €100 · proposed, waiting for you*, *Leo · dentist Tue 9:00*. Each card carries its own inline action. Below the fold, "Ask anything" with the same suggested asks. The composer is a persistent bottom bar; asking a question **pushes a conversation sheet up over Today**, and when it resolves, the result lands back into Today as a card.
- *Confirm moment:* confirm cards live in Today as first-class items with a `Waiting for you` badge, so a proposal is never lost in scrollback. The confirm sheet shows: what will change, to whom, on which channel, and *what will not* ("Nothing is sent until you confirm").
- *Empty state:* "Nothing needs you today." plus two or three set-up nudges (connect Telegram, add your family, forward a bill to your inbox) — the empty state does onboarding.
- *Why recommended:* it matches the actual product. Sneat AI is not a conversation product; it is a **proposal queue over a relationship graph**, reached through several front doors. A parent's real question is "does anything need me?", not "what shall I type?". It makes the confirm card the centre of the UI rather than a payload inside a transcript. It also degrades perfectly to Telegram (a message list is a Today feed) and to a phone, and it survives the fact that the model is one input among several. And it gives the marketing site a *screenshot worth taking* — the reason there are nine fake window frames on the site today is that the current chat has nothing worth photographing.
- *Cost:* medium. Reuses `thread`, `action-card`, `data-card`; adds a Today container and a sheet.

**Paradigm 3 — The notebook that fills itself**

- *First screen:* a paper-textured page of asks, most with an empty checkbox, a few pre-ticked with their answers folded underneath. Tapping an ask expands its answer in place; writing a new line adds one. No bubbles, no left/right alignment, no "AI is typing".
- *Confirm moment:* a proposed change appears as a **pencil-grey draft line** that must be traced over ("Confirm") to become ink.
- *Empty state:* the reference photo, essentially — a page with "Ask Sneat…" at the top and five faint example lines.
- *Assessment:* the strongest brand statement and the highest risk. Users have deeply learned chat conventions; a notebook that refuses bubbles will confuse some. **Recommendation: use it for the marketing hero and the empty state, not as the primary interaction model.** It gives the brand its image without betting the product on a metaphor.

**Verdict: build Paradigm 2, with Paradigm 3's visual language for the empty state and the website hero.** In all three, the confirm card is untouched: propose → show exact effect → Confirm / Edit / Cancel → receipt with undo.

**Delete from the chat regardless of paradigm:** the three-column grid, the "What the model can see" rail as a default-visible surface, the model picker, the Channels tag row, the unstyled conversations `<ul>`, and monospace rendering of relationship paths (render them as a sentence: *"Anna is Leo's mum, and Leo is in Mia's class."*).

---

## 6. Imagery and art direction

**The gap:** there are zero images on the site. This is not a polish gap, it is the whole gap. The reference mock's power comes almost entirely from one photograph.

**What fits.** Warm, real, tactile, **domestic-professional**. Soft directional daylight with visible cast shadows (the reference's window-light-through-leaves is exactly right). Off-white and pale wood surfaces. Shallow depth of field. Objects with evidence of use: a mug with a ring, a pen not perfectly aligned, a notebook with actual handwriting. Handwriting is the brand's secret weapon — it is the one thing an AI-generated competitor page never has, because it implies a person sat down and wrote an intention. **Nobody's face.** Faces date a page and force a demographic choice; hands, objects and rooms carry warmth without excluding anyone.

**What to avoid.** Stock "diverse team high-fiving". Blue-grey corporate desks. Isometric SaaS illustration with tiny people climbing charts. Purple/blue neural-network abstractions, glowing orbs, particle meshes, circuit-board textures — the entire visual vocabulary of "AI". 3D blob gradients. Screenshot-in-a-floating-laptop composites. And crucially: **more fake UI frames**. If a screen is worth showing, show the real screen; if it isn't real yet, show the object, not a drawing of a window.

**How to produce it.**

1. **Anchor with one commissioned photo shoot** (half a day, one photographer, one stylist, natural light). Shot list of 8–12 frames on one continuous set so the light matches: (a) the hero notebook-mug-phone-books composition; (b) the same desk from above with only the notebook; (c) a kitchen counter with a school letter, a phone showing a confirm card, car keys; (d) a hallway pinboard with a match schedule; (e) a desk with a laptop showing a terminal, a coffee, a printed spec; (f) 3–4 detail crops (pen on paper, hand tapping a phone, a stack of labelled books). Shoot the phone screens as **greenscreen/blank and composite the real UI** so screenshots stay updatable without a reshoot. This is the only way to be certain the imagery is not generated — and given the founder's own note about building trust with AI scrapers, being demonstrably real is a positioning asset.
2. **Generated is acceptable as a bridge**, but only under a locked recipe: one prompt spine reused verbatim for every frame, varying only the subject clause. Spine: *"editorial product photograph, off-white desk surface, soft morning window light with leaf shadows, shallow depth of field 50mm, muted warm neutrals, one small green plant, no people, no text overlays, natural imperfections"*. Then subject: *"…a lined notebook with handwritten checklist and a ceramic mug"*. Rules: never generate legible text in an image (the reference's handwriting is the exception and should be **real handwriting composited in**, because generated handwriting is the classic tell); never generate a UI screen; keep one colour of plant, one mug, one pen across the whole set.
3. **Stock only under rules,** if budget forbids both: single photographer/collection so light and grade match; no faces; no laptops-with-fake-charts; apply one shared grade (+warmth, lifted blacks, desaturated greens) so a heterogeneous set reads as one shoot.

**Per audience page.**

- **Home:** the reference hero photo, full-bleed on the right, bleeding under the nav. Handwritten asks on the notebook are the *actual* asks the product answers — that is the hero, the value prop and the feature list in one object.
- **/for-families/:** kitchen and hallway — the school letter, the pinboard, the car keys, a phone on the counter showing one confirm card. Evening lamp light rather than morning light, so it reads as a different chapter.
- **/for-work/:** the same desk language but colder and tidier — a second monitor edge, a printed sprint board, a cup of tea gone cold. Not an office stock photo; the same *person's* other room.
- **/for-developers/:** here, and only here, the imagery may be a screen — but a **real terminal screenshot**, sharply cropped, with real output. Developers are insulted by prop code. One real `sneat convo actions --json` capture beats ten drawn frames, and the current clipped-JSON frame is actively damaging on this page.
- **/trust/ and /roadmap/:** no photography. These pages earn their authority from being plain. Give them generous type and white space instead.

**Diagram direction.** The relationship graph deserves one real, hand-crafted illustration — an actual node-edge drawing with labelled edges ("mum of", "class 3B", "swim team"), drawn once as an SVG in the brand's hand, ideally reading as if sketched on the notebook paper. It replaces the current label-scatter and becomes the site's second signature image.

---

## 7. Design philosophy for the redesign

### Principles

1. **A page must be looked at before it is read.** So every page opens with one photograph or one drawn object, never with a card grid.
2. **Show the life, not the system.** So a family page shows a kitchen counter and a sentence a parent would actually say; the words "typed action", "registry", "facade" and "runtime" appear only on /trust/ and /for-developers/.
3. **One idea per screen, and each screen a different shape.** So no two consecutive sections may use the same container: a photo band cannot be followed by another photo band, and a card grid cannot be followed by another card grid.
4. **Honesty is a feature, but a landing page is not a backlog.** So consumer pages show at most three not-yet-shipped things and link to /roadmap/ for the rest; the full 32-row matrix and every `Source:` path live on /roadmap/ and /for-developers/ only.
5. **The confirm is the product.** So "It asks before it acts" appears above the fold on every page, and the confirm card is drawn at full fidelity at least once per page — as a real screenshot, never as a hand-built frame.
6. **Never make the reader do the system's configuration.** So the chat opens with suggestions and no rails, and scope/model controls live one tap away behind a single link.
7. **Nothing is hidden by a stylesheet.** So content is visible at `opacity: 1` in the served HTML; motion may only *add* (a slight rise from an already-visible state), and any reveal is CSS-only with `@supports`/`prefers-reduced-motion` guards and no JS-set `opacity: 0`.

### Typography

- **Display:** a warm geometric with real personality and a genuine Black weight — *Poppins* (matches the reference's feel) or, better because less used, **Gilroy / Cabinet Grotesk / Bricolage Grotesque**. Keep Manrope only if nothing else is affordable, but it is the reason the page reads as generic.
- **Body:** Inter is fine and should stay. Set it at **17px/1.6** for consumer pages (currently 16/1.5 — too tight for parents on a phone).
- **Accent, sparingly:** one handwriting face (*Caveat*, or better, a scan of real handwriting as SVG) used **at most twice per page** — on the notebook and on one pull-quote. Never for body copy, never for UI labels.
- **Monospace:** **only inside code blocks and terminal output.** Zero mono eyebrows. This one rule removes 18 slop signals from the site.
- **Scale:** 64 / 44 / 30 / 22 / 17 / 15 / 13 px. Two hero-scale steps (64 and 44) so a section can be *bigger news* than its neighbour.
- **Weight rules:** display 800 for H1/H2, 600 for H3, body 400, and **500 for lede paragraphs** so the sub-headline stops looking like a caption. Never below 400. `letter-spacing: -0.03em` on 44px+, `-0.01em` at 30px, `0` below.
- **Measure:** 60–68ch for body, **26–34ch for H1** (the current hero runs to 4 lines because the measure is unconstrained relative to the string length — shorten the string, not the type).
- **Eyebrows,** if kept at all: sentence-case body font at 15px in `--color-text-faint`, not caps, not mono.

### Colour and light

Keep teal as the brand's spine but stop making it the whole visual argument; buy the warmth back.

| Role | Hex | Use |
|---|---|---|
| Ink | `#0F1A18` | All headlines and body |
| Ink muted | `#4A5C58` | Ledes, secondary |
| Paper | `#FFFDF9` | Page ground — **warm** white, replacing `#ffffff` |
| Paper 2 | `#F6F1E8` | Alternating band — a *visible* warm cream, replacing `#f6f9f8` |
| Teal (brand) | `#0F766E` | Primary buttons, links, logo dot |
| Teal deep | `#0B4F4A` | Hover, dark bands (replacing near-black `#07110f`) |
| Teal wash | `#E3F0EC` | Tints only |
| Sun | `#E9A23B` | The warm accent — 5% of the page, on confirm affordances and highlights |
| Sun wash | `#FBEFD9` | The confirm card's ground |
| Ash | `#DED8CD` | Warm hairlines, replacing `#dfe8e6` |

**How much accent:** teal ≤ 8% of any viewport's pixels, sun ≤ 5%. Retire indigo `#6366f1` entirely — statuses map to teal/sun/ash, not five hues.

**The role of warmth:** warmth is not decoration here, it is the argument. This product asks a family to let software read their bills and their children's schedules; a cold clinical page makes that a harder ask, and the reference mock understands that. Warmth arrives three ways: the paper ground (`#FFFDF9` not `#FFFFFF`), photographic morning light, and the sun accent reserved for the moment of consent. **The confirm card should be the warmest object on any screen** — the thing that asks you should feel like a hand, not an alert.

**Light:** one real light direction per photograph (upper left), and shadows in the UI that agree with it — `0 18px 40px -22px rgba(30,24,16,.28)`, warm-tinted, never neutral grey. No gradient blobs. If a section needs lift, lift it with a photograph or a colour band, not a wash.

### Layout rhythm

- **Grid:** 12 columns, 1200px max, 32px gutters, 24px page margin (mobile 20px). Consumer text blocks live on 6–7 columns, never full width.
- **Spacing scale:** 4 / 8 / 12 / 20 / 32 / 52 / 84 / 136 (roughly ×1.6). Section padding: **136 top / 136 bottom** for the two or three tentpole sections, 84 for supporting ones. Current uniform `clamp(3rem, 8vw, 6rem)` on all nine sections is exactly what makes the page feel machine-set.
- **How sections differ — a mandated sequence for home:**
  1. **Hero:** full-bleed photo right, copy left, no card.
  2. **Four benefit tiles:** no boxes at all — icon, bold line, two lines of text on open paper (as in the reference; the reference's tiles have *no borders*, which is why they breathe).
  3. **The graph:** asymmetric — a large hand-drawn SVG graph on the left at 7 columns, three short claims stacked on the right at 4. Coloured band ground.
  4. **A real screenshot,** full-bleed, of the confirm moment, with one caption. No frame chrome.
  5. **Four use-case cards** with a quoted ask in each (the reference's Plan / Organise / Understand / Coordinate row — this is the one card grid the page is allowed).
  6. **Trust:** six short facts as a two-column *list*, not cards, on the dark teal band, with the "How it stays safe →" link at display size.
  7. **Ecosystem strip:** one horizontal row of app names, small, low contrast, as in the reference.
  8. **CTA:** photo-backed, one button.
- **Max two card grids per page. Max one dark band per page.** (Home currently has six grids and two dark bands.)

### Motion

- **Moves:** the primary button (translateY -1px, 120ms); the confirm card on resolution (collapses to a receipt, 240ms, with the sun accent fading out); a suggestion chip on press; page transitions never.
- **Never moves:** headlines, photographs, cards on scroll, section entrances, numbers counting up, anything on the trust page.
- **Content is never hidden by a stylesheet or a script.** Replace `RevealScript.astro`'s JS `opacity: 0` entirely. If any entrance animation survives, it is CSS-only via `animation-timeline: view()` inside `@supports` and `@media (prefers-reduced-motion: no-preference)`, and its `from` state is `opacity: 1; transform: translateY(8px)` — a rise, not a fade-in — so a failed stylesheet still leaves a readable page.
- **Reduced motion:** everything above becomes instant.

### Voice

**We say:** short declaratives about a real Tuesday. Names (Mia, Leo, Anna). Concrete numbers (€100, Saturday 10:00). "It asks before it acts." "Nothing is sent until you confirm." "You can correct it." Plain verbs: knows, asks, proposes, remembers, waits.
**We never say:** "revolutionary", "seamless", "powerful", "leverage", "AI-powered", "supercharge", "unlock", "empower". No em-dash-heavy hedging. No "your data, your rules" without the mechanism beside it. No exclamation marks. On consumer pages: no "typed action", "registry", "facade", "runtime", "scope", "Space" (say "your family's private area"), no repo paths, no version numbers. **Never a bare "Sneat"** — always Sneat AI, Sneat Chat, Sneat.app, Sneat.work, Sneat.club, Sneat Co.
**On honesty:** anything not Live is either omitted from consumer pages or shown with a plain-word status ("not yet", "in testing") — never claimed in the present tense. The /roadmap/ page keeps the full five-status system as it is today; it is good.

### The trust layer

Where "asks before it acts" lives, so it reassures without nagging:

1. **In the hero sub-line, once, on every page.** Six words, no elaboration.
2. **In one real screenshot per page** — the confirm card, warm ground, `Proposed · nothing sent yet`, Confirm / Edit / Cancel. Seeing it is worth more than any sentence about it.
3. **In one dark-band trust section per landing page**: six one-line facts, plain type, no cards, no icons, linking to /trust/.
4. **Never as a badge, a shield icon, a lock glyph, a "SOC2-style" seal, or a pill.** The current 30-pills-per-page approach is the nagging version.
5. **Status badges** stay on /roadmap/, /for-developers/ and /skills/ where an operator wants them, and appear on consumer pages **only inside the "what's coming" block**, at most three at a time.
6. **In the product**, the reassurance lives on the object it describes: the confirm card says what will happen and what has not happened yet, and the receipt afterwards says what did. No global banner, no persistent warning strip.

---

## 8. Prioritised change list

### Quick wins on the current site (do this week; no redesign required)

| # | Change | Impact | Effort | Touches |
|---|---|---|---|---|
| 1 | Stop making "Open Sneat Chat" the primary CTA while /chat/ is a mockup. Promote "Try @SneatBot on Telegram" (Live) to primary everywhere; demote chat to "Preview Sneat Chat". | **H** | S | `data/site.ts` (nav cta), `data/hero.ts`, `CtaBand.astro` |
| 2 | Remove `Source: backstage/spec/ideas/*.md` from consumer pages. Keep it on /roadmap/ and /for-developers/ only. | **H** | S | `CapabilityRow.astro` (add an `showSource` prop), `for-families.astro`, `for-work.astro` |
| 3 | Cut the capability matrix on /for-families/ and /for-work/ down to the Live + Beta rows plus a "See the full roadmap →" link. | **H** | S | `for-families.astro`, `for-work.astro` |
| 4 | Fix the /skills/ status pill stretching full card width (add `justify-self: start` / `align-self: start`). | **H** | S | `pages/skills/index.astro` |
| 5 | Fix the /chat/ context-panel toggle overlapping its label — `.scope-row` has no styles at all. | **H** | S | `chat/src/app/context/context-panel.ts` |
| 6 | Fix the clipped JSON in the /for-developers/ hero frame (shorten the sample or let it wrap). | M | S | `pages/for-developers.astro` |
| 7 | Remove the JS `opacity: 0` reveal entirely; ship content visible. | **H** | S | `RevealScript.astro`, `global.css` |
| 8 | Restore a real mobile nav (Families / Work / Developers / Skills / Trust are unreachable at 375px). | **H** | M | `@sneat/astro` nav component |
| 9 | Kill monospace eyebrows: `.eyebrow` becomes sentence-case body font, `--color-text-faint`. Removes 18 slop signals in one edit. | **H** | S | `global.css` |
| 10 | Warm the ground: `--color-bg: #FFFDF9`, `--color-bg-2: #F6F1E8`, `--color-border: #DED8CD`. One-line change, whole-site effect. | **H** | S | `tokens.css` |
| 11 | Shorten the H1 to one of the three hero options; drop the "SNEAT AI" eyebrow and the third CTA. | **H** | S | `data/hero.ts`, `Hero.astro` |
| 12 | Retire indigo `#6366f1`; map Roadmap/Vision to warm-ash tones inside the existing palette. | M | S | `StatusPill.astro` |
| 13 | Give the three audience pages three distinct H2 sets instead of the same two verbatim. | M | S | `TailoredLayout.astro`, `data/moments.ts` |
| 14 | Stop rendering relationship paths in monospace; render them as a sentence. | M | S | `chat/src/app/thread/graph-card.ts`, `GraphSection.astro` |

### Redesign (the real work)

| # | Change | Impact | Effort | Touches |
|---|---|---|---|---|
| 15 | **Commission the photography.** Half-day shoot, 8–12 frames, one set, composited real UI. Everything else in this list depends on it. | **H** | M | new `public/img/` |
| 16 | **Rebuild the home page to the mandated section sequence** (photo hero → borderless benefit tiles → asymmetric graph section → real confirm screenshot → four use-case cards → trust list on dark teal → ecosystem strip → photo CTA). Nine sections become eight, and no two share a shape. | **H** | L | `pages/index.astro`, all `components/home/*` |
| 17 | **Delete `UiFrame.astro` and every hand-drawn window.** Replace with real screenshots or with objects. | **H** | M | 9 usages across home + 3 audience pages + /skills/sneat/ |
| 18 | **Chat: Paradigm 2 (Today, that talks).** Delete the three-column grid and both rails; build the Today feed, the ask sheet, suggested asks, the empty state, and the receipt-with-undo. | **H** | L | `chat/src/app/shell/*`, new `today/`, `rail/`, `context/` deleted |
| 19 | **New display typeface + the 64/44/30/22/17/15/13 scale**, two hero-scale steps, 17px body. | **H** | M | `tokens.css`, `global.css` |
| 20 | **Hand-drawn relationship-graph SVG** with labelled edges, in the brand's hand, as the site's second signature image. | **H** | M | `GraphSection.astro`, `/for-families/` |
| 21 | **Rewrite consumer copy to remove system vocabulary** ("typed action", "registry", "facade", "runtime", "scope", "Space") from home and /for-families/. | **H** | M | `data/*.ts`, `pages/for-families.astro` |
| 22 | **Per-audience art direction** (kitchen/hallway for families; cold desk for work; one real terminal capture for developers) so the three pages stop being one template. | M | M | three page files + images |
| 23 | **Spacing rhythm:** 136px on tentpole sections, 84px on supporting ones; retire the uniform section clamp. | M | S | `global.css`, section components |
| 24 | **Motion policy:** only buttons and confirm resolution move; delete card-hover lift and staggered delays. | M | S | `global.css`, all card components |
| 25 | **Real screenshot pipeline** so marketing images update when the product does (a Playwright capture job into `public/img/screens/`). | M | M | new CI job |
| 26 | **A brand illustration set** for the four benefit tiles — hand-drawn, warm, no isometric SaaS people. | M | M | new assets |

---

## 9. What to keep

These earn their place and must survive the redesign:

1. **The `/trust/` page, almost verbatim.** Numbered, concrete, architectural ("The model emits actions from a published registry… The runtime validates every action before anything runs"), and it refuses to hedge. It is the best writing on the site and the strongest differentiator against every competitor. Give it better type and more air; change nothing else.
2. **The typed-action / propose-then-confirm story itself**, and specifically the sentence *"Destructive actions always confirm, even when an agent is told to auto-approve. That rule is enforced by the runtime that executes the action, not by the wording of a prompt."* That is a category-defining sentence. Put it on the home page.
3. **The confirm card object** — `Proposed · nothing changed yet` + the exact outgoing text + Confirm / Edit / Cancel. Best-designed thing in the product. Make it warmer and make it the hero screenshot.
4. **The data-driven status system** (`capabilities.ts`, `channels.ts`, `StatusPill`, the generated /roadmap/). One source of truth for every badge on the site is genuinely rare and genuinely honest. Keep the machinery; reduce where it is *displayed*.
5. **`/roadmap/` as a page.** "This page is generated from the same data as every badge on the site. If a status changes, it changes everywhere." Keep it exactly as it is, including the `Source:` paths — on this page they are a feature.
6. **`llms.txt` / `llms-full.txt`** and the structured JSON-LD. Directly serves the founder's "build trust with AI agent scrapers" instruction, and almost nobody does it properly.
7. **The `/agents/` page's "NEVER ON ITS OWN" column.** Stating each agent's limit beside its job is a strong, distinctive idea. Fix the mono micro-label; keep the structure.
8. **"Not a contact list. The parents of your kid's friend."** The single best line on the site and the clearest statement of the relationship graph. It should probably be the home headline (hero option B).
9. **The moment structure** (*ask it / feed it / see it*) as a content model — it forces concreteness. Restyle it out of mono micro-caps and cut it from 15 cards to 4.
10. **`@sneat/astro` shared chrome, the i18n scaffolding, and the mobile overflow guard** in `global.css` (the `min-width: 0` grid-track fix and `pre` wrapping) — quiet, correct engineering that should not be disturbed.
11. **The honest "Preview mockup — nothing is saved" strip on /chat/.** It is the right instinct in the wrong place: the fix is not to remove the strip, it is to stop pointing every CTA on the site at the page that needs it.
