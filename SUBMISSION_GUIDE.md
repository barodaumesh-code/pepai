# App Store Submission Guide

Follow these steps in order. Everything before "Apple-specific setup" you can do without spending anything beyond the $99/year Apple Developer Program fee.

## 1. Apple Developer Account
1. Enroll at developer.apple.com ($99/year) if you haven't already
2. Note your **Team ID** (found in Membership details)

## 2. App Store Connect — create the app record
1. Go to appstoreconnect.apple.com → My Apps → + → New App
2. Platform: iOS
3. Name: your chosen brand name (must be unique on the App Store)
4. Bundle ID: register a new one matching `EXPO_PUBLIC_BUNDLE_ID` from your brand's `.env` (e.g. `com.yourcompany.brandaapp`) under Certificates, Identifiers & Profiles first, then select it here
5. SKU: any internal identifier (e.g. `brandaapp-001`)
6. Note the **App Store Connect App ID** this generates — you'll need it for `eas.json`

## 3. Fill in `eas.json` submit section
Replace the placeholders in the `submit.brandA.ios` (and `brandB`) blocks:
- `appleId`: your Apple ID email
- `ascAppId`: the App Store Connect App ID from step 2
- `appleTeamId`: your Team ID from step 1

## 4. App icon & splash screen
Replace the placeholder files:
- `assets/brands/brandA/icon.png` — 1024x1024, no transparency, no rounded corners (Apple applies the mask)
- `assets/brands/brandA/splash.png` — simple centered logo on solid background
These weren't generated as part of this build — you'll need actual artwork here before building. A quick option: Figma's free tier, or a simple text/logo mark exported at the right size.

## 5. Build for iOS
```bash
eas login
eas build:configure
eas build --platform ios --profile brandA
```
This produces a `.ipa` in the cloud — no local Xcode needed. Takes ~15-20 minutes.

## 6. Submit to TestFlight
```bash
eas submit --platform ios --profile brandA
```
This uploads the build to App Store Connect. It'll appear under TestFlight after Apple processes it (~15-60 min).

## 7. Internal testing
1. In App Store Connect → TestFlight, add yourself as an internal tester
2. Install the TestFlight app on your iPhone, accept the invite, install your build
3. Test the full flow: sign up → disclaimer → inventory → dose logging → calculators → progress → sleep → chat → export

## 8. App Store listing content needed
- App description (what it does — inventory, dose tracking, calculators, etc.)
- Keywords
- Screenshots (6.7" and 6.5" display sizes minimum) — can be captured from the Simulator or a real device
- Privacy Policy URL (from your deployed `web/legal/privacy.html` on Vercel)
- Support URL or email
- App Privacy questionnaire in App Store Connect — answer based on what's actually collected (see `web/legal/privacy.html` for the list)
- Age rating questionnaire

## 9. Submit for review
Once the build is attached and all listing fields are filled in App Store Connect, hit "Submit for Review." Typical review time is 1-3 days. If rejected, Apple gives a specific reason — common ones for this category are missing/unclear medical disclaimers (already baked into onboarding + Settings) or an unclear privacy policy (already covers the required points).

## 10. After approval
- Release manually or set to auto-release
- Monitor crash reports and TestFlight/App Store reviews for early bugs

---

## For a second brand later
Repeat steps 2-3 and 6-9 with the `brandB` profile — the app itself, backend, and all features are already shared code, so this is mostly Apple/App-Store-side setup, not new development.
