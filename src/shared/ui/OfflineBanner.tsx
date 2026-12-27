import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {FadeInView} from './motion';
import {Icon} from './icons/Icon';
import {Text} from './Text';

export type OfflineBannerProps = {
  visible: boolean;
  isOffline?: boolean;
  pendingCount?: number;
};

export function OfflineBanner({
  visible,
  isOffline = true,
  pendingCount = 0,
}: OfflineBannerProps) {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  const label =
    isOffline && pendingCount > 0
      ? t('common.offlineWithPending', {count: pendingCount})
      : isOffline
        ? t('common.offline')
        : t('common.pendingSync', {count: pendingCount});

  return (
    <FadeInView offsetY={-8} duration={220}>
      <View
        testID="offline-banner"
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[
          styles.banner,
          {
            backgroundColor: theme.colors.warningTint,
            borderBottomColor: theme.colors.border,
            paddingHorizontal: theme.spacing.md,
            paddingTop: insets.top + theme.spacing.xs,
            paddingBottom: theme.spacing.xs,
            gap: theme.spacing.xs,
          },
        ]}>
        <Icon
          name={isOffline ? 'wifi-off' : 'refresh'}
          size={16}
          color={theme.colors.warning}
        />
        <Text variant="caption" tone="warning" style={styles.text}>
          {label}
        </Text>
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: {
    flex: 1,
  },
});
