# Web Deployment — GitHub → Vercel, No Local Machine

This follows the exact same pattern as your gummies site: unzip, push to a GitHub repo, connect
that repo to Vercel, and it builds/deploys itself on every push. Nothing runs on your Mac for
this part — the "clean rebuild on Mac mini" instructions elsewhere in this project are for the
**iOS app specifically**, not this web version.

## One-time setup

1. **Create a new GitHub repository** (github.com → New repository). Doesn't need to be
   anything special — empty is fine.

2. **Upload this project's files into that repo.** Easiest way with no local git setup:
   - On the repo's GitHub page, click **Add file → Upload files**
   - Drag in the unzipped `pep-tracker` folder's contents
   - Commit directly to `main`

3. **Connect the repo to Vercel:**
   - vercel.com → **Add New → Project**
   - Import the GitHub repo you just created
   - Vercel will detect `vercel.json` (already in this project) and use its build command
     automatically — you shouldn't need to configure anything manually here

4. **Set environment variables in Vercel** (Project → Settings → Environment Variables) —
   same values as your `.env`:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_APP_NAME`
   - `EXPO_PUBLIC_PRIMARY_COLOR`, `EXPO_PUBLIC_SECONDARY_COLOR`, `EXPO_PUBLIC_BG_COLOR`
   - `EXPO_PUBLIC_CLAUDE_PROXY_URL` (if using chat/scanning on web)
   - You can skip `EXPO_PUBLIC_REVENUECAT_IOS_KEY` — not used on web (see below)

5. **Deploy.** Vercel builds automatically. From then on, **any push to the repo redeploys
   automatically** — same as your gummies site. No CLI, no local build, nothing on your machine.

## What works on web vs. what doesn't

**Works normally** (same Supabase backend as the iOS app, no native dependency):
auth, inventory, dose logging, protocols, calculators, weight/symptom tracking, nutrition,
workout tracker, progress photos, AI chat, PDF/CSV export, drag-to-reorder.

**Does not work on web, by nature of the platform:**
- **Apple Health sync** — no equivalent exists on web; already fails safely (shows an
  "unavailable" message) rather than crashing
- **Payment/subscriptions** — the current paywall uses Apple's in-app purchase system, which
  literally doesn't exist outside the iOS app. The web version now shows an honest
  "subscriptions aren't available on web yet" message instead of a broken empty screen. A real
  web subscription would need its own Stripe integration — genuinely new work, not a config
  toggle, and not built yet.

**Should work, not yet verified on a real deploy:**
- Local notifications (browsers have a different, more limited notification model)
- Camera-based vial scanning (should work via the browser's camera/file picker, but hasn't been
  tested on an actual web deploy yet)
- Drag-to-reorder (react-native-gesture-handler supports web, but again — not yet confirmed on
  a real deployed build, only reasoned about from the library's docs)

## On Android
Not part of this web deployment. Android is a separate, bigger piece of work — it needs its own
native build profile, a Health Connect integration (Android's non-equivalent equivalent of
HealthKit — different API, not a port), and Google Play Billing configured separately from
Apple's StoreKit for payments. Flagging this as its own future batch rather than folding it into
either the iOS or web work, since treating it as a quick add would mean guessing at all of that
rather than actually building it.
