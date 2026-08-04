# Scope Sheet v2 — Post-Launch Feature Backlog

**Status:** v1 (the original 10-batch MVP plan) is complete — see `PROGRESS.md` for what's built.
This document is the living backlog for everything after that.

---

## How this document works
- Each item has a **status**: 🟢 Done · 🟡 In Progress · ⚪ Planned · 🔵 Under Discussion
- Each item has a **batch number** once it's scheduled (Batch 11, 12, 13...)
- We add to this document *before* building, not after — if something new comes up mid-conversation, it gets logged here first, then scheduled, then built. This keeps the backlog as the single source of truth instead of scattered chat history.
- `PROGRESS.md` stays the log of *what was actually built*; this document is the log of *what's planned and why*.

---

## 🟢 Done — v1 MVP (Batches 1–10)
Whitelabel branding · Auth + compliance onboarding · Inventory management · Dose logging + reminders · Injection site rotation · Calculators · Weight/symptom tracking + charts · Sleep tracking + Apple Health sync · AI chat assistant · PDF export · Submission guide

---

## 🟢 Done

### Batch 14 — Real Icon Set (Design Pass Implementation) ✅
Implemented the reviewed/approved wireframe icon set into actual code. See `PROGRESS.md` Batch 14.

### Batch 13 — Vial/Label Scanning ✅
Built as scoped (photo → text extraction via Claude vision, not barcode lookup). See `PROGRESS.md` Batch 13.

### Batch 12 — Reverse Reconstitution Calculator ✅
Built as scoped. See `PROGRESS.md` Batch 12.

### Batch 11 — Monetization (RevenueCat + Paywall) ✅
Built as proposed below. See `PROGRESS.md` Batch 11 for implementation details and setup steps.

---

## 🟡 Scheduled Next
*(Nothing currently scheduled — add the next item here before building it.)*

### Reference: Batch 11 free vs. paid split (as implemented)
| Feature | Free | Paid |
|---|---|---|
| Inventory management | ✅ | ✅ |
| Dose logging + reminders | ✅ (limited: 1 active schedule) | ✅ Unlimited schedules |
| Injection site rotation | ✅ | ✅ |
| Calculators | ✅ | ✅ |
| Weight/symptom tracking + charts | ✅ | ✅ |
| Sleep tracking + Health sync | ❌ | ✅ |
| AI chat assistant | ✅ (5 messages/month) | ✅ Unlimited |
| PDF export | ❌ | ✅ |
| Vial/label scanning (Batch 13) | ❌ | ✅ |

*(This is a starting proposal, not a decision — flag anything you want moved between columns.)*

**Compliance note:** Apple requires its own In-App Purchase system for anything unlocked digitally inside the app — Stripe/other processors aren't allowed for this. RevenueCat wraps StoreKit so we don't have to hand-build native subscription code.

---

## ⚪ Planned (not yet scheduled)

### From market research (see `MARKET_RESEARCH.md` for full analysis)
- **App Store marketing angle, not a build task:** our free tier is already more generous than most competitors (no compound-count cap) and our RLS-enforced privacy architecture is genuinely strong — worth making explicit in App Store listing copy and the privacy nutrition label rather than treated as "already obvious"
- **Process, not a feature:** budget a smoke-test pass on each new iOS release before it ships — a competitor (Peptide Log) has live, unresolved complaints about an OS update breaking their app

### Other planned items
- Android build (same codebase, needs `app.config.ts` + `eas.json` Android blocks)
- AI chat with context awareness (referencing the user's own logged data in responses, still without giving dosing directives)
- Push notification server (for cross-device sync of reminders, beyond the current local-only notifications)
- Data export formats beyond PDF (CSV export for spreadsheet users)
- Multi-language support
- Bloodwork/lab entry + correlation with dose history (bigger lift — a competitor's key differentiator, but needs real scoping before committing)

## Explicitly decided against (with reasoning)
- **Vendor/affiliate price comparison / peptide sourcing links** — flagged by independent reviewers as a credibility conflict when mixed with health tracking; also sits close to a "facilitating sourcing" line we've deliberately stayed away from since Batch 2
- **Automated interaction/severity grading engine** (like Pinned's safety engine) — bigger compliance and liability surface than a personal tracking tool should take on without dedicated medical/legal review; revisit only with that review in place, not as a normal batch

## 🔵 Under Discussion
- (Nothing currently — add items here as they come up before they're scheduled)

---

## Change Log
| Date | Change |
|---|---|
| Batch 10 complete | v1 MVP finished, this document created |
| Batch 11 complete | Monetization (RevenueCat, paywall, free/paid gating) shipped |
| Post-Batch-11 | Market research completed (`MARKET_RESEARCH.md`) — backlog updated with validated gaps and explicit no-build decisions |
| Batch 12 complete | Reverse reconstitution calculator shipped |
| Batch 13 complete | Vial/label scanning shipped (photo → text extraction via Claude vision) |
| Batch 14 complete | Real icon set (Feather via @expo/vector-icons) implemented app-wide, replacing emoji placeholders |
| Batch 11 complete | Monetization (RevenueCat, paywall, free/paid gating) shipped |
| Post-Batch-11 | Market research completed (`MARKET_RESEARCH.md`) — backlog updated with validated gaps and explicit no-build decisions |
| Batch 12 complete | Reverse reconstitution calculator shipped |
| Batch 13 complete | Vial/label scanning shipped (photo → text extraction via Claude vision) |
