import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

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
    <FadeInView offsetY={-6} duration={200}>
      <View
        testID={testID ?? 'error-banner'}
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={retryLabel}
            onPress={onRetry}
            hitSlop={12}
            style={styles.retryBtn}>
            <Text variant="label" tone="danger">
              {retryLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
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
  retryBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
