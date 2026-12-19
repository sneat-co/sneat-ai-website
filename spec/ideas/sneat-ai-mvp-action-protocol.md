---
format: https://specscore.org/idea-specification
status: Draft
---

# Idea: Sneat.ai MVP — the Action Protocol

**Status:** Draft
**Date:** 2026-09-07
**Owner:** alex
**Promotes To:** —
**Supersedes:** —
**Related Ideas:** —

## Problem Statement

How might we let a family operate Sneat (shopping lists, calendar, contacts) by
talking to a small, cheap AI model in English or Russian without the model ever
guessing who "Vasilisa" is, which Friday is meant, or whether something repeats?

## Context

Sneat already had a typed-action conversational runtime for Telegram (backstage
ADR 0006), a `sneat` CLI, and a thin skills repo (`sneat-co/sneat-ai`). None of
them supported incomplete requests that are enriched over several turns,
graded validation, or deterministic questions. The founder set the direction
on 2026-09-07: the model understands language, Sneat understands Sneat.

## Recommended Direction

A progressive **Action Protocol** owned by a new backend module
(`sneat-co/sneat-ai-backend`, served on `api.sneat.cloud/v0/sneatai/*`): the
agent submits a language-independent semantic candidate, Sneat resolves
contacts and dates, returns prioritised combined questions with importance
levels, accepts semantic patches against the same `act_*` id, and commits only
when its own validation allows it — through the owning extensions' facades.
Claude Code is the first harness (skill + `sneat action …` CLI commands);
drafts stay on the client, the server records commits for audit and
idempotency. Chatwright drives the model in print mode for end-to-end proof.

## Alternatives Considered

- Extending the Telegram runtime's flat typed actions — no plurality,
  grouping, importance or multi-turn state; would have coupled the MVP to a
  bot transport.
- Server-held drafts only — one extra round trip and record per step; kept as
  the mode for API-direct agents, not the default.
- A separate skill per domain — would duplicate rules the validator already
  enforces; one generic skill plus a served schema instead.

## MVP Scope

Listus, Calendarius, Contactius through one skill: buy (with contacts and
deadlines), schedule (one-off, appointment, multi-slot weekly recurrence,
corrections, per-date exceptions), birthdays; EN/RU/mixed; deep links;
verified against the real backend in memory and on production.
Specification: `sneat-ai-backend/spec/features/action-protocol`; status and
evidence: `sneat-ai-backend/docs/mvp-status.md`; deferred items:
`sneat-ai-backend/docs/mvp-part-2.md`.

## Not Doing (and Why)

- Listus item ↔ contact links and due dates on the item — needs the linkage
  expansion in flight; part 2.
- Folding the schema into `sneat-go-core/convospec` — core-module change; part 2.
- Web/mobile/Telegram surfaces of the protocol — harness first, surfaces later.
- Debtus, Bills, Budgetus, Splitus, Assetus — out of MVP scope by brief.

## Key Assumptions to Validate

| Tier | Assumption | How to validate |
|------|------------|-----------------|
| Must-be-true | A small model can drive the protocol reliably when the schema and validator carry the rules | Haiku matrix in `docs/mvp-status.md` (9/9 after the skill fix) |
| Should-be-true | Families accept "for Vasilisa" rendered into item titles until linkage lands | Part-2 feedback |
| Might-be-true | The channel-based Claude Code harness becomes usable once allowlisted | `chatwright/runtime-go` `claudechannel` retry |

## SpecScore Integration

The implementation specification lives in the backend repository
(`sneat-co/sneat-ai-backend/spec/features/action-protocol`); this Idea is the
product-level pointer and is not promoted inside this repository.

## Open Questions

- Production test account for the live Chatwright suite and UI deep-link checks.
- Whether the org allowlists the Chatwright channel plugin (`allowedChannelPlugins`).

---
*This document follows the https://specscore.org/idea-specification*
