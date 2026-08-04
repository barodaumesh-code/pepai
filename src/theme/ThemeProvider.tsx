import React, { createContext, useContext } from 'react';
import { brandConfig } from './brand.config';

type Theme = {
  colors: {
    primary: string; // mint
    primaryDeep: string; // deeper mint, for gradients
    secondary: string; // mustard
    secondaryDeep: string; // deeper mustard, for gradients
    background: string; // warm off-white app background
    card: string; // white cards
    border: string; // subtle border/divider color, distinct from card (white)
    ink: string; // primary dark text/ui color (buttons, headlines)
    text: string; // alias of ink, for readability at call sites
    textMuted: string;
    danger: string;
    success: string;
    // Dark "hero" screens (Welcome, Log Dose/site-select) intentionally
    // stay dark for contrast against the mostly-light app, per the
    // approved wireframe.
    darkBg: string;
    darkCard: string;
    darkText: string;
    darkTextMuted: string;
  };
  shadow: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  appName: string;
  fonts: {
    regular: string;
    medium: string;
    semibold: string;
    bold: string;
    extrabold: string;
  };
};

const theme: Theme = {
  appName: brandConfig.appName,
  fonts: {
    regular: 'Manrope_400Regular',
    medium: 'Manrope_500Medium',
    semibold: 'Manrope_600SemiBold',
    bold: 'Manrope_700Bold',
    extrabold: 'Manrope_800ExtraBold',
  },
  colors: {
    primary: brandConfig.primaryColor, // #33B78C
    primaryDeep: '#0A2E23',
    secondary: brandConfig.secondaryColor, // #F0C247
    secondaryDeep: '#2E2306',
    background: brandConfig.backgroundColor, // #EDEFEA
    card: '#FFFFFF',
    border: 'rgba(20,22,26,0.12)',
    ink: '#14161A',
    text: '#14161A',
    textMuted: '#767C74',
    danger: '#D64545',
    success: '#1B8F63',
    darkBg: '#12151A',
    darkCard: 'rgba(255,255,255,0.08)',
    darkText: '#FFFFFF',
    darkTextMuted: 'rgba(255,255,255,0.6)',
  },
  shadow: {
    shadowColor: '#14161A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
};

const ThemeContext = createContext<Theme>(theme);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => (
  <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
);

export const useTheme = () => useContext(ThemeContext);

