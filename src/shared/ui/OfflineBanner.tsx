import React from 'react';
import {StyleSheet} from 'react-native';

import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {FadeInView} from './motion';
import {Icon} from './icons/Icon';
import {Text} from './Text';

export type OfflineBannerProps = {
  visible: boolean;
};

export function OfflineBanner({visible}: OfflineBannerProps) {
  const {theme} = useTheme();
  const {t} = useTranslation();

  if (!visible) {
    return null;
  }

  return (
    <FadeInView
      offsetY={-8}
      duration={220}
      testID="offline-banner"
      style={[
        styles.banner,
        {
          backgroundColor: theme.colors.warningTint,
          borderBottomColor: theme.colors.border,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.xs,
          gap: theme.spacing.xs,
        },
      ]}>
      <Icon name="wifi-off" size={16} color={theme.colors.warning} />
      <Text variant="caption" tone="warning" style={styles.text}>
        {t('common.offline')}
      </Text>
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
