# Peptide Tracker — Whitelabel Expo Project (Batch 1 Scaffold)

## What's in this batch
- Expo Router project structure
- `src/theme/brand.config.ts` — the ONE file that defines what "brand" means (name, colors, bundle ID, icon, backend keys), all sourced from env vars
- `app.config.ts` — dynamic Expo config that bakes brand values into the native iOS build
- `eas.json` — two build profiles (`brandA`, `brandB`) demonstrating how a single codebase produces two differently-branded binaries
- `.env.brandA` / `.env.brandB` — example env files per brand
- Basic theme provider + Supabase client, both brand-aware
- A placeholder home screen rendering the brand name/colors so you can confirm it's working

## How brand-switching works

**Local development:**
```bash
cp .env.brandA .env   # or .env.brandB
npm install
npx expo start
```
Whatever's in `.env` is what renders — app name, colors, backend, everything.

**Cloud builds (this is the important one for the App Store):**
```bash
eas build --platform ios --profile brandA
# or
eas build --platform ios --profile brandB
```
Each profile in `eas.json` injects its own env vars at build time — no code changes, no manual file swapping needed once this is set up. This is how you'll eventually produce Android builds too: same profiles, just add an `android` block to `app.config.ts` and `eas.json` when that phase starts, reusing the exact same brand variables.

**To add a brand-new brand later (brand C, D...):**
1. Add a new profile block to `eas.json` (copy brandA's, change values)
2. Add a new `.env.brandC` file
3. Add brand assets under `assets/brands/brandC/`
No other code changes required — this is the whole point of centralizing everything through `brand.config.ts`.

## Real values you still need to fill in before this runs for real
- `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` — from your Supabase project (free tier)
- `EXPO_PUBLIC_BUNDLE_ID` — your actual reverse-DNS bundle identifier once you've registered it in Apple Developer
- Brand icon/splash images in `assets/brands/brandA/` and `assets/brands/brandB/` (currently empty placeholders)
- `eas.json` submit section — Apple ID, App Store Connect app ID, Team ID (once you have the Apple Developer account)

## Next batches
This is Batch 1 (Foundation & Architecture) only. Auth, inventory, dose logging, etc. come in Batches 2–10 per the plan doc, built on top of this same brand-agnostic structure.
