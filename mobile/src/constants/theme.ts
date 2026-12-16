export const Colors = {
  // Primary Trust Emerald Palette
  emerald900: '#073B2B',
  emerald800: '#0A4D38',
  emerald700: '#0F6B4E',
  emerald600: '#158461',
  emerald100: '#E6F4EE',
  emerald50: '#F2FAF6',

  // Subtle Gold Accents
  gold600: '#A67C22',
  gold500: '#C89D3C',
  gold200: '#EFE0B9',
  gold100: '#FBF5E6',

  // Surfaces & Neutrals
  white: '#FFFFFF',
  ivory: '#F7FAF8',
  slate900: '#111C18',
  slate700: '#34473F',
  slate500: '#60736B',
  slate300: '#CBD6D0',
  slate200: '#E2E9E5',
  slate100: '#F1F5F3',

  // Semantic
  success: '#16794C',
  successBg: '#E8F7EF',
  warning: '#B57913',
  warningBg: '#FEF6E4',
  danger: '#B9382C',
  dangerBg: '#FCECEB',
  info: '#1D6A8A',
  infoBg: '#E9F4F8',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const Typography = {
  heroTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    lineHeight: 23,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 21,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 21,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 17,
  },
  micro: {
    fontSize: 11,
    fontWeight: '600' as const,
    lineHeight: 15,
  },
};

export const Shadows = {
  card: {
    shadowColor: '#0A4D38',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#073B2B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
} as const;
