import {Platform, TextStyle, ViewStyle} from 'react-native';

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
} as const;

export const fonts = {
  light: 'Lato-Light',
  regular: 'Lato-Regular',
  medium: 'Lato-Semibold',
  semibold: 'Lato-Semibold',
  bold: 'Lato-Bold',
} as const;

export type TypographyVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'subtitle'
  | 'body'
  | 'bodyMedium'
  | 'label'
  | 'caption'
  | 'overline';

export const typography: Record<TypographyVariant, TextStyle> = {
  display: {
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 37,
    letterSpacing: -0.5,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.3,
  },
  heading: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.15,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyMedium: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  overline: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
};

export const shadows: Record<'none' | 'card' | 'elevated', ViewStyle> = {
  none: {},
  card: Platform.select({
    ios: {
      shadowColor: '#141413',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.045,
      shadowRadius: 10,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }) as ViewStyle,
  elevated: Platform.select({
    ios: {
      shadowColor: '#141413',
      shadowOffset: {width: 0, height: 10},
      shadowOpacity: 0.1,
      shadowRadius: 24,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }) as ViewStyle,
};
