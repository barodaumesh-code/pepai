# Legal Pages (Privacy Policy + Terms of Use)

Static pages for the App Store Connect "Privacy Policy URL" and in-app terms link.

## Deploy to Vercel

```bash
cd web/legal
npx vercel
```

Then in the Vercel project settings, add Environment Variables per brand:
- `APP_NAME` — e.g. "YourAppName"
- `SUPPORT_EMAIL` — e.g. "support@yourdomain.com"

`build.js` substitutes these into `privacy.html` and `terms.html` at build time — this is the actual point where "change brand via Vercel env vars" applies (the mobile app's branding is handled separately via EAS profiles, since Vercel only hosts these web pages, not the iOS binary).

For a second brand, create a second Vercel project pointing at the same repo/folder with its own env vars — same pages, different brand values, no code changes.

## URLs to plug back into the app
Once deployed, take the resulting URLs (e.g. `https://your-project.vercel.app/privacy`) and set them as:
- `EXPO_PUBLIC_PRIVACY_URL` / `EXPO_PUBLIC_TERMS_URL` in your `.env.brandA` / `.env.brandB`
- The "Privacy Policy URL" field in App Store Connect
