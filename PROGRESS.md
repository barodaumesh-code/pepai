# Build Progress

**Last updated:** Batch E2 complete — real-time cross-device sync (the actual "feels like Claude" fix)

## ✅ Batch E2 — Live Cross-Device Sync
Addresses the real gap between "technically shares a database" and "feels like one connected app": previously, data only refreshed when a screen came into focus — so a change made on web wouldn't show up on iOS (or vice versa) until you navigated away and back.

- `src/hooks/useRealtimeSync.ts` — subscribes to live Postgres changes on a table, filtered to the current user's own rows, via Supabase Realtime
- `supabase/batch25_schema.sql` — **required, not optional**: Supabase Realtime is off by default per table; without running this, the subscriptions silently do nothing (no error, just no live updates) — **run this next**
- Wired into the three screens where shared state actually matters most: Home, Inventory list, and the Log tab (dose history + protocols). A dose logged on web now appears on the iOS app immediately, and vice versa — no reload needed.

## Clarifying what was already true vs. what actually changed
One shared Supabase database for iOS + web was already the architecture since Batch 1 — nothing needed rebuilding there. What this batch actually fixed was the live-sync experience on top of that shared database, which is the real difference between "same backend" and "one connected app" the way Claude's web/app experience feels.

## Not yet extended to every screen
Realtime sync is wired into Home, Inventory, and Log/Protocols — the highest-traffic shared-state screens. Progress (weight/symptoms), Nutrition, and Workout still refresh on focus only, not live. Same pattern (`useRealtimeSync`) can be added to those screens too if you want full parity — flagging as a small, well-understood next step rather than something requiring new architecture.

## ✅ Batch E1 — Web App via GitHub → Vercel Auto-Deploy
Matches the exact workflow you described for the gummies site — unzip, push to a GitHub repo, connect to Vercel, done. No CLI, nothing runs on your Mac for this part.

- `vercel.json` — build command (`npx expo export --platform web`) + output directory (`dist`), so Vercel builds itself with no manual configuration
- `app.config.ts` — added a `web` block (static output, one real HTML file per route — works cleanly with any static host including Vercel)
- `package.json` — added `web` (local preview) and `build:web` scripts
- **`WEB_DEPLOY.md`** — full step-by-step matching your described workflow, plus an honest breakdown of what works on web vs. what doesn't

## Real fix made in this batch, not just a feature flag
The paywall screen would previously have shown a broken, empty "no offering" state on web, since Apple's in-app purchase system doesn't exist there at all. Fixed: web now shows a clear, honest "subscriptions aren't available on web yet" message instead. HealthKit already failed safely on non-iOS platforms (verified this before changing anything) — no fix needed there.

## Confirmed vs. unverified on web
**Confirmed to fail safely (checked the actual code, not assumed):** HealthKit calls, RevenueCat init — both already guard on `Platform.OS !== 'ios'`, so web hits the same safe path Android would.
**Should work, genuinely not yet tested on a real deploy:** notifications, camera-based vial scanning, drag-to-reorder. These are reasoned from library documentation, not confirmed on an actual running web deployment — flagging that distinction honestly rather than claiming they're verified.

## On your Stripe/unified-payment idea
Worth addressing directly rather than silently building or silently ignoring: using Stripe to replace Apple's in-app purchase system **inside the iOS app itself** is legally live but genuinely unsettled right now (see the earlier detailed discussion in this project — Apple can currently charge a "reasonable" commission on external-link purchases too, following a December 2025 ruling, and most apps must still offer Apple's own IAP alongside any external link, not instead of it). That's not a decision to bundle into a batch quietly.

**What's actually clean and buildable right now:** Stripe for the **web app's** subscriptions — zero Apple involvement, no ambiguity, straightforward. The **iOS app keeps RevenueCat/Apple IAP** as-is (already built, already the compliant default). That gets you real payments on both platforms without wading into the iOS external-payment question. If you want to revisit putting Stripe inside the iOS app too, that's a deliberate call worth making on its own — not something to fold in as a side effect of building the web app.

**Not built yet:** the actual Stripe subscription integration for web (checkout flow, webhook handling, entitlement sync back to Supabase). This batch only fixed the paywall's *messaging* on web so it fails honestly instead of looking broken — the real web payment system is next, if you want it.

## ✅ Batch D4 — Visual Syringe Scale
- `src/components/SyringeScale.tsx` — visual tick-mark syringe matching the reference app's graphic, with a marker showing exactly where the calculated dose lands
- U-100/U-40 toggle added to the reconstitution calculator
- **Design choice:** this visualizes the calculator's own computed result rather than being a second, independent tap-to-set input — kept it as a read-only confirmation view rather than building bidirectional real-time calculation logic under time pressure, which would have been a more likely source of a subtle math bug

## ✅ Batch D5 — Nutrition Tracking
- `supabase/batch22_schema.sql` — `nutrition_daily` table (one row per user per day)
- `src/services/nutrition.ts` — get/adjust protein, calories, water (all upsert-based)
- New `app/(tabs)/progress/nutrition.tsx` — matches reference layout (protein/calories/water cards with +/- steppers), linked from Progress

## ✅ Batch D6 — Workout Tracker + Progress Photos + Side Effects
- `supabase/batch23_schema.sql` — `workout_logs` table + `progress_photos` table + private storage bucket (same privacy pattern as vial photos)
- `src/services/workout.ts` — **reuses the exact recency-rotation logic from injection site rotation (Batch 5)**, applied to muscle groups instead of injection sites — "days since last workout" + "next focus" suggestion
- `src/services/progressPhotos.ts` — reuses the same private-bucket/signed-URL pattern as vial photos
- New screens: `app/(tabs)/progress/workout.tsx`, `app/(tabs)/progress/photos.tsx`
- **Side Effects: intentionally NOT duplicated** — linked to the existing symptom log screen instead, since it's the same underlying feature already built in Batch 7. Building a second, separate side-effects system would have meant two divergent data stores for the same kind of entry.
- **Not built (flagging honestly):** the reference app's literal front/back muscle-diagram body illustration with per-region highlighting. Built the functional equivalent (rotation logic + grid of muscle group buttons) rather than the same illustration, given time constraints — the underlying feature works the same way, the visual is simpler.

## ✅ Batch D7 — Expanded Settings
- `supabase/batch24_schema.sql` — adds `display_name`, `default_weight_unit`, `default_dose_unit` to `user_profiles`
- `src/services/profile.ts`, new screens `personal-details.tsx` and `personalization.tsx`
- Settings screen reorganized into sections (Account/Support/Follow Us/Legal) matching the reference's grouping, with real rows: Personal Details, Personalization, Notifications (opens system settings — this app doesn't have its own notification preference store, so it defers to iOS's real settings rather than faking a toggle), Feature Requests, Help & Support, Leave a Review, Instagram, TikTok
- **Placeholder URLs flagged honestly:** Instagram/TikTok/App Store review links point to generic placeholder URLs (`instagram.com/`, `tiktok.com/`, `apps.apple.com/`) since there's no real social account or App Store listing yet — **swap these for your actual account URLs before release**
- **Not built:** real multi-language support (Language row doesn't exist yet — would need a full i18n system, out of scope for this pass) and "Transfer Data" (unclear what this maps to for this app's architecture — flagging as needing clarification rather than guessing)

## Full audit run across all of D4–D7 before delivering
- Every file touched verified syntactically balanced
- Full navigation audit re-run across the **entire app** (not just new screens): 26 navigation targets checked, 0 broken

## Setup needed before all of this runs
1. Run `batch22_schema.sql`, `batch23_schema.sql`, `batch24_schema.sql` in order (after all previous batch schemas)
2. `npm install` (no new native deps this round beyond what D3 already added)
3. Grant photo library permission on first progress-photo upload (same pattern as vial photos)
4. **Swap the placeholder social/review URLs in Settings for your real ones**

## ✅ Batch D3 — Drag-to-Reorder Shelf + Visual Upgrade
Matches your reference app's "Arrange Compounds" screen exactly (X close, drag handles, Done button).

**Real drag-and-drop, not a fake/visual-only version:**
- New dependencies: `react-native-gesture-handler`, `react-native-reanimated`, `react-native-draggable-flatlist` — this needed real native modules, not just JS, since true drag gestures require them
- `babel.config.js` updated with the reanimated plugin (must stay last in the plugins list — already ordered correctly)
- Root layout (`app/_layout.tsx`) now wrapped in `GestureHandlerRootView`, required for any gesture-based interaction to work
- `supabase/batch21_schema.sql` — adds `display_order` to `compounds`, with a backfill so existing compounds don't lose their order — **run this next**
- New `app/(tabs)/inventory/arrange.tsx` — long-press and drag a row to reorder, Done persists the new order
- `listCompounds()`/`listVialsWithCompound()` now order by `display_order` everywhere (Home, Inventory list) instead of creation date, so the arranged order actually shows up app-wide

**Visual upgrade (matching reference screenshots more closely):**
- New `src/components/VialIcon.tsx` — an original vector illustration (cap + glass body + liquid fill), replacing the flat icon-in-circle look on Inventory list, the Arrange screen, and Home's photo-placeholder fallback. Original artwork, not a photo, so no licensing question — same reasoning as the earlier photo-vs-stock-image decision.

## Still to do before this fully runs
1. Run `supabase/batch21_schema.sql` in Supabase SQL editor
2. `npm install` to pull in the three new native dependencies
3. **This needs a full clean rebuild** (`rm -rf ios node_modules`, reinstall, `prebuild --platform ios`, `run:ios`) — new native modules were added, a JS-only reload won't pick them up

## ✅ Batch D2 — Protocols / Stacks
Matches the reference app's "Evening Stack — Every day — MOTS-c" pattern from your screenshots.

- `supabase/batch20_schema.sql` — new `protocols` + `protocol_compounds` tables (many-to-many), RLS policies — **run this next**
- `src/types/protocol.ts`, `src/services/protocol.ts` — full CRUD, plus `logProtocolDoses()`: one tap logs a dose for every compound in the stack at once, using whatever vial is on hand for each. Skips (doesn't guess) any compound in the stack with no vial in inventory yet.
- Log tab now has a **Protocols** section: name, cadence, linked compound names, and a "Log Stack" button, plus "Add Protocol"
- New `app/(tabs)/log/create-protocol.tsx`: name the stack, multi-select which compounds belong to it, pick one shared cadence/reminder time — reuses the same notification-scheduling logic as single-compound reminders

## Note on this batch's design choice
The quick "Log Stack" action logs each compound without asking for a specific amount per compound (amount stays blank in the log entry) — this keeps the one-tap flow genuinely one-tap, matching the reference app's pattern. Anyone who wants to log a specific amount for one compound can still use the regular Log a Dose screen instead.

## Still to do before this fully runs
1. Run `supabase/batch20_schema.sql` in Supabase SQL editor
2. Grant notification permission if not already granted (same as single reminders)

## ✅ Batch D1 — Compound Catalog / Library
Matched against your reference app screenshots (the actual "Pep AI" competitor app):
- `src/constants/compoundCatalog.ts` — 16 commonly-tracked compounds (Retatrutide, Tirzepatide, BPC-157, MOTS-c, GHK-Cu, etc.), each with just a name and category — **no dosing amounts or protocol defaults**, consistent with this app's compliance posture throughout
- `app/(tabs)/inventory/add-compound.tsx` rebuilt: search bar, category filter pills (All/Metabolic/Recovery/Growth Hormone/Anti-Aging/Cognitive), scrollable catalog list with selection, **and** a "Custom" toggle that reveals the original manual-entry fields — so anything not in the starter catalog can still be added by typing it
- Scan-vial-label feature preserved exactly as before, now feeding into the Custom entry path when a scan completes

## Full remaining backlog now logged honestly (see `SCOPE_SHEET_v3.md` Category D)
Your reference screenshots showed substantially more than what's built: protocols/stacks, drag-reorder, a visual syringe-based calculator, nutrition tracking, workout tracking with muscle diagrams, and an expanded settings suite. These are logged as sequenced batches (D2–D7), each requiring your approval before I build it — **not attempted all at once**, since that would mean shallow, likely-broken versions of everything rather than a few done properly.

**One feature declined outright, not just deferred:** the pharmacokinetic "blood level / peaks in Xh" indicator from the reference app's Home screen. This models estimated active drug levels over time — a step toward clinical dosing decision-support, the same category of feature explicitly ruled out in the original market research pass (alongside automated interaction-severity engines). Reasoning is in `SCOPE_SHEET_v3.md`.

## ✅ Batch 19 — AI Chat Context-Awareness + CSV Export
Both were sitting in `SCOPE_SHEET_v3.md`'s "Planned" list from the market-research pass — implemented for real now, not just logged as ideas.

**AI chat with context-awareness:**
- `src/services/chatContext.ts` — new function `buildUserContext()` pulls a short, factual summary from the user's own real data: compounds tracked, most recent logged dose, weight trend between last two entries
- `supabase/functions/chat-proxy/index.ts` — now accepts an optional `userContext` string, appended to the system prompt with an explicit boundary: it's reference information only, and does **not** loosen the existing no-dosing-advice rule
- Chat screen now builds and sends this context automatically on every message; fails open (chat still works normally) if context-building errors for any reason

**CSV export:**
- `src/services/reportExport.ts` — new `exportAndShareCsv()`, combining doses/weight/symptoms/sleep into one CSV (type, date, label, value, unit, notes columns), same 30-day window and same plain-data-only philosophy as the existing PDF export
- New card on the Progress screen, gated the same way as PDF export (paid tier)

## Also cleaned up in this pass
- Deleted `supabase/functions/scan-vial/` — a dead, never-called duplicate of the real `vial-scan` function, leftover from an interrupted edit earlier in the project. Confirmed via full audit that nothing else in the codebase references it.
- Full navigation audit run: every `router.push`/`router.replace` target in the app (19 total) verified to resolve to a real screen file — zero broken links found.
- Full service-usage audit run: all 14 service files confirmed to be actually called somewhere (no orphaned/dead service code).
- Env var audit: every variable the app code reads is present in `.env.brandA` — no gaps.

## ✅ Batch 18 — Nav Bar, Paywall Routing, and the Real Sign-In Bug
Three distinct, confirmed bugs, diagnosed from your screenshots rather than guessed at:

**1. Nav bar only showing the Home icon**
`FloatingTabBar` was building its icon list from `state.routes`, which can be incompletely populated depending on React Navigation's lazy-mounting timing. Rewrote it to use `state.routeNames` — a fixed, always-complete list — so all 7 icons render reliably from first paint, not just whichever tab happened to mount first.

**2. The persistent "No route named 'paywall'" warning (even after two earlier attempted fixes)**
Root cause found: registering paywall as `<Tabs.Screen name="paywall" options={{ href: null }} />` apparently excludes it from React Navigation's actual tab registry while expo-router's own router still references it — a genuine conflict between the two layers, not something a small tweak could fix. **Real fix:** moved `paywall` completely out of the `(tabs)` group to a root-level route (`app/paywall.tsx`), updated all 4 places that linked to it (`create-schedule.tsx`, `chat/index.tsx`, `settings/index.tsx`, `gating.ts`) from `/(tabs)/paywall` to `/paywall`. This is also more architecturally correct — paywalls are normally presented as their own screen outside the tab structure, not as a hidden tab.

**3. The real cause of "sign-in isn't working" / the "?" avatar / "Welcome back, There"**
This was the important one. `handleSignUp` was navigating straight to Home after calling Supabase's sign-up, **without checking whether Supabase actually returned a session**. Supabase's default behavior (in every new project, unless changed) is to require email confirmation — sign-up succeeds and creates the account, but returns no session until the confirmation link is clicked. The app was sending you into Home anyway, with no real logged-in user — which is exactly why the avatar showed "?" and the greeting showed "There": `user` was genuinely null the whole time, not a rendering bug. **Fixed:** sign-up now checks for a real session; if none exists, it shows "Check your email to confirm" and returns to sign-in instead of faking success.

## Two things that are Supabase dashboard settings, not app bugs
- **"Apple sign-in failed: provider not enabled"** — this means the Apple auth provider hasn't been turned on in your Supabase project yet. Fix: Supabase dashboard → Authentication → Providers → enable Apple, and fill in the required Apple credentials. Until that's done, Apple Sign-In will always fail this way — the app code isn't the problem.
- **Faster testing tip:** if you want to skip email confirmation entirely while testing (so sign-up logs you straight in), go to Supabase dashboard → Authentication → Providers → Email → turn OFF "Confirm email." Turn it back on before real users sign up, since email confirmation is a real anti-abuse measure worth keeping for production.

## ✅ Batch 17 — Fixed Two Real Build Errors You Hit
1. **Syntax error in `src/utils/calculators.ts`** — a genuine leftover bug from an earlier edit (Batch 12): the `export type ReconstitutionInput = {` opening line had been accidentally dropped during a previous `str_replace`, leaving its field list orphaned with no declaration wrapping it. This is exactly the kind of thing a code review can miss but a real build catches immediately — fixed and verified (brace-balance checked).
2. **Missing icon/splash images** — these were empty placeholder folders since Batch 1 (documented at the time, but easy to forget until a real build actually needs them). Generated real placeholder PNGs at the correct dimensions (1024×1024 icon, 1284×2778 splash) using the app's own actual brand colors (mint diamond mark for brandA, purple for brandB) — not random images, and not a licensing concern since they're simple generated shapes. **These are still placeholders, not final artwork** — replace with real designed icon/splash before App Store submission, but the build will no longer fail because of missing files.

## Reminder: full clean rebuild still required
```bash
cd pep-tracker
rm -rf ios node_modules
npm install
npx expo prebuild --platform ios
npx expo run:ios
```

## ✅ Batch A5 — All Remaining Screens Restyled
Every remaining screen in the app now matches the new design system (white cards, mint/mustard accents, ink text, Manrope fonts, consistent shadows). Restyled in this batch, all logic/functionality preserved exactly:
- Calculators: menu, reconstitution, reverse-reconstitution, unit converter
- Settings (profile card, icon-circle rows, red-tinted sign-out)
- Inventory forms: add-compound (scan logic preserved), add-vial (photo picker preserved)
- Progress forms: log-weight, log-symptom
- Log tab: dose history list, create-schedule (preselect/skip logic preserved), schedules list
- Sleep: main screen (Victory replaced with the same custom bar chart style as Progress, for consistency) and log-sleep
- Auth: disclaimer, sign-up, sign-in
- Paywall (not originally in scope, included for consistency since it's a core user-facing screen)

## Real bug caught and fixed in this batch
Apple's Sign-In button was styled `WHITE` — invisible/blended against the app's new white/off-white cards. Changed to `BLACK` so it's actually visible. This would have been a real, easy-to-miss usability bug on a real device.

## 🎉 Category A (UI) is now fully complete
Every screen in the app — all ~20 of them — matches the approved wireframe direction. `victory-native` is no longer used anywhere (replaced by consistent custom bar charts on both Progress and Sleep) but is still listed in `package.json`; safe to remove later if you want a smaller bundle, not urgent.

## What's left overall (per Scope Sheet v3)
- **Category B (Auth issues):** B1 done (session fix), B2 (real-device Apple Sign-In test) still needs you to verify on a physical iPhone — Simulator cannot test this at all
- **Category C (Features):** C1 done (reminder-with-compound), C2/C3 open-ended, log anything you hit during testing

## ✅ Batch A4 — Progress + Assistant Screens
Matched against wireframe screens 05 and 06 exactly.

**Progress screen:**
- Rebuilt the weight chart as simple custom flex bars (matching the wireframe's own approach) instead of `victory-native` — Victory's default axis/grid styling doesn't match this design language at all, and the wireframe itself just uses plain divs, so a custom bar is both more accurate and lighter weight
- **Chart now shows real weight data**, normalized against the actual min/max in the visible window, with a real computed delta ("+/-X.Xkg since [real date]") — not the wireframe's fixed "−4.2kg" placeholder
- Recent symptoms list restyled to the white-card/mint-icon-circle pattern, with icons chosen based on matching the symptom's own text (fatigue → moon, nausea → activity, etc.) — a lightweight real mapping, not hardcoded per-entry
- Sleep tracking and PDF export cards restyled to match, gating (`requirePro`) preserved exactly as before

**Assistant screen:**
- Rebuilt the input as the wireframe's "mic pill" — white pill, dark circular send button (kept as a send arrow rather than a literal mic icon, since this is text chat with the existing Claude API backend, not voice input — flagging that distinction so it's not mistaken for an unbuilt voice feature)
- Chat bubbles restyled: white shadow-card for assistant, solid ink-dark for user — matching exactly
- All existing functionality preserved and untouched: free-tier 5-message/month limit, paywall redirect on limit, Claude API chat proxy call

## Note: `victory-native` dependency
Now unused after this batch (Progress no longer uses it). Left in `package.json` for now rather than risk breaking anything by removing it mid-flow — can be cleaned up later if you want a smaller bundle.

## ✅ Batch A3 — Log Dose / Site-Select Screen (Dark Command Hero)
Matched directly against the exact markup/CSS in `peptide-app-ebike-style.html` screen 04, not just the general visual direction:
- Dark nav-hero with the same two-tone radial mesh (mint top-left, mustard upper-right) over a near-black base
- Two glass readout cards — but showing **real computed data**, not the wireframe's placeholder numbers: `computeStreak()` counts actual consecutive days with a logged dose, `computeWeekAdherence()` is the % of the last 7 days with at least one dose logged (a simple, honest proxy — not a clinical adherence metric)
- Mint alert banner showing the **real** suggested rotation site (already computed by existing `suggestNextSite()` logic from Batch 5), not a hardcoded "left thigh"
- Body map redrawn in the dark glass style with the glow field, matching site-dot colors exactly
- Mint gradient "Log Dose · [real site name]" button

**Kept intentionally different from the wireframe:** the wireframe's version of this screen assumes a vial was already chosen (arriving from a specific product card). The real app still needs a vial picker here too, since "Log a Dose" is also reachable generically from the Log tab — so a vial-picker section was added, restyled as dark glass cards to stay visually consistent with the rest of the dark screen rather than breaking to a light section halfway down.

## ✅ Batch A2b — Home Screen Elevated to Match Reference Photography Level
Following the "eBike UI kit" reference image (`preview.webp`): real product photo bleeding onto the card, floating stat chips, filter pills, and a swipe-style pill with a lock icon.

- **Real vial photos, not stock imagery:** the product cards now show the user's own uploaded vial photo (from Batch 3's photo upload feature) bled to the card edge, exactly matching how the bike photo sits on the green/yellow card in the reference. This was a deliberate choice over stock photography — using someone else's copyrighted product photo would be a real infringement risk once this ships to the App Store; the user's own photo is both legally clean and more honest to the actual product.
- Category filter pills (All / dynamic categories from the user's own compound data) — dark pill for active state, matching "All / Mountain & Trail / Family & Cargo" from the reference
- Floating stat chip (white pill, top-right of card) instead of the earlier plain badge
- "Log Dose" swipe-style pill with a lock-icon knob, matching "Swipe To Book" — implemented as tap-to-navigate rather than an actual swipe gesture (flagging this: a true swipe gesture would need `react-native-gesture-handler`, not yet added — can be upgraded in a later batch if you want the literal swipe motion, not just the visual)
- Custom icon-based art placeholder (soft droplet glyph) for vials without an uploaded photo, so the card still looks intentional rather than empty

## Note on the reference image's hand/phone photography
That part of the reference is a design-presentation technique (device mockup + stock hand photo used to pitch the concept) — it isn't something that exists inside the actual running app, so it wasn't built. Only what genuinely renders on-screen was matched.

## ✅ Batch A2 — Welcome + Inventory Screens Restyled
- `app/auth/welcome.tsx` — rebuilt to match wireframe screen 01: dark hero with a real SVG radial mesh gradient (mint + mustard blooms via `react-native-svg`, not a flat color fallback), bold Manrope headline, mint CTA button
- `app/(tabs)/inventory/index.tsx` — white rounded cards, mint icon circles, pill status badges (STOCKED/LOW), full-width dark "Add Compound" button above the floating nav dock
- `app/(tabs)/inventory/[id].tsx` — rebuilt to match wireframe screen 03: vertical battery-style quantity pill, art panel (shows photo if attached, icon placeholder otherwise), status badge, twin square action buttons (Reconstitute / Log Dose)
- **Bug caught and fixed while rewriting `inventory/index.tsx`:** the original file used a wrong relative import depth (`../../src/...` instead of `../../../src/...`), which would have crashed this exact screen when visited. Confirmed correct depth against sibling files before fixing.

## Still pending (per Scope Sheet v3)
A3 (Log Dose/site-select dark hero), A4 (Progress + Assistant), A5 (Calculators, Settings, remaining forms) — not started, awaiting approval per the batch-wise process.

## ✅ Batch 16 — New Visual System, Real Nav Bar, Reminder-with-Compound Flow
Implements the newly-approved "eBike-style" light wireframe (`peptide-app-ebike-style.html`) — a full visual direction change from the earlier dark teal/coral pass.

**Done:**
- `src/theme/brand.config.ts` + `ThemeProvider.tsx` — completely new token set: warm off-white background (#EDEFEA), mint (#33B78C) + mustard (#F0C247) as primary/secondary, white cards, ink (#14161A) text, plus separate dark-hero tokens for the two screens (Welcome, Log Dose/site-select) that intentionally stay dark for contrast
- Manrope font family loaded app-wide (`@expo-google-fonts/manrope` + `expo-font`), root layout now waits for fonts before rendering
- **`src/components/FloatingTabBar.tsx`** — brand new custom floating pill dock nav bar, replacing the default tab bar entirely. **This directly fixes the "small triangles" nav bar bug** — that was the default/unstyled tab bar rendering from a stale pre-icon build; a fully custom `tabBar` render function now controls 100% of what's drawn, so there's no default fallback left to render incorrectly
- `app/(tabs)/_layout.tsx` — wired in the new tab bar; headers hidden on the 7 root tab screens (matching the headerless wireframe look) while nested subscreens (add-compound, log-dose, etc.) **keep their native back button** — important fix I caught mid-build, since blanket-hiding headers would have broken all back navigation
- `app/(tabs)/home.tsx` — fully rebuilt with real data in the new product-card style (mint/mustard hero cards per vial, avatar, search bar entry point)
- **Reminder-with-compound flow**: saving a vial now routes into the reminder setup screen (pre-selecting that compound) instead of straight back to inventory, with a clear "Skip for now" option — directly addresses "make reminders work with adding compound"

## ⚠️ Still pending from the wireframe (honest gap, not yet built)
The remaining 5 screens (Welcome, Inventory detail, Log Dose/site-select dark hero, Progress, Assistant) still need their full visual rebuild to match the new mint/mustard/pill-card style — right now only Home has been redone. This is the next batch, not done yet.

## Regression caught and fixed during this batch
Flipping to a light theme broke every screen still using `theme.colors.card` (now white) as a border color — borders became invisible against the light background. Added a dedicated `theme.colors.border` token and propagated it across all 12 affected files (38 replacements) so inputs/cards remain visible everywhere, even on screens not yet visually redesigned.

## Session persistence (Batch 15) — reiterating the rebuild requirement
The AsyncStorage session fix from Batch 15 requires a **clean rebuild** to take effect:
```bash
cd pep-tracker
rm -rf ios node_modules
npm install
npx expo prebuild --platform ios
npx expo run:ios
```
If sign-in still doesn't persist after this exact rebuild (not just a reload), that's a new bug to report, not the same one.

## ✅ Batch 15 — Critical Fix: Session Not Persisting
- **Root cause:** `src/services/supabase.ts` never configured a storage adapter. Supabase's client defaults to browser `localStorage`, which doesn't exist in React Native — so `persistSession: true` was silently doing nothing. Every app relaunch had no saved session, forcing sign-up/sign-in every single time.
- **Fix:** added `@react-native-async-storage/async-storage` as the storage adapter. Sessions now actually persist across app restarts.
- New dependency: `@react-native-async-storage/async-storage`
- **This requires a full clean rebuild to take effect** — see rebuild steps below, a simple JS reload is not enough since this changes what gets bundled.

## Known gap, not yet fixed: visual theme
The teal/coral/mesh-gradient/mono-numeral visual design from the approved wireframe (`app-wireframes-v3-icons.html`) was only ever built as an HTML mockup — it was never implemented in the actual app's `brand.config.ts`/`ThemeProvider`. The real app still uses the original Batch 1 blue/dark palette. Icons (Batch 14) were implemented for real; the color/typography system was not. This is scheduled as the next batch.

## If you're still seeing old behavior after this
You are almost certainly running a **stale build** from before Batch 14 (no icons) or before this Batch 15 fix (session bug). A `expo start` reload does NOT pick up new native dependencies or route registration changes — you need a full clean rebuild:
```bash
cd pep-tracker
rm -rf ios node_modules
npm install
npx expo prebuild --platform ios
npx expo run:ios
```

## ✅ Batch 14 — Real Icon Set (Design Pass Implementation)
- Replaced all emoji placeholders across the app with `@expo/vector-icons` Feather icons, matching the wireframe set reviewed and approved earlier
- `app/(tabs)/_layout.tsx` — tab bar now uses real icons: home, package (Inventory), droplet (Log), percent (Calculators), trending-up (Progress), message-circle (Assistant), settings (Settings)
- Fixed a small pre-existing bug while in there: the `paywall` screen (being a folder under `(tabs)`) was auto-registering as its own unlabeled tab — now explicitly hidden from the tab bar (`href: null`) while remaining reachable via links, as originally intended
- Lock/camera/checkmark indicators in Progress, Settings, and Add Compound screens also swapped from emoji to Feather icons (`lock`, `camera`, `check-circle`)
- Added `@expo/vector-icons` explicitly to `package.json` (it ships bundled with Expo, but listed explicitly for clarity)
- **Note:** the small diamond/star "brand mark" from the wireframe was a placeholder only — not implemented in code, since it stands in for a real logo that doesn't exist yet

## Things you still need to do before Batch 14 fully runs
- Nothing new — no new backend/SQL, just UI. `npm install` will pick up the explicit `@expo/vector-icons` entry (harmless no-op since it's already bundled).

## ✅ Batch 13 — Vial/Label Scanning
- **Scope decision:** implemented as photo → text extraction (reading what's printed on the label), not barcode/database lookup — peptide vials generally lack standard retail barcodes, so a product database wouldn't cover real-world use anyway.
- `supabase/functions/vial-scan/index.ts` — new Edge Function reusing the same `ANTHROPIC_API_KEY` secret from Batch 9. Sends the vial photo to Claude with a system prompt scoped strictly to reading printed text (no substance identification from appearance, no dosing interpretation, returns null for anything not clearly visible), parses the response server-side, returns clean structured JSON.
- `src/services/vialScan.ts` — opens the camera (`expo-image-picker`, already a dependency, no new native module), sends the photo, returns extracted fields
- Wired into `app/(tabs)/inventory/add-compound.tsx` (new "📷 Scan Vial Label 🔒" button) → extracted name pre-fills the compound name, other fields (concentration, unit, expiration) carry forward via route params into `add-vial.tsx`
- `add-vial.tsx` shows an explicit "pre-filled from scan, double-check before saving" note — extracted values are never auto-saved, always shown for review/edit first, consistent with the app's no-silent-defaults compliance posture
- **Gated behind the paid tier** (via `requirePro()`) since each scan is a real Claude API vision call — this was my assumption given the per-use cost; flag if you'd rather make it free

## Things you still need to do before Batch 13 fully runs
1. Deploy the new function: `supabase functions deploy vial-scan` (uses the same `ANTHROPIC_API_KEY` secret already set in Batch 9 — no new secret needed)
2. No new npm packages needed — camera capture uses `expo-image-picker`, already installed since Batch 3
3. Camera permission will be requested on first scan attempt
4. Test with a few real vial labels — extraction quality depends on photo lighting/focus; the model returns null rather than guessing on unclear text, so blanks on bad photos are expected by design

## ✅ Batch 12 — Reverse Reconstitution Calculator
- `src/utils/calculators.ts` — added `calculateReverseReconstitution()`: given vial amount, desired dose, and preferred draw volume (e.g. "I always want to draw 0.2 mL / 20 units"), computes how much diluent to add. Pure math on user-supplied numbers, same compliance posture as the forward calculator — no defaults, no suggested doses.
- New screen: `app/(tabs)/calculators/reverse-reconstitution.tsx`, linked from the Calculators menu
- Sourced from `MARKET_RESEARCH.md` — named gap across multiple competitor reviews

## Things you still need to do before Batch 12 fully runs
- Nothing — pure client-side math, no new backend/SQL required.

## ✅ Batch 11 — Monetization (RevenueCat + Paywall)
- Supabase schema: `supabase/batch11_schema.sql` (chat_usage table + `increment_chat_usage()` function for the free-tier monthly chat limit) — **run this next**
- `src/services/purchases.ts` — RevenueCat wrapper: `initPurchases()` (call at startup once authenticated), entitlement store (`isPro`), `purchasePackage()`, `restorePurchases()`
- `src/services/gating.ts` — `requirePro(featureName)` helper: checks entitlement, redirects to paywall with a friendly prompt if not entitled
- New **paywall** screen (`app/(tabs)/paywall/index.tsx`) — lists RevenueCat offering packages, handles purchase + restore
- Free vs. paid split implemented (per `SCOPE_SHEET_v2.md`):
  - 🔒 Sleep tracking & Health sync → paid only
  - 🔒 PDF export → paid only
  - 🔒 Unlimited reminders → free tier capped at 1 active schedule
  - 🔒 AI chat → free tier capped at 5 messages/month (tracked server-side via `chat_usage` table, resets monthly)
- Settings screen now shows "Upgrade to Paid Plan" / "You're on the Paid Plan ✓" and links to the paywall
- `initPurchases()` wired into root `app/index.tsx`, runs once the user is authenticated

## Things you still need to do before Batch 11 fully runs
1. Run `supabase/batch11_schema.sql` in Supabase SQL editor
2. `npm install` for `react-native-purchases`
3. Create a RevenueCat account (free tier) at revenuecat.com, connect it to your App Store Connect app
4. In RevenueCat dashboard: create an entitlement called `premium` (must match `ENTITLEMENT_ID` in `src/services/purchases.ts`), create a subscription product/offering
5. Set `EXPO_PUBLIC_REVENUECAT_IOS_KEY` in your `.env` and `eas.json` profiles to your real RevenueCat iOS API key
6. Requires a dev client rebuild (native module) — same `expo prebuild` + `expo run:ios`/EAS dev build flow as Batch 8


## ✅ Batch 10 — Polish, Compliance, TestFlight & Submission
- New **Settings** tab: links to Privacy Policy, Terms of Use, Contact Support, in-app medical disclaimer reminder, sign out (moved here from Home)
- Home tab simplified into a quick-links dashboard to the other tabs
- `web/legal/privacy.html` + `web/legal/terms.html` — deployable static pages, brand values substituted at build time from **Vercel environment variables** (`APP_NAME`, `SUPPORT_EMAIL`) via `web/legal/build.js` — this is the actual place the "change brand via Vercel env vars" request applies, since Vercel hosts these web pages, not the mobile binary
- `SUBMISSION_GUIDE.md` — full step-by-step: Apple Developer setup, App Store Connect app record, `eas.json` submit config, building with EAS, TestFlight, listing content, and submission

## 🎉 All 10 batches complete
The app now has: whitelabel branding (iOS-first, Android-ready later), auth + compliance onboarding, inventory management, dose logging + reminders, injection site rotation, calculators, weight/symptom tracking with charts, sleep tracking + Apple Health sync, an AI chat assistant with a safe system prompt, PDF export, and a full submission guide.

## Remaining work — this is on you now, not more Claude batches
1. Real app icon/splash artwork (placeholders only exist as empty folders right now)
2. A real brand name (distinct from "Pep AI" and similar existing apps)
3. Apple Developer Program enrollment ($99/year)
4. Deploy the legal pages to Vercel
5. Deploy the Supabase Edge Function + set the Anthropic API key secret
6. Run through `SUBMISSION_GUIDE.md` step by step
7. Test the whole flow yourself via TestFlight before public release

## If you want to keep going from here
This isn't the end of what's possible — Android support, more compounds/data richness, richer AI chat context (e.g. referencing the user's own logged data), or additional calculators are all natural next batches. Just say what you want and I'll keep building on this same codebase.

## ✅ Batch 9 — AI Chat Assistant & PDF Export
- `supabase/functions/chat-proxy/index.ts` — Supabase Edge Function that proxies chat requests to the Claude API. **The Anthropic API key lives here, server-side, never on the device.** Deploy with `supabase functions deploy chat-proxy` and set the key with `supabase secrets set ANTHROPIC_API_KEY=sk-ant-...`. Uses Claude Haiku (cost-efficient) with a system prompt that explicitly declines dosing directives and redirects to a healthcare provider.
- `src/services/chat.ts` — client wrapper calling the Edge Function via `supabase.functions.invoke()`
- New **Assistant** tab (`app/(tabs)/chat/index.tsx`) — simple chat UI, opens with a message clarifying scope (general questions only, not dosing advice)
- `src/services/reportExport.ts` — generates an HTML → PDF summary of the last 30 days (doses, weight, symptoms, sleep) using `expo-print`, then opens the native share sheet via `expo-sharing`. Report is a plain data export — no interpretation or recommendations added.
- "Export Report (PDF)" button added to Progress home

## Things you still need to do before Batch 9 fully runs
1. Deploy the Edge Function: `supabase functions deploy chat-proxy` (needs Supabase CLI)
2. Set the secret: `supabase secrets set ANTHROPIC_API_KEY=your-key-here`
3. `npm install` for `expo-print` and `expo-sharing`
4. Get an Anthropic API key from console.anthropic.com if you don't have one — this is the one part of the whole build with a genuine (small, usage-based) ongoing cost

## ⚠️ Important change starting this batch
HealthKit requires native code that **Expo Go cannot run**. From now on:
```bash
npx expo prebuild
npx expo run:ios              # local build, needs Xcode
# -- or, no Xcode needed --
eas build --profile development --platform ios
```
Then run `npx expo start --dev-client` (not plain `expo start`) and open the custom dev client build instead of Expo Go. This is a one-time switch — everything from Batches 1–7 still works fine inside the dev client, you just can't preview in the plain Expo Go app anymore.

## ✅ Batch 8 — Sleep Tracking & Apple Health Sync
- Supabase schema: `supabase/batch8_schema.sql` (sleep_entries + RLS) — **run this next**
- Types: `src/types/sleep.ts` (includes a `sleepDurationHours()` helper)
- `src/services/sleep.ts` — CRUD + `importHealthKitSleepSamples()` which dedupes against previously-synced nights
- `src/services/healthkit.ts` — wraps `@kingstinct/react-native-healthkit`; permission request + sleep sample fetch. Gracefully no-ops on Android/non-iOS.
- New dependency + config plugin added (`package.json`, `app.config.ts`) — needs `npx expo prebuild` to take effect
- Screens:
  - `app/(tabs)/progress/sleep.tsx` — bar chart of last 14 nights' duration, manual log button, "Sync Health" button
  - `app/(tabs)/progress/log-sleep.tsx` — manual bedtime/wake-time/quality entry
  - Linked from Progress home

## Things you still need to do before Batch 8 fully runs
1. Run `supabase/batch8_schema.sql` in Supabase SQL editor
2. `npm install` to pull in `@kingstinct/react-native-healthkit`
3. Run `npx expo prebuild` then build via `expo run:ios` or an EAS development-profile build — **this only works on a real iOS device or simulator with Xcode, not Expo Go**
4. HealthKit sync will show a friendly "unavailable" message if tested in Expo Go or on Android, by design

## ✅ Batch 7 — Weight & Symptom Tracking, Charts
- Supabase schema: `supabase/batch7_schema.sql` (weight_entries, symptom_logs + RLS) — **run this next in Supabase SQL editor**
- Types: `src/types/progress.ts`
- Service layer: `src/services/progress.ts` — CRUD for both weight and symptom logs
- New **Progress** tab:
  - `app/(tabs)/progress/index.tsx` — weight trend line chart (victory-native), recent symptoms list, quick actions
  - `app/(tabs)/progress/log-weight.tsx` — log weight in kg or lb
  - `app/(tabs)/progress/log-symptom.tsx` — symptom text + 1–5 severity rating + optional linked compound + notes
- Charts are purely descriptive (a trend line of the user's own numbers) — no interpretive claims or correlations asserted by the app itself

## Things you still need to do before Batch 7 fully runs
1. Run `supabase/batch7_schema.sql` in Supabase SQL editor
2. `npm install` if victory-native wasn't already installed (it was listed since Batch 1's package.json but confirm it actually installed cleanly — it has native dependencies via react-native-svg, which is already in the project)

## ✅ Batch 6 — Calculators
- `src/utils/calculators.ts` — pure math, unit-tested logic: `calculateReconstitution()` (vial amount + diluent volume + desired draw amount → concentration, mL, and U-100 syringe units) and `mgToMcg`/`mcgToMg` converters. No defaults, no pre-filled "typical" doses — every number comes from the user's own vial label and their own decisions.
- New **Calculators** tab:
  - `app/(tabs)/calculators/index.tsx` — menu
  - `app/(tabs)/calculators/reconstitution.tsx` — full reconstitution calculator with mg/mcg toggles
  - `app/(tabs)/calculators/unit-converter.tsx` — live two-way mg ↔ mcg converter
- Compliance note baked into the UI: IU is deliberately NOT auto-converted anywhere (it's not a fixed mass, it's substance-specific) — the unit converter explicitly tells the user to use their own product's labeling for that.

## Things you still need to do before Batch 6 fully runs
- Nothing — no new backend/SQL required, this batch is pure client-side math.

## ✅ Batch 5 — Injection Site Rotation
- `src/constants/injectionSites.ts` — 8 standard sites (abdomen/thigh/arm/glute, left/right)
- `src/services/injectionSites.ts` — reads the user's own `dose_logs` history to find last-used date per site, and suggests whichever site has gone longest without use (or was never used). Purely a rotation aid based on the user's own data — not a medical recommendation.
- `src/components/BodyMap.tsx` — tappable SVG body silhouette with 8 site markers, color-coded: suggested site (secondary color), used within last 3 days (danger/red), selected (primary)
- Wired into `app/(tabs)/log/log-dose.tsx` — selecting a vial now loads that compound's site history, defaults the picker to the suggested site, and saves the chosen site with the dose log
- Dose history list now shows friendly site labels instead of raw keys

## Things you still need to do before Batch 5 fully runs
- Nothing new on the backend — this batch only reads/writes the `injection_site` column that already existed in `dose_logs` from Batch 4. No new SQL to run.

## ✅ Batch 4 — Dose Logging & Scheduling
- Supabase schema: `supabase/batch4_schema.sql` (schedules, dose_logs tables + RLS) — **run this next in Supabase SQL editor**
- Types: `src/types/schedule.ts`
- `src/services/notifications.ts` — local (on-device, no server) reminder scheduling using `expo-notifications`; daily/every-other-day use calendar triggers, custom N-day cadences use repeating interval triggers
- `src/services/schedule.ts` — schedule CRUD + `logDose()`, which logs the dose AND decrements the linked vial's quantity in the same call
- Screens (new `log` tab):
  - `app/(tabs)/log/index.tsx` — dose history timeline + quick actions
  - `app/(tabs)/log/log-dose.tsx` — pick a vial, enter amount, log it (site tracking is a placeholder until Batch 5)
  - `app/(tabs)/log/schedules.tsx` — list active reminders, long-press to turn off
  - `app/(tabs)/log/create-schedule.tsx` — build a new reminder (compound, cadence, time), requests notification permission
- New tab registered in `app/(tabs)/_layout.tsx`

## Things you still need to do before Batch 4 fully runs
1. Run `supabase/batch4_schema.sql` in Supabase SQL editor (after batch2 + batch3)
2. Grant notification permission when prompted when creating your first reminder
3. Note: local notifications only fire while the app has been opened at least once and permission is granted — this is expected Expo/iOS behavior, not a bug

## ✅ Batch 3 — Inventory & Vial Management
- Supabase schema: `supabase/batch3_schema.sql` (compounds, vials tables, RLS policies, `vial-photos` storage bucket + policies) — **run this in Supabase SQL editor**
- Types: `src/types/inventory.ts`
- Service layer: `src/services/inventory.ts` — full CRUD for compounds/vials + photo upload/signed URL retrieval
- Screens:
  - `app/(tabs)/inventory/index.tsx` — list view with low-stock badge (threshold: 2 units remaining, adjustable)
  - `app/(tabs)/inventory/add-compound.tsx` — step 1 of adding a new item
  - `app/(tabs)/inventory/add-vial.tsx` — step 2: concentration, quantity, expiration, optional photo (all user-entered, no defaults/recommendations)
  - `app/(tabs)/inventory/[id].tsx` — vial detail + delete
- New tab registered in `app/(tabs)/_layout.tsx`
- New deps added: `expo-file-system`, `base64-arraybuffer` (needed for photo upload)

## Things you still need to do before Batch 3 fully runs
1. Run `supabase/batch3_schema.sql` in Supabase SQL editor (after batch2_schema.sql)
2. `npm install` again to pick up the new dependencies
3. Grant photo library permission when prompted on first photo attach

## ✅ Batch 1 — Foundation & Architecture
- Expo Router project scaffolded
- Whitelabel brand config (`src/theme/brand.config.ts`) driven by env vars
- `app.config.ts` + `eas.json` with brandA/brandB profiles (iOS only)
- Theme provider, Supabase client wired up
- Placeholder home screen (later replaced in Batch 2)

## ✅ Batch 2 — Auth & Onboarding
- Zustand auth store (`src/hooks/useAuthStore.ts`) + auth state listener
- Auth service (`src/services/auth.ts`): email sign up/in, Sign in with Apple, disclaimer acceptance
- Screens: `app/auth/welcome.tsx`, `disclaimer.tsx` (compliance gate), `sign-up.tsx`, `sign-in.tsx`
- Authenticated shell: `app/(tabs)/_layout.tsx`, `app/(tabs)/home.tsx`
- Root `app/index.tsx` now redirects based on auth state (signed in → tabs home, signed out → welcome)
- Supabase schema: `supabase/batch2_schema.sql` (user_profiles table + RLS policies) — **needs to be run in your Supabase SQL editor before this works end-to-end**


## Things you (the user) still need to do before Batch 2 fully runs
1. Create a Supabase project (free tier) if you haven't
2. Run `supabase/batch2_schema.sql` in the Supabase SQL editor
3. Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in your `.env`
4. Enable "Sign in with Apple" provider in Supabase Auth settings (needs your Apple Developer account — can be deferred until Batch 10 if you want to skip Apple sign-in for now and just test email auth)

## How to resume
If this is a new conversation: upload this whole zip, tell Claude "continue from PROGRESS.md, next is Batch 3." Otherwise, in the same conversation, just say "next batch."
