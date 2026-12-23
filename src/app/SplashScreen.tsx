import React from 'react';
import {ActivityIndicator, Image, StyleSheet, View} from 'react-native';

import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {Text} from '@shared/ui';

const logoImage = require('@assets/images/logo.png');

export default function SplashScreen() {
  const {theme} = useTheme();
  const {t} = useTranslation();

  return (
    <View
      style={[
        styles.center,
        {backgroundColor: theme.colors.canvas, gap: theme.spacing.md},
      ]}>
      <Image source={logoImage} style={styles.logo} resizeMode="contain" />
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
  logo: {
    width: 64,
    height: 64,
  },
});
