import React from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';

import {useTheme} from '@shared/theme';
import {Icon, IconName} from './icons/Icon';
import {Text, TextTone} from './Text';

export type BadgeTone =
  'accent' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
  dot?: boolean;
  style?: ViewStyle;
  testID?: string;
};

export function Badge({
  label,
  tone = 'accent',
  icon,
  dot = false,
  style,
  testID,
}: BadgeProps) {
  const {theme} = useTheme();

  const palette: Record<
    BadgeTone,
    {bg: string; fg: string; textTone: TextTone}
  > = {
    accent: {
      bg: theme.colors.primaryTint,
      fg: theme.colors.primary,
      textTone: 'accent',
    },
    neutral: {
      bg: theme.colors.surfaceSubtle,
      fg: theme.colors.textSecondary,
      textTone: 'secondary',
    },
    success: {
      bg: theme.colors.successTint,
      fg: theme.colors.success,
      textTone: 'success',
    },
    warning: {
      bg: theme.colors.warningTint,
      fg: theme.colors.warning,
      textTone: 'warning',
    },
    danger: {
      bg: theme.colors.dangerTint,
      fg: theme.colors.danger,
      textTone: 'danger',
    },
    info: {
      bg: theme.colors.infoTint,
      fg: theme.colors.info,
      textTone: 'primary',
    },
  };

  const colors = palette[tone];

  return (
    <View
      testID={testID}
      style={[
        styles.pill,
        {
          backgroundColor: colors.bg,
          borderRadius: theme.radii.full,
        },
        style,
      ]}>
      {dot ? <View style={[styles.dot, {backgroundColor: colors.fg}]} /> : null}
      {icon ? <Icon name={icon} size={12} color={colors.fg} /> : null}
      <Text
        variant="caption"
        tone={colors.textTone}
        style={tone === 'info' ? {color: colors.fg} : undefined}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
