import React from 'react';
import {ActivityIndicator, StatusBar, StyleSheet, View} from 'react-native';

import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {BrandMark, Text} from '@shared/ui';

export default function SplashScreen() {
  const {theme, isDark} = useTheme();
  const {t} = useTranslation();

  return (
    <View
      style={[
        styles.center,
        {backgroundColor: theme.colors.canvas, gap: theme.spacing.md},
      ]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <BrandMark
        size={68}
        ringColor={isDark ? 'rgba(255, 255, 255, 0.18)' : undefined}
      />
      <ActivityIndicator color={theme.colors.primary} size="small" />
      <Text variant="caption" tone="muted">
        {t('bootstrap.loading')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
