import {fonts, radii, shadows, spacing, typography} from './tokens';

export type ThemeColors = {
  canvas: string;
  surface: string;
  surfaceSubtle: string;
  surfacePressed: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  primaryTint: string;
  onPrimary: string;
  success: string;
  successTint: string;
  warning: string;
  warningTint: string;
  danger: string;
  dangerTint: string;
  info: string;
  infoTint: string;
  overlay: string;
  scrimStrong: string;
  onDark: string;
  onDarkMuted: string;
  tabBarBg: string;
};

export type AppTheme = {
  name: 'light' | 'dark';
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  fonts: typeof fonts;
  typography: typeof typography;
  shadows: typeof shadows;
};

export const lightTheme: AppTheme = {
  name: 'light',
  isDark: false,
  colors: {
    canvas: '#F6F7F9',
    surface: '#FFFFFF',
    surfaceSubtle: '#F1F5F9',
    surfacePressed: '#E2E8F0',
    border: '#E5E7EB',
    borderStrong: '#CBD5E1',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    primary: '#A66E24',
    primaryPressed: '#8C5B1C',
    primaryTint: '#FDF6EC',
    onPrimary: '#FFFFFF',
    success: '#15803D',
    successTint: '#ECFDF5',
    warning: '#B45309',
    warningTint: '#FFFBEB',
    danger: '#B91C1C',
    dangerTint: '#FEF2F2',
    info: '#1D4ED8',
    infoTint: '#EFF6FF',
    overlay: 'rgba(15, 23, 42, 0.45)',
    scrimStrong: 'rgba(15, 23, 42, 0.72)',
    onDark: '#F8FAFC',
    onDarkMuted: 'rgba(248, 250, 252, 0.78)',
    tabBarBg: '#FFFFFF',
  },
  spacing,
  radii,
  fonts,
  typography,
  shadows,
};

export const darkTheme: AppTheme = {
  name: 'dark',
  isDark: true,
  colors: {
    canvas: '#0B1120',
    surface: '#111827',
    surfaceSubtle: '#1E293B',
    surfacePressed: '#293548',
    border: '#1E293B',
    borderStrong: '#334155',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    primary: '#E2A854',
    primaryPressed: '#C98F3C',
    primaryTint: 'rgba(226, 168, 84, 0.16)',
    onPrimary: '#0F172A',
    success: '#4ADE80',
    successTint: 'rgba(74, 222, 128, 0.14)',
    warning: '#FBBF24',
    warningTint: 'rgba(251, 191, 36, 0.14)',
    danger: '#F87171',
    dangerTint: 'rgba(248, 113, 113, 0.15)',
    info: '#60A5FA',
    infoTint: 'rgba(96, 165, 250, 0.15)',
    overlay: 'rgba(2, 6, 23, 0.6)',
    scrimStrong: 'rgba(2, 6, 23, 0.82)',
    onDark: '#F8FAFC',
    onDarkMuted: 'rgba(248, 250, 252, 0.78)',
    tabBarBg: '#111827',
  },
  spacing,
  radii,
  fonts,
  typography,
  shadows,
};
