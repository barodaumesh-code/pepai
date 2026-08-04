// Runs at Vercel build time. Reads APP_NAME / SUPPORT_EMAIL from Vercel's
// Environment Variables (set per-brand in the Vercel project settings, or
// per-deployment via `vercel --env`), and substitutes them into the static
// HTML files. This is the actual "change brand via Vercel env vars"
// mechanism for the web pages (the mobile app itself uses EAS profiles —
// see eas.json — since Vercel doesn't build the iOS binary).
const fs = require('fs');
const path = require('path');

const APP_NAME = process.env.APP_NAME || 'This App';
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || 'support@example.com';

const files = ['privacy.html', 'terms.html'];

for (const file of files) {
  const filePath = path.join(__dirname, file);
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replaceAll('{{APP_NAME}}', APP_NAME).replaceAll('{{SUPPORT_EMAIL}}', SUPPORT_EMAIL);
  fs.writeFileSync(filePath, content);
}

console.log(`Built legal pages for brand: ${APP_NAME}`);
