import React from 'react';
import {StyleSheet, View} from 'react-native';

import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {Button, Icon, Text} from '@shared/ui';

type Props = {
  message: string | null;
  onRetry?: () => void;
};

export default function BootstrapError({message, onRetry}: Props) {
  const {theme} = useTheme();
  const {t} = useTranslation();

  return (
    <View
      style={[
        styles.center,
        {
          backgroundColor: theme.colors.canvas,
          paddingHorizontal: theme.spacing.xl,
          gap: theme.spacing.sm,
        },
      ]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.colors.dangerTint,
            borderRadius: theme.radii.full,
          },
        ]}>
        <Icon name="alert-circle" size={28} color={theme.colors.danger} />
      </View>
      <Text variant="heading" align="center">
        {t('bootstrap.errorTitle')}
      </Text>
      {message ? (
        <Text variant="body" tone="muted" align="center">
          {message}
        </Text>
      ) : null}
      {onRetry ? (
        <Button
          label={t('bootstrap.retry')}
          icon="refresh"
          onPress={onRetry}
          style={{marginTop: theme.spacing.sm}}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
