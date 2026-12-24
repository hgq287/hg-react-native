import React from 'react';
import {Pressable, StyleSheet} from 'react-native';

import {useTheme} from '@shared/theme';
import {FadeInView} from './motion';
import {Icon} from './icons/Icon';
import {Text} from './Text';

export type ErrorBannerProps = {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  testID?: string;
};

export function ErrorBanner({
  message,
  onRetry,
  retryLabel = 'Try again',
  testID,
}: ErrorBannerProps) {
  const {theme} = useTheme();

  return (
    <FadeInView
      offsetY={-6}
      duration={200}
      testID={testID ?? 'error-banner'}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.dangerTint,
          borderColor: theme.colors.danger,
          borderRadius: theme.radii.md,
          padding: theme.spacing.sm,
          gap: theme.spacing.xs,
        },
      ]}>
      <Icon name="alert-circle" size={18} color={theme.colors.danger} />
      <Text variant="caption" tone="danger" style={styles.text}>
        {message}
      </Text>
      {onRetry ? (
        <Pressable onPress={onRetry} hitSlop={8}>
          <Text variant="label" tone="danger">
            {retryLabel}
          </Text>
        </Pressable>
      ) : null}
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  text: {
    flex: 1,
  },
});
