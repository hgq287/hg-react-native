import React from 'react';
import {Linking, Platform, StyleSheet, View} from 'react-native';

import type {GateState} from '@core/remoteConfig';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  BrandMark,
  Button,
  Icon,
  ScalePressable,
  Screen,
  Text,
} from '@shared/ui';

type Props = {
  gate: GateState;
  onRetry: () => void;
  onClearSimulation?: () => void;
};

export default function AppGateScreen({
  gate,
  onRetry,
  onClearSimulation,
}: Props) {
  const {theme} = useTheme();
  const {t} = useTranslation();

  const isUpdate = gate.reason === 'force-update';
  const storeUrl =
    Platform.OS === 'ios'
      ? gate.config.storeUrl.ios
      : gate.config.storeUrl.android;

  const title = isUpdate ? t('gate.updateTitle') : t('gate.maintenanceTitle');
  const message = isUpdate
    ? t('gate.updateMessage')
    : gate.config.maintenanceMessage || t('gate.maintenanceMessage');

  const handlePrimary = () => {
    if (isUpdate) {
      Linking.openURL(storeUrl).catch(() => {});
    } else {
      onRetry();
    }
  };

  return (
    <Screen>
      <View
        testID="app-gate-screen"
        style={[styles.center, {gap: theme.spacing.lg}]}>
        <BrandMark size={64} />
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: theme.colors.primaryTint,
              borderRadius: theme.radii.full,
            },
          ]}>
          <Icon
            name={isUpdate ? 'shield' : 'alert-circle'}
            size={28}
            color={theme.colors.primary}
          />
        </View>
        <View style={[styles.copy, {gap: theme.spacing.xs}]}>
          <Text variant="title" style={styles.centerText}>
            {title}
          </Text>
          <Text variant="body" tone="secondary" style={styles.centerText}>
            {message}
          </Text>
        </View>
        <View style={styles.actions}>
          <Button
            testID="app-gate-primary-btn"
            label={isUpdate ? t('gate.updateCta') : t('common.retry')}
            fullWidth
            onPress={handlePrimary}
          />
          {gate.isSimulated && onClearSimulation ? (
            <ScalePressable
              accessibilityRole="button"
              testID="app-gate-exit-sim-btn"
              onPress={onClearSimulation}
              style={[styles.exitSim, {marginTop: theme.spacing.md}]}>
              <Text variant="bodyMedium" tone="accent">
                {t('gate.exitSimulation')}
              </Text>
            </ScalePressable>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    maxWidth: 320,
    alignItems: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 280,
  },
  exitSim: {
    alignItems: 'center',
  },
});
