export const Colors = {
  primary: '#6C63FF',
  primaryLight: '#8B85FF',
  primaryDark: '#4B44CC',
  secondary: '#FF6584',
  secondaryLight: '#FF8FA3',
  secondaryDark: '#CC3D5A',
  success: '#4CAF50',
  successLight: '#81C784',
  warning: '#FF9800',
  warningLight: '#FFB74D',
  error: '#F44336',
  errorLight: '#E57373',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceVariant: '#F0EFF8',
  border: '#E0E0E0',
  divider: '#EEEEEE',
  text: {
    primary: '#1A1A2E',
    secondary: '#6B6B80',
    disabled: '#BDBDBD',
    inverse: '#FFFFFF',
    hint: '#9E9E9E',
  },
  level: {
    iniciante: '#4CAF50',
    explorador: '#2196F3',
    aventureiro: '#9C27B0',
    atletaCanino: '#FF9800',
    lendaDasTrilhas: '#F44336',
  },
  gradient: {
    primary: ['#6C63FF', '#8B85FF'],
    secondary: ['#FF6584', '#FF8FA3'],
    success: ['#4CAF50', '#81C784'],
    warm: ['#FF6584', '#FF9800'],
    cool: ['#6C63FF', '#2196F3'],
    sunset: ['#FF6584', '#6C63FF'],
  },
  overlay: 'rgba(0,0,0,0.5)',
  overlayLight: 'rgba(0,0,0,0.2)',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export const Typography = {
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 40,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  primary: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
};

export default {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
};
