import { Platform } from 'react-native';

export const FontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const Colors = {
  brandOrange: '#F46224',
  brandOrangeBright: '#FF7D42',
  brandOrangeDeep: '#D14A06',
  ctaNavy: '#1E293B',
  onCtaNavy: '#FFFFFF',

  statusAvailable: '#15803D',
  statusAvailableContainer: '#DCFCE7',
  onStatusAvailableContainer: '#14532D',

  statusWarning: '#B45309',
  statusWarningContainer: '#FEF3C7',
  onStatusWarningContainer: '#78350F',

  statusFull: '#B91C1C',
  statusFullContainer: '#FEE2E2',
  onStatusFullContainer: '#7F1D1D',

  light: {
    primary: '#E04F10',
    onPrimary: '#FFFFFF',
    primarySoft: '#FFF2EB',
    primaryContainer: '#F46224',
    ctaBg: '#1E293B',
    onCta: '#FFFFFF',
    background: '#F4F6FA',
    onBackground: '#0F172A',
    surface: '#FFFFFF',
    surfaceContainerLow: '#F8FAFC',
    surfaceContainer: '#FFF2EB',
    surfaceContainerHigh: '#FCE4D8',
    surfaceContainerHighest: '#EDF1F7',
    onSurface: '#0F172A',
    onSurfaceVariant: '#64748B',
    outline: '#94A3B8',
    outlineVariant: '#E6EAF2',
    glossyGradient: ['#FF7E42', '#F46224', '#D14A06'] as const,
    headerGradient: ['#FF7E42', '#F46224', '#D14A06'] as const,
    glassSurface: 'rgba(255, 255, 255, 0.82)',
    glassBorder: 'rgba(255, 255, 255, 0.76)',
    tabGlassBg: 'rgba(255, 255, 255, 0.56)',
    tabGlassBorder: 'rgba(255, 255, 255, 0.86)',
    tabPillGradient: [
      'rgba(255, 126, 66, 0.24)',
      'rgba(244, 98, 36, 0.14)',
      'rgba(255, 242, 235, 0.28)',
    ] as const,
    tabPillBorder: 'rgba(244, 98, 36, 0.28)',
    tabPillHighlight: 'rgba(255, 255, 255, 0.92)',
    tabPillTint: 'rgba(244, 98, 36, 0.16)',
    status: {
      available: {
        bg: '#ECFDF3',
        text: '#027A48',
        accent: '#12B76A',
        border: '#ABEFC6',
      },
      warning: {
        bg: '#FFFAEB',
        text: '#B54708',
        accent: '#F79009',
        border: '#FEDF89',
      },
      full: {
        bg: '#FEF3F2',
        text: '#B42318',
        accent: '#F04438',
        border: '#FECDCA',
      },
    },
  },
  dark: {
    primary: '#FF8A54',
    onPrimary: '#290C00',
    primarySoft: '#2A1912',
    primaryContainer: '#F46224',
    ctaBg: '#F46224',
    onCta: '#FFFFFF',
    background: '#0D0F14',
    onBackground: '#F8FAFC',
    surface: '#161922',
    surfaceContainerLow: '#1C202B',
    surfaceContainer: '#2A1B14',
    surfaceContainerHigh: '#3B2318',
    surfaceContainerHighest: '#222735',
    onSurface: '#F8FAFC',
    onSurfaceVariant: '#94A3B8',
    outline: '#64748B',
    outlineVariant: '#252A38',
    glossyGradient: ['#FF7A3D', '#E85315', '#B93C08'] as const,
    headerGradient: ['#FF7A3D', '#E85315', '#B93C08'] as const,
    glassSurface: 'rgba(22, 25, 34, 0.82)',
    glassBorder: 'rgba(255, 255, 255, 0.14)',
    tabGlassBg: 'rgba(20, 22, 28, 0.56)',
    tabGlassBorder: 'rgba(255, 255, 255, 0.24)',
    tabPillGradient: [
      'rgba(255, 138, 84, 0.28)',
      'rgba(244, 98, 36, 0.18)',
      'rgba(255, 255, 255, 0.08)',
    ] as const,
    tabPillBorder: 'rgba(255, 138, 84, 0.34)',
    tabPillHighlight: 'rgba(255, 255, 255, 0.42)',
    tabPillTint: 'rgba(255, 138, 84, 0.20)',
    status: {
      available: {
        bg: '#0D2B1D',
        text: '#6CE9A6',
        accent: '#12B76A',
        border: '#194D34',
      },
      warning: {
        bg: '#2E2009',
        text: '#FEC84B',
        accent: '#F79009',
        border: '#5A3F11',
      },
      full: {
        bg: '#311314',
        text: '#FDA29B',
        accent: '#F04438',
        border: '#602224',
      },
    },
  },
} as const;

export const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOpacity: 0.05,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
    },
    android: { elevation: 2 },
    default: {
      boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
    },
  }),
  glossy: Platform.select({
    ios: {
      shadowColor: '#F46224',
      shadowOpacity: 0.28,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
    },
    android: { elevation: 6 },
    default: {
      boxShadow: '0 12px 28px rgba(244, 98, 36, 0.28)',
    },
  }),
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pageMargin: 20,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 9999,
} as const;

export const IconSize = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export const TouchTarget = {
  min: 48,
} as const;

export type ThemePalette = typeof Colors.light | typeof Colors.dark;
