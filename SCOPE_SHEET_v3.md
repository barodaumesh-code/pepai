# Scope Sheet v3 — Original + Amendments

**How this works from now on:** every batch below gets built ONE AT A TIME. After each batch, I stop, show you what changed, and wait for your explicit approval before starting the next one. No more multi-item batches bundled together without a checkpoint.

---

## PART 1 — ORIGINAL SCOPE (for reference, already built)
The original 10-batch MVP plus Batches 11–16: whitelabel branding, auth, inventory, dose logging, injection site rotation, calculators, progress tracking, sleep/Health sync, AI chat, PDF export, monetization (RevenueCat), reverse calculator, vial scanning, icon set, and the new light visual theme (in progress). Full detail lives in `PROGRESS.md`.

---

## PART 2 — AMENDMENTS (new work, from your latest feedback + wireframe)

Each amendment category below is its own set of batches. **Nothing starts until you say go on that specific batch.**

### Amendment Category A — UI (visual rebuild to match `peptide-app-ebike-style.html`)
| Batch | Scope | Status |
|---|---|---|
| A1 | Theme tokens, fonts, floating nav bar, Home screen | ✅ Done (Batch 16) |
| A2 | Welcome screen (dark hero) + Inventory list/detail screens (product-card + battery-pill style) | ✅ Done |
| A2b | Home screen elevated to match reference photography level (real vial photos, filter pills, swipe pill) | ✅ Done |
| A3 | Log Dose / site-select screen (dark "command" hero, glass readouts, alert banner) | ✅ Done |
| A4 | Progress screen (light chart card restyle) + Assistant screen (pill mic bar, chat bubbles) | ✅ Done |
| A5 | Remaining screens: Calculators, Settings, all "add/edit" forms — restyled to match | ✅ Done |

**All of Scope Sheet v3's Category A (UI) is now complete.** Every screen in the app has been visually rebuilt to match the approved wireframe/reference, not just the theme tokens.
| A4 | Progress screen (light chart card restyle) + Assistant screen (pill mic bar, chat bubbles) | ⬜ Not started |
| A5 | Remaining screens: Calculators, Settings, all "add/edit" forms — restyled to match | ⬜ Not started |

### Amendment Category B — Auth & Sign-In Issues
| Batch | Scope | Status |
|---|---|---|
| B1 | Fix session not persisting (AsyncStorage bug) | ✅ Done (Batch 15) |
| B1b | Fix sign-up navigating to Home without a real session (email confirmation bug) | ✅ Done (Batch 18) — real root cause of "sign-in not working" |
| B4 | Fix nav bar only showing Home icon + fix persistent paywall routing warning | ✅ Done (Batch 18) |
| B2 | Verify Apple Sign-In flow end-to-end on a real device (Simulator can't test this at all) | ⬜ Blocked on: enabling Apple provider in Supabase dashboard first, then a real iPhone |
| B3 | Any further auth bugs you hit after confirming B1 on a clean rebuild | ⬜ Not started — logged as needed |

### Amendment Category C — Calculators & In-App Features
| Batch | Scope | Status |
|---|---|---|
| C1 | Reminder-with-compound flow (set a reminder right after adding a vial) | ✅ Done (Batch 16) |
| C2 | Verify/fix calculator screens end-to-end on the new theme | ✅ Done — fully redesigned in Batch A5, not just border-patched |
| C4 | AI chat context-awareness (reference user's own logged data, still no dosing advice) | ✅ Done (Batch 19) |
| C5 | CSV export alongside existing PDF export | ✅ Done (Batch 19) |
| C3 | Anything else you flag once you're actually testing on a clean build | ⬜ Open — ongoing |

### Amendment Category D — Feature Parity (from reference app screenshots)
Real features spotted in the reference app's screenshots that we don't have yet. Sequenced, one batch at a time, same approval process as everything else.

| Batch | Scope | Status |
|---|---|---|
| D1 | Compound catalog/library (search, categories, pick-from-list instead of only typing a name) | ✅ Done — just built |
| D2 | Protocols/Stacks (group compounds into a named schedule, e.g. "Evening Stack — every day") | ✅ Done (Batch D2) |
| D3 | Drag-to-reorder compound shelf + vial icon visual upgrade | ✅ Done (Batch D3) |
| D4 | Visual syringe scale for reconstitution calculator | ✅ Done (Batch D4) |
| D5 | Nutrition tracking (protein/calories/water) | ✅ Done (Batch D5) |
| D6 | Workout tracker (rotation logic, not literal diagram), progress photos, side-effects (linked to existing symptom log) | ✅ Done (Batch D6) |
| D7 | Expanded Settings — most items done, Language/Transfer Data NOT built (see PROGRESS.md) | ✅ Mostly done (Batch D7) |
| — | Pharmacokinetic "blood level" simulator ("Peaks in 2h") | ❌ **Not building** — see reasoning below |

**Why the PK simulator is declined, not just deferred:** modeling estimated active drug levels over time is a step toward clinical dosing decision-support, not passive tracking — this is the same category of feature (alongside automated interaction-severity engines) that got explicitly ruled out during the original market research pass, for real liability reasons, not a style preference. Happy to revisit only if you get dedicated medical/legal review specifically for that feature.

---

## How to approve a batch
Just say something like **"go ahead with A2"** or **"do B2 next"** — I'll build only that one batch, tell you exactly what changed, give you the zip, and stop again until you approve the next one.

## Change Log
| Date | Change |
|---|---|
| This session | Scope Sheet v3 created — restructured into Original + categorized Amendments, strict one-batch-at-a-time approval process going forward |
| Batch 18 | Nav bar, paywall routing architecture, and sign-up session bug fixed (real bugs found from testing) |
| Batch 19 | AI chat context-awareness + CSV export built; dead `scan-vial` function removed; full nav/service/env audit run clean |
