import { ExpoConfig, ConfigContext } from 'expo/config';

// This file drives what actually gets baked into the native iOS binary:
// app name, bundle identifier, icon, splash screen. All sourced from env
// vars so the SAME codebase produces different branded builds depending
// on which .env / EAS profile is active — no code edits needed per brand.

const APP_NAME = process.env.EXPO_PUBLIC_APP_NAME ?? 'MyPeptideApp';
const BUNDLE_ID = process.env.EXPO_PUBLIC_BUNDLE_ID ?? 'com.yourcompany.pepapp';
const SCHEME = process.env.EXPO_PUBLIC_URL_SCHEME ?? 'pepapp';
const ICON_PATH = process.env.EXPO_PUBLIC_ICON_PATH ?? './assets/brands/brandA/icon.png';
const SPLASH_PATH = process.env.EXPO_PUBLIC_SPLASH_PATH ?? './assets/brands/brandA/splash.png';
const BG_COLOR = process.env.EXPO_PUBLIC_BG_COLOR ?? '#0B0F19';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: APP_NAME.toLowerCase().replace(/\s+/g, '-'),
  scheme: SCHEME,
  version: '1.0.0',
  orientation: 'portrait',
  icon: ICON_PATH,
  userInterfaceStyle: 'automatic',
  splash: {
    image: SPLASH_PATH,
    resizeMode: 'contain',
    backgroundColor: BG_COLOR,
  },
  ios: {
    // iOS-only for now, per current build phase.
    // Android block gets added back in when we start that platform —
    // same env vars, no restructuring needed.
    supportsTablet: false,
    bundleIdentifier: BUNDLE_ID,
    infoPlist: {
      NSCameraUsageDescription: 'Used to scan vial barcodes and labels.',
      NSPhotoLibraryUsageDescription: 'Used to attach photos of your vials.',
      NSHealthShareUsageDescription: 'Used to sync weight and activity data.',
      NSHealthUpdateUsageDescription: 'Used to sync weight and activity data.',
    },
  },
  web: {
    bundler: 'metro',
    output: 'static', // produces a real static site (one HTML per route) — what vercel.json builds and serves
    favicon: ICON_PATH,
  },
  plugins: [
    'expo-router',
    'expo-notifications',
    [
      '@kingstinct/react-native-healthkit',
      {
        NSHealthShareUsageDescription:
          'Used to sync your sleep data so it shows alongside your other tracking.',
      },
    ],
  ],
  extra: {
    eas: {
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? '',
    },
  },
});
