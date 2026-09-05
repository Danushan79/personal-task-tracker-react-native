/**
 * Design tokens — Material 3 tonal roles, spacing, radii, and elevation.
 * Source: ai/DESIGN_SYSTEM.md §1, §3, §4, §5.
 */

import '@/global.css';

import { Platform } from 'react-native';

const light = {
  // surfaces
  surface: '#f9f9ff',
  surfaceDim: '#d8d9e3',
  surfaceBright: '#f9f9ff',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f2f3fd',
  surfaceContainer: '#ecedf7',
  surfaceContainerHigh: '#e7e7f1',
  surfaceContainerHighest: '#e1e2eb',
  surfaceVariant: '#e1e2eb',
  background: '#f9f9ff',

  // content
  onSurface: '#191b22',
  onSurfaceVariant: '#424753',
  onBackground: '#191b22',
  outline: '#727785',
  outlineVariant: '#c2c6d5',

  // primary
  primary: '#0058bd',
  onPrimary: '#ffffff',
  primaryContainer: '#2771df',
  onPrimaryContainer: '#fefcff',
  primaryFixed: '#d8e2ff',
  primaryFixedDim: '#adc6ff',
  onPrimaryFixed: '#001a41',
  onPrimaryFixedVariant: '#004494',
  surfaceTint: '#005ac1',
  inversePrimary: '#adc6ff',

  // secondary
  secondary: '#5b5f64',
  onSecondary: '#ffffff',
  secondaryContainer: '#dde0e6',
  onSecondaryContainer: '#5f6368',
  secondaryFixed: '#dfe3e8',
  secondaryFixedDim: '#c3c7cc',
  onSecondaryFixed: '#181c20',
  onSecondaryFixedVariant: '#43474c',

  // tertiary
  tertiary: '#545d68',
  onTertiary: '#ffffff',
  tertiaryContainer: '#6d7581',
  onTertiaryContainer: '#fdfcff',
  tertiaryFixed: '#dbe3f1',
  tertiaryFixedDim: '#bfc7d4',
  onTertiaryFixed: '#141c26',
  onTertiaryFixedVariant: '#3f4752',

  // error
  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',

  // inverse
  inverseSurface: '#2e3038',
  inverseOnSurface: '#eff0fa',

  // scrim
  scrim: '#000000',
} as const;

// Derived (D-M02) — the design ships no dark palette. Flag for the designer.
const dark = {
  surface: '#111318',
  surfaceDim: '#111318',
  surfaceBright: '#37393e',
  surfaceContainerLowest: '#0c0e13',
  surfaceContainerLow: '#191b22',
  surfaceContainer: '#1d1f26',
  surfaceContainerHigh: '#282a30',
  surfaceContainerHighest: '#33353b',
  surfaceVariant: '#424753',
  background: '#111318',

  onSurface: '#e1e2eb',
  onSurfaceVariant: '#c2c6d5',
  onBackground: '#e1e2eb',
  outline: '#8c919f',
  outlineVariant: '#424753',

  primary: '#adc6ff',
  onPrimary: '#002e69',
  primaryContainer: '#004494',
  onPrimaryContainer: '#d8e2ff',
  primaryFixed: '#d8e2ff',
  primaryFixedDim: '#adc6ff',
  onPrimaryFixed: '#001a41',
  onPrimaryFixedVariant: '#004494',
  surfaceTint: '#adc6ff',
  inversePrimary: '#0058bd',

  secondary: '#c3c7cc',
  onSecondary: '#2d3134',
  secondaryContainer: '#43474c',
  onSecondaryContainer: '#dfe3e8',
  secondaryFixed: '#dfe3e8',
  secondaryFixedDim: '#c3c7cc',
  onSecondaryFixed: '#181c20',
  onSecondaryFixedVariant: '#43474c',

  tertiary: '#bfc7d4',
  onTertiary: '#29313b',
  tertiaryContainer: '#3f4752',
  onTertiaryContainer: '#dbe3f1',
  tertiaryFixed: '#dbe3f1',
  tertiaryFixedDim: '#bfc7d4',
  onTertiaryFixed: '#141c26',
  onTertiaryFixedVariant: '#3f4752',

  error: '#ffb4ab',
  onError: '#690005',
  errorContainer: '#93000a',
  onErrorContainer: '#ffdad6',

  inverseSurface: '#e1e2eb',
  inverseOnSurface: '#2e3038',
  scrim: '#000000',
} as const;

export const Colors = { light, dark } as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Low-opacity fill of a category's own colour. Raise alpha to 0.22 in dark mode. */
export const tint = (hex: string, alpha = 0.12) =>
  `${hex}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0')}`;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

/** Strict 4dp grid (NFR-4). */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  marginMobile: 16,
  gutterMobile: 12,
} as const;

export const Radius = { sm: 4, base: 8, md: 12, lg: 16, xl: 24, full: 9999 } as const;

const iosShadow: Record<0 | 1 | 3, object> = {
  0: {},
  1: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, shadowOpacity: 0.04 },
  3: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, shadowOpacity: 0.15 },
};

const androidElevation: Record<0 | 1 | 3, number> = { 0: 0, 1: 1, 3: 6 };

/** Tonal hierarchy with shadows used sparingly — level 2 (app bars, inputs) uses a border, never elevation. */
export const elevation = (level: 0 | 1 | 3): object =>
  Platform.OS === 'android' ? { elevation: androidElevation[level] } : iosShadow[level];

export const MaxContentWidth = 800;
