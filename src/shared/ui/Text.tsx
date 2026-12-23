import React from 'react';
import {Text as RNText, TextProps as RNTextProps} from 'react-native';

import {TypographyVariant, useTheme} from '@shared/theme';

export type TextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'accent'
  | 'danger'
  | 'success'
  | 'warning'
  | 'onPrimary'
  | 'onDark'
  | 'onDarkMuted';

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
};

export function Text({
  variant = 'body',
  tone = 'primary',
  align,
  style,
  ...rest
}: TextProps) {
  const {theme} = useTheme();

  const colorMap: Record<TextTone, string> = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    muted: theme.colors.textMuted,
    accent: theme.colors.primary,
    danger: theme.colors.danger,
    success: theme.colors.success,
    warning: theme.colors.warning,
    onPrimary: theme.colors.onPrimary,
    onDark: theme.colors.onDark,
    onDarkMuted: theme.colors.onDarkMuted,
  };

  return (
    <RNText
      {...rest}
      style={[
        theme.typography[variant],
        {color: colorMap[tone]},
        align ? {textAlign: align} : undefined,
        style,
      ]}
    />
  );
}
