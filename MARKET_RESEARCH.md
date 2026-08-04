# Market Research — Peptide/GLP-1 Tracker Category (July 2026)

**Purpose:** Ground our roadmap in what's actually working, failing, and missing across real competitor apps — not assumptions. This feeds directly into `SCOPE_SHEET_v2.md` prioritization.

**Method:** Reviewed public App Store/Google Play listings, ratings, review text, and independent comparison sites for every dedicated peptide/GLP-1 tracker with an active listing as of July 2026.

---

## 1. The Competitive Landscape

| App | Platform | Rating | Reviews | Pricing | Standout feature |
|---|---|---|---|---|---|
| **PepTracker: Dose Log** | iOS only | 4.7★ | 361 (largest in category) | Free (2 protocols) → $4.99/mo unlimited | Simplicity, largest social proof |
| **Regimen** | iOS + Android | 4.9★ | 70+ | Free (1 compound) → $4.99/mo or $39.99/yr | "Signals": correlates doses with bloodwork/sleep/check-ins |
| **PeptIQ** | iOS, Android, Web | 4.3★ | 39 | No free tier — subscription from day 1 (weekly/monthly/annual, 3-day trial on annual only) | AI chatbot + vial scanner (camera reads label, pre-fills data) |
| **Smart Peptide Tracker** | Android (+ some iOS/web) | 4.8★ | ~96 | **$34.99 one-time** — no subscription | Only major one-time-price option |
| **PeptideKit** | iOS only | — | 178 | Freemium | Journaling + streaks + AI chat layered on tracking |
| **Peptide Tracker & Calculator** | iOS only | High (strong reviews cited) | — | Free + Pro subscription | Deep vial/calculator detail, injection site rotation w/ rest-period logic, **on-device only storage** (privacy angle) |
| **Peptide Log** | iOS only | — | — | Paid, no free tier | "Track literally everything" (purchases, dilutions, custom mixes) — but recent iOS 26 crash complaints |
| **Pinned** | Web PWA | — | — | **Free, full engine, no compound limit** | Only app with an automated interaction/safety-severity engine + PK simulator |
| **OptiPin** | iOS only | — | — | 14-day trial, on-device | Hormone-level forecasting (TRT-focused), most "private-by-design" positioning |
| **PeptideAI** (Pep AI's rebrand/relaunch) | iOS | — | Positive review snippets | Free + trial | AI coach with protocol context, body-comp camera scanner, **partners with an external telehealth provider (Overtime Men's Health) for prescriptions** — surfaced in-app |
| **Peptide Assistant** | Web PWA, cross-platform | — | — | 100% free forever | Deliberately minimal — no calculator, no site rotation, just fast daily logging |
| **Shotsy** | iOS | — | — | Freemium | GLP-1 only (not multi-peptide) — different category, worth noting as adjacent competitor |

---

## 2. What's Actually Working (praised repeatedly across real reviews)
- **Fast, low-friction logging** — "clean, simple, doesn't overwhelm" is the single most repeated compliment across apps (PepTracker, Peptide Tracker & Calculator)
- **Injection site rotation with rest-period logic** — not just "which site," but *when it's safe to reuse* a site, shown via color-coded status (ready/resting/inactive)
- **Reconstitution calculators that are genuinely trusted** — reviewers explicitly credit these with helping them avoid dosing errors; this is treated as a safety feature, not a nice-to-have
- **Responsive developers** — multiple 5-star reviews cite a developer personally replying to bug reports within a day. Review responsiveness is itself a differentiator people mention unprompted
- **Correlating doses with outcomes** (Regimen's "Signals") — connecting dose history to bloodwork/weight/sleep is called out as the difference between "a logbook" and "a tool you keep"
- **Vial/label scanning** (PeptIQ) — camera-based auto-fill of compound details is repeatedly named as a time-saver and a real differentiator, not a gimmick

## 3. What's Actually Failing (real complaints, not guesses)
- **Free tiers that are too limited to be useful** — Regimen's 1-compound free tier is directly called "not a peptide tracker, that's a demo" by an independent reviewer. Multiple apps cap free users at 1-2 compounds, which blocks any multi-compound (stack) use case entirely
- **Subscription-only apps with no trial except on annual plans** — PeptIQ's model (must commit annually to get any trial) is flagged as a friction point
- **Stability regressions on iOS OS updates** — Peptide Log has active, recent complaints about iOS 26 crashing the app on launch — a reminder that ongoing OS compatibility maintenance is not optional
- **No reverse-calculation mode** in some calculators (enter desired dose → get water-to-add, rather than only forward math) — explicitly named as a gap
- **"Private" marketing that doesn't match the actual App Store privacy label** — an independent reviewer specifically warns readers to check the label themselves because several apps' privacy claims don't match their disclosed data practices. This is a trust/credibility risk category-wide, and a real opportunity for an app that's actually straightforward about it
- **Platform fragmentation** — most serious/deep trackers are iOS-only; Android users are underserved (Smart Peptide Tracker is the only strong dedicated Android option)
- **Structural conflict flagged by reviewers:** apps that mix vendor price indexing / affiliate purchase links into the same experience as health logging are called out as a credibility problem by at least one independent review methodology

## 4. Pricing Patterns
- **Freemium is the dominant model**, typically gated by *number of compounds trackable*, not by feature category
- **Realistic subscription price band: $4.99/month or ~$35-40/year** — this is the market rate, not a guess
- **One-time purchase exists but is the minority approach** ($34.99 one-time is the one clear example) — mostly Android
- Nobody has cracked a free tier that's both generous AND sustainable — this is a real opportunity if execution is strong, not just a marketing angle

## 5. Regulatory Context Worth Tracking
- An FDA advisory committee (PCAC) met July 23–24, 2026 to review 7 peptides for potential reclassification on the compounding bulk substances list. This signals the category is moving toward more regulatory scrutiny, not less — reinforcing that our compliance posture (no dosing directives, clear disclaimers, tracking-only framing) is the right long-term bet, not overcaution.

---

## 6. What This Means for Our Scope Sheet
Cross-referencing this against what we've already built and what's in `SCOPE_SHEET_v2.md`:

**We already have, that's validated as "what works":**
- Fast logging, reconstitution calculator, injection site rotation, inventory — all directly validated as praised features elsewhere

**Real gaps vs. competitors, worth considering for the backlog:**
1. **Vial/label scanning** (camera → auto-fill compound details) — validated as a genuine differentiator (PeptIQ), and something we noted as "not built" earlier in this project. Worth scoping properly now with real market signal behind it.
2. **Reverse reconstitution calculator** (enter desired dose → get water-to-add) — small build, named gap in competitors, easy win
3. **Multi-compound free tier generosity** — our free tier is currently more generous than most competitors already (we don't cap compound *count* on free, only reminders/sleep/PDF/chat) — this is a genuine competitive advantage worth calling out in App Store marketing copy, not something to build
4. **Privacy-label honesty as a selling point** — since this is flagged industry-wide as a trust gap, our actual RLS-enforced, per-user-isolated architecture is a real selling point — worth making explicit in App Store privacy nutrition label and marketing, not a new build
5. **OS-update regression testing** — not a feature, but a process: budget time each iOS release to smoke-test before it breaks in production like it did for a competitor
6. **Bloodwork/lab correlation** (Regimen's differentiator) — bigger lift, would need lab data entry + correlation logic; flagging as a longer-term "Planned" item, not urgent

**Explicitly NOT recommended, despite competitor presence:**
- Vendor/affiliate price comparison features (PeptideAI, Peptide Library) — flagged by independent reviewers as a credibility conflict with health tracking; also sits close to a "facilitating sourcing" compliance line we've deliberately avoided
- AI-driven "protocol builder" or interaction/severity grading engines — while Pinned differentiates on this, an automated system grading interaction severity edges toward clinical decision support, which is a bigger compliance and liability surface than a tracking app should take on without medical/legal review first
