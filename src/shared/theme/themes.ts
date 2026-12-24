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
    canvas: '#F7F6F3',
    surface: '#FFFFFF',
    surfaceSubtle: '#F1EFEA',
    surfacePressed: '#E7E3DC',
    border: '#E7E5E0',
    borderStrong: '#D4CFC7',
    textPrimary: '#141413',
    textSecondary: '#4A4945',
    textMuted: '#6E6C66',
    primary: '#A66E24',
    primaryPressed: '#8B5A1B',
    primaryTint: '#FAF1E4',
    onPrimary: '#FFFFFF',
    success: '#16794B',
    successTint: '#EAF7F0',
    warning: '#B25E09',
    warningTint: '#FEF5E7',
    danger: '#C0292B',
    dangerTint: '#FDEEEE',
    info: '#1F57C3',
    infoTint: '#EEF3FD',
    overlay: 'rgba(17, 17, 16, 0.48)',
    scrimStrong: 'rgba(14, 15, 18, 0.72)',
    onDark: '#FAF9F7',
    onDarkMuted: 'rgba(250, 249, 247, 0.78)',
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
    canvas: '#0D0F12',
    surface: '#15181E',
    surfaceSubtle: '#1E232C',
    surfacePressed: '#272D38',
    border: '#232832',
    borderStrong: '#343C4A',
    textPrimary: '#F5F4F1',
    textSecondary: '#C5C3BC',
    textMuted: '#8D8C86',
    primary: '#E2A854',
    primaryPressed: '#CC933F',
    primaryTint: 'rgba(226, 168, 84, 0.16)',
    onPrimary: '#141413',
    success: '#4ADE80',
    successTint: 'rgba(74, 222, 128, 0.14)',
    warning: '#FBBF24',
    warningTint: 'rgba(251, 191, 36, 0.14)',
    danger: '#F87171',
    dangerTint: 'rgba(248, 113, 113, 0.15)',
    info: '#60A5FA',
    infoTint: 'rgba(96, 165, 250, 0.15)',
    overlay: 'rgba(5, 6, 8, 0.65)',
    scrimStrong: 'rgba(8, 10, 14, 0.82)',
    onDark: '#F5F4F1',
    onDarkMuted: 'rgba(245, 244, 241, 0.78)',
    tabBarBg: '#12151B',
  },
  spacing,
  radii,
  fonts,
  typography,
  shadows,
};
