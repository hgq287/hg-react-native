import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';

import {useTheme} from '@shared/theme';
import {Text} from './Text';

export type LoadingViewProps = {
  message?: string;
};

export function LoadingView({message}: LoadingViewProps) {
  const {theme} = useTheme();

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: theme.colors.canvas, gap: theme.spacing.sm},
      ]}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {message ? (
        <Text variant="body" tone="muted">
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
});
