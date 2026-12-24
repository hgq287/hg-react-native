import React from 'react';
import {StyleSheet, View, ViewProps} from 'react-native';

import {useTheme} from '@shared/theme';

export type CardProps = ViewProps & {
  padded?: boolean;
  elevated?: boolean;
};

export function Card({
  children,
  padded = true,
  elevated = false,
  style,
  ...rest
}: CardProps) {
  const {theme} = useTheme();

  return (
    <View
      {...rest}
      style={[
        styles.base,
        theme.isDark ? styles.darkBorder : styles.lightBorder,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
        },
        padded && {padding: theme.spacing.md},
        !theme.isDark &&
          (elevated ? theme.shadows.elevated : theme.shadows.card),
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {},
  lightBorder: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  darkBorder: {
    borderWidth: 1,
  },
});
