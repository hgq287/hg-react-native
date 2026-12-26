import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AppState, AppStateStatus, StyleSheet, View} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import {
  selectIsAuthenticated,
  selectPreferences,
  useAppSelector,
} from '@redux/store';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {BrandMark, Button, Icon, Text} from '@shared/ui';

export default function BiometricLockOverlay() {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const {biometricLock} = useContainer();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const {biometricLockEnabled} = useAppSelector(selectPreferences);

  const [locked, setLocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const appStateRef = useRef<AppStateStatus>(
    (AppState.currentState as AppStateStatus) ?? 'active',
  );

  const handleUnlock = useCallback(async () => {
    setUnlocking(true);
    setErrorMsg(null);
    const result = await biometricLock.authenticate(t('biometric.promptTitle'));
    setUnlocking(false);
    if (result.ok) {
      setLocked(false);
    } else {
      setErrorMsg(result.error ?? t('biometric.failed'));
    }
  }, [biometricLock, t]);

  useEffect(() => {
    if (!isAuthenticated || !biometricLockEnabled) {
      setLocked(false);
      return;
    }

    const subscription = AppState.addEventListener('change', nextState => {
      const prev = appStateRef.current;
      appStateRef.current = nextState;

      if (prev === 'background' && nextState === 'active') {
        setLocked(true);
        handleUnlock();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated, biometricLockEnabled, handleUnlock]);

  if (!locked) {
    return null;
  }

  return (
    <View
      testID="biometric-lock-overlay"
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        {
          backgroundColor: theme.colors.canvas,
          paddingHorizontal: theme.spacing.xl,
          gap: theme.spacing.lg,
        },
      ]}>
      <BrandMark size={64} />
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: theme.colors.primaryTint,
            borderRadius: theme.radii.full,
          },
        ]}>
        <Icon name="lock" size={26} color={theme.colors.primary} />
      </View>
      <View style={[styles.copy, {gap: theme.spacing.xs}]}>
        <Text variant="title" style={styles.centerText}>
          {t('biometric.lockedTitle')}
        </Text>
        <Text variant="body" tone="secondary" style={styles.centerText}>
          {errorMsg ?? t('biometric.lockedSubtitle')}
        </Text>
      </View>
      <View style={styles.cta}>
        <Button
          testID="biometric-unlock-btn"
          label={t('biometric.unlockCta')}
          fullWidth
          loading={unlocking}
          onPress={handleUnlock}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    maxWidth: 300,
    alignItems: 'center',
  },
  centerText: {
    textAlign: 'center',
  },
  cta: {
    width: '100%',
    maxWidth: 260,
  },
});
