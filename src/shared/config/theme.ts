export const colors = {
  background: '#070A0F',
  backgroundSecondary: '#0B1018',
  backgroundTertiary: '#111A29',
  surface: '#10151F',
  surfaceElevated: '#151C29',
  surfaceMuted: 'rgba(255,255,255,0.04)',
  surfaceHighlight: 'rgba(255,255,255,0.06)',
  textPrimary: '#F5F7FA',
  textSecondary: '#8A93A3',
  textMuted: '#667085',
  accent: '#4D8DFF',
  accent2: '#7C5CFF',
  success: '#36D399',
  warning: '#FFB020',
  danger: '#FF4D5E',
  border: 'rgba(255,255,255,0.08)',
  overlay: 'rgba(4, 8, 14, 0.72)',
  star: '#E8EEFF',
  nebula: 'rgba(77,141,255,0.14)',
  orbit: 'rgba(130,180,255,0.22)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const typography = {
  hero: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '800' as const,
  },
  h1: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800' as const,
  },
  h2: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500' as const,
  },
};

export const shadows = {
  glow: {
    shadowColor: '#4D8DFF',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  soft: {
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
};
