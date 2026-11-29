/**
 * GANG — Design Tokens & Visual Identity System
 * Preserves the warm retro pixel-art aesthetic from the 42 design mockups.
 */

import { Platform } from 'react-native';

export const COLORS = {
  // Brand Backgrounds
  background: '#FFF8F0', // Warm cream background
  backgroundCard: '#FFFDF9',
  backgroundYellowLight: '#FEF3C7',
  backgroundGreenLight: '#D1FAE5',
  backgroundPurpleLight: '#EDE9FE',
  backgroundRedLight: '#FEE2E2',

  // Outlines & Solids
  border: '#1E1E1E', // Dark charcoal/black solid outline
  textPrimary: '#1E1E1E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textOnDark: '#FFFFFF',

  // Accents
  primary: '#FBBF24', // Yellow accent / CTA button
  primaryHover: '#F59E0B',
  secondary: '#F97316', // Sunset orange (alias)
  orange: '#F97316', // Sunset orange
  green: '#10B981', // Match / Approval green
  red: '#EF4444', // Rejection / Danger red
  error: '#EF4444', // Rejection / Danger red (alias)
  purple: '#8B5CF6',
  blue: '#3B82F6',

  // UI Surfaces
  surface: '#FFFFFF',
  surfaceSecondary: '#F3F4F6',
  surfaceDark: '#E5E7EB',
  textPlaceholder: '#9CA3AF',
  accent: '#F97316',
  overlay: 'rgba(30, 30, 30, 0.4)',
} as const;

export const BORDERS = {
  width: 2,
  color: COLORS.border,
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 9999,
    full: 9999,
  },
} as const;

export const SHADOWS = {
  retro: {
    shadowColor: '#1E1E1E',
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  retroSmall: {
    shadowColor: '#1E1E1E',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  small: {
    shadowColor: '#1E1E1E',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const TYPOGRAPHY = {
  // Scalable font sizes
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  // Platform compatible typography
  fontFamily: {
    regular: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' }),
    bold: Platform.select({ ios: 'Courier-Bold', android: 'monospace', default: 'monospace' }),
    pixel: Platform.select({ ios: 'Courier-Bold', android: 'monospace', default: 'monospace' }),
  },
} as const;
