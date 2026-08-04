/**
 * Central brand configuration.
 *
 * Every value here comes from an EXPO_PUBLIC_* environment variable.
 * To ship a differently-branded build, you do NOT touch this file —
 * you swap which .env file / EAS profile is active at build time.
 *
 * Local dev:   cp .env.brandA .env   (or .env.brandB)
 * Cloud build: eas build --profile brandA   (or brandB)
 */

export const brandConfig = {
  appName: process.env.EXPO_PUBLIC_APP_NAME ?? 'MyPeptideApp',
  bundleId: process.env.EXPO_PUBLIC_BUNDLE_ID ?? 'com.yourcompany.pepapp',
  scheme: process.env.EXPO_PUBLIC_URL_SCHEME ?? 'pepapp',

  // Visual identity — "eBike-style" light theme
  primaryColor: process.env.EXPO_PUBLIC_PRIMARY_COLOR ?? '#33B78C', // mint
  secondaryColor: process.env.EXPO_PUBLIC_SECONDARY_COLOR ?? '#F0C247', // mustard
  backgroundColor: process.env.EXPO_PUBLIC_BG_COLOR ?? '#EDEFEA', // warm off-white
  iconPath: process.env.EXPO_PUBLIC_ICON_PATH ?? './assets/brands/brandA/icon.png',
  splashPath: process.env.EXPO_PUBLIC_SPLASH_PATH ?? './assets/brands/brandA/splash.png',

  // Backend (per-brand Supabase project, or shared — your call)
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',

  // AI chat
  claudeApiProxyUrl: process.env.EXPO_PUBLIC_CLAUDE_PROXY_URL ?? '',

  // Monetization (RevenueCat)
  revenueCatIosApiKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',

  // Legal
  privacyPolicyUrl: process.env.EXPO_PUBLIC_PRIVACY_URL ?? 'https://example.com/privacy',
  termsUrl: process.env.EXPO_PUBLIC_TERMS_URL ?? 'https://example.com/terms',
  supportEmail: process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@example.com',
} as const;

export type BrandConfig = typeof brandConfig;
