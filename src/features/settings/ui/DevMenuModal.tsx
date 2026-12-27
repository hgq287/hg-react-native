import React, {useEffect, useState} from 'react';
import {Modal, ScrollView, StyleSheet, Switch, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {DEV_API_BASE_URL_OVERRIDE_KEY} from '@app/container';
import {useContainer} from '@app/ContainerContext';
import type {FeatureFlags} from '@core/config/env';
import {useOfflineQueue} from '@core/offline';
import type {TelemetryEvent} from '@core/telemetry';
import {setOnboardingDonePreference} from '@redux/slices/preferencesSlice';
import {useAppDispatch} from '@redux/store';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  AppErrorBoundary,
  Badge,
  Button,
  Card,
  Icon,
  ScalePressable,
  Text,
  TextInput,
  useToast,
} from '@shared/ui';

type Props = {
  visible: boolean;
  onClose: () => void;
  onReplayOnboarding?: () => void;
};

const SENSITIVE_KEY = /(token|secret|password|auth|credential)/i;

function CrashProbe({shouldThrow}: {shouldThrow: boolean}) {
  if (shouldThrow) {
    throw new Error('Developer Menu test error boundary crash');
  }
  return null;
}

export function DevMenuModal({visible, onClose, onReplayOnboarding}: Props) {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const offlineQueue = useOfflineQueue();
  const dispatch = useAppDispatch();
  const {
    config,
    kvStorage,
    remoteConfig,
    settingsRepo,
    pushAdapter,
    telemetryBuffer,
    crashReporter,
  } = useContainer();

  const [apiInput, setApiInput] = useState(
    () =>
      kvStorage.getString(DEV_API_BASE_URL_OVERRIDE_KEY) ?? config.apiBaseUrl,
  );
  const [flags, setFlags] = useState<FeatureFlags>(() =>
    remoteConfig.getEffectiveFlags(config.features),
  );
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [storageKeys, setStorageKeys] = useState<string[]>([]);
  const [throwCrash, setThrowCrash] = useState(false);

  const refreshState = () => {
    setFlags(remoteConfig.getEffectiveFlags(config.features));
    setEvents(telemetryBuffer.getRecentEvents());
    setStorageKeys(kvStorage.getAllKeys().sort());
  };

  useEffect(() => {
    if (!visible) {
      setThrowCrash(false);
      return;
    }
    refreshState();
    return remoteConfig.subscribe(() => {
      setFlags(remoteConfig.getEffectiveFlags(config.features));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const handleSaveApiOverride = () => {
    const trimmed = apiInput.trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(trimmed)) {
      return;
    }
    kvStorage.setString(DEV_API_BASE_URL_OVERRIDE_KEY, trimmed);
    setStorageKeys(kvStorage.getAllKeys().sort());
    toast.show({message: t('devMenu.overrideSaved'), tone: 'success'});
  };

  const handleResetApiOverride = () => {
    kvStorage.delete(DEV_API_BASE_URL_OVERRIDE_KEY);
    setApiInput(config.apiBaseUrl);
    setStorageKeys(kvStorage.getAllKeys().sort());
    toast.show({message: t('devMenu.overrideCleared'), tone: 'info'});
  };

  const toggleFlag = <K extends keyof FeatureFlags>(key: K) => {
    remoteConfig.setFeatureFlagOverride(key, !flags[key]);
  };

  const handleResetOnboarding = () => {
    settingsRepo.setOnboardingDone(false);
    dispatch(setOnboardingDonePreference(false));
    setStorageKeys(kvStorage.getAllKeys().sort());
    toast.show({message: t('devMenu.onboardingResetToast'), tone: 'info'});
    if (onReplayOnboarding) {
      onClose();
      onReplayOnboarding();
    }
  };

  const handleSimulatePush = () => {
    pushAdapter.simulateNotificationOpen?.({
      id: `sim-${Date.now()}`,
      title: 'Test notification',
      body: 'Simulated push from Developer Menu',
      deepLink: 'hgapp://notifications',
    });
    setEvents(telemetryBuffer.getRecentEvents());
    toast.show({message: t('devMenu.pushSimulatedToast'), tone: 'info'});
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      testID="dev-menu-modal">
      <View
        style={[
          styles.root,
          {
            backgroundColor: theme.colors.canvas,
            paddingTop: Math.max(insets.top, theme.spacing.md),
          },
        ]}>
        <View
          style={[
            styles.header,
            {
              paddingHorizontal: theme.spacing.lg,
              paddingBottom: theme.spacing.md,
              borderBottomColor: theme.colors.border,
            },
          ]}>
          <View style={[styles.rowLeft, {gap: theme.spacing.xs}]}>
            <Icon name="settings" size={18} color={theme.colors.primary} />
            <Text variant="heading">{t('devMenu.title')}</Text>
          </View>
          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel={t('common.cancel')}
            testID="dev-menu-close-btn"
            onPress={onClose}
            style={{padding: theme.spacing.xs}}>
            <Icon name="close" size={20} color={theme.colors.textPrimary} />
          </ScalePressable>
        </View>

        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: insets.bottom + theme.spacing.xl,
            gap: theme.spacing.md,
          }}>
          <Card style={{gap: theme.spacing.sm}}>
            <Text variant="overline" tone="muted">
              {t('devMenu.apiSection')}
            </Text>
            <View style={styles.inlineRow}>
              <Text variant="caption" tone="secondary">
                {config.apiUrl}
              </Text>
              <Badge label={config.appEnv} tone="accent" />
            </View>
            <TextInput
              value={apiInput}
              onChangeText={setApiInput}
              placeholder={t('devMenu.apiOverridePlaceholder')}
              autoCapitalize="none"
              autoCorrect={false}
              testID="dev-menu-api-input"
            />
            <View style={[styles.buttonRow, {gap: theme.spacing.sm}]}>
              <View style={styles.flex1}>
                <Button
                  label={t('devMenu.saveOverride')}
                  onPress={handleSaveApiOverride}
                  fullWidth
                  testID="dev-menu-save-api-btn"
                />
              </View>
              <Button
                label={t('devMenu.resetOverride')}
                variant="secondary"
                onPress={handleResetApiOverride}
                testID="dev-menu-reset-api-btn"
              />
            </View>
          </Card>

          <Card style={{gap: theme.spacing.sm}}>
            <Text variant="overline" tone="muted">
              {t('devMenu.flagsSection')}
            </Text>
            {(
              [
                ['enableCrashReporting', t('settings.crashReporting')],
                ['enableMockBanner', t('settings.mockBanner')],
                ['enableForgotPassword', t('settings.forgotPassword')],
              ] as const
            ).map(([key, label]) => (
              <View key={key} style={styles.inlineRow}>
                <Text variant="body">{label}</Text>
                <Switch
                  testID={`dev-flag-${key}`}
                  value={flags[key]}
                  onValueChange={() => toggleFlag(key)}
                  trackColor={{
                    false: theme.colors.borderStrong,
                    true: theme.colors.primary,
                  }}
                />
              </View>
            ))}
          </Card>

          <Card style={{gap: theme.spacing.sm}}>
            <Text variant="overline" tone="muted">
              {t('devMenu.gateSection')}
            </Text>
            <View style={[styles.buttonRow, {gap: theme.spacing.xs}]}>
              <Button
                label={t('devMenu.simulateUpdate')}
                variant="secondary"
                onPress={() => {
                  remoteConfig.setGateOverride('force-update');
                  onClose();
                }}
                testID="dev-sim-update-btn"
              />
              <Button
                label={t('devMenu.simulateMaintenance')}
                variant="secondary"
                onPress={() => {
                  remoteConfig.setGateOverride('maintenance');
                  onClose();
                }}
                testID="dev-sim-maint-btn"
              />
              <Button
                label={t('devMenu.clearGate')}
                variant="ghost"
                onPress={() => remoteConfig.setGateOverride(null)}
                testID="dev-clear-gate-btn"
              />
            </View>
          </Card>

          <Card style={{gap: theme.spacing.sm}}>
            <Text variant="overline" tone="muted">
              {t('devMenu.toolsSection')}
            </Text>
            <Button
              label={t('devMenu.resetOnboarding')}
              variant="secondary"
              onPress={handleResetOnboarding}
              fullWidth
              testID="dev-reset-onboarding-btn"
            />
            <Button
              label={t('devMenu.simulatePush')}
              variant="secondary"
              onPress={handleSimulatePush}
              fullWidth
              testID="dev-sim-push-btn"
            />
          </Card>

          <Card style={{gap: theme.spacing.sm}}>
            <View style={styles.inlineRow}>
              <Text variant="overline" tone="muted">
                {t('devMenu.telemetrySection')} ({events.length})
              </Text>
              <ScalePressable
                accessibilityRole="button"
                testID="dev-clear-telemetry-btn"
                onPress={() => {
                  telemetryBuffer.clearEvents();
                  setEvents([]);
                }}>
                <Text variant="caption" tone="accent">
                  {t('devMenu.clearTelemetry')}
                </Text>
              </ScalePressable>
            </View>
            {events.length === 0 ? (
              <Text variant="caption" tone="muted">
                {t('devMenu.noTelemetry')}
              </Text>
            ) : (
              events.slice(0, 10).map(ev => (
                <View
                  key={ev.id}
                  style={[
                    styles.eventRow,
                    {borderTopColor: theme.colors.border},
                  ]}>
                  <Badge
                    label={ev.kind}
                    tone={ev.kind === 'crash' ? 'danger' : 'neutral'}
                  />
                  <Text
                    variant="caption"
                    tone="secondary"
                    numberOfLines={1}
                    style={styles.flex1}>
                    {ev.name}
                  </Text>
                </View>
              ))
            )}
          </Card>

          <Card style={{gap: theme.spacing.xs}}>
            <Text variant="overline" tone="muted">
              {t('devMenu.storageSection')} ({storageKeys.length})
            </Text>
            {storageKeys.length === 0 ? (
              <Text variant="caption" tone="muted">
                {t('devMenu.noStorageKeys')}
              </Text>
            ) : (
              storageKeys.map(key => (
                <Text key={key} variant="caption" tone="secondary">
                  {SENSITIVE_KEY.test(key) ? '[redacted-key]' : key}
                </Text>
              ))
            )}
          </Card>

          <Card style={{gap: theme.spacing.sm}}>
            <View style={styles.inlineRow}>
              <Text variant="overline" tone="muted">
                {t('devMenu.offlineQueueSection')} ({offlineQueue.pendingCount})
              </Text>
              <Badge
                label={offlineQueue.isFlushing ? 'syncing' : 'idle'}
                tone={offlineQueue.pendingCount > 0 ? 'accent' : 'neutral'}
              />
            </View>
            {offlineQueue.pending.length === 0 ? (
              <Text variant="caption" tone="muted">
                {t('devMenu.queueEmpty')}
              </Text>
            ) : (
              offlineQueue.pending.slice(0, 6).map(mut => (
                <View
                  key={mut.id}
                  style={[
                    styles.eventRow,
                    {borderTopColor: theme.colors.border},
                  ]}>
                  <Badge label={mut.kind} tone="neutral" />
                  <Text
                    variant="caption"
                    tone="secondary"
                    numberOfLines={1}
                    style={styles.flex1}>
                    {mut.id} (tries: {mut.attempts})
                  </Text>
                </View>
              ))
            )}
            <View style={[styles.buttonRow, {gap: theme.spacing.xs}]}>
              <Button
                label={t('devMenu.flushQueue')}
                variant="secondary"
                onPress={() => {
                  offlineQueue.flush();
                }}
                testID="dev-flush-queue-btn"
              />
              <Button
                label={t('devMenu.clearQueue')}
                variant="ghost"
                onPress={() => offlineQueue.clear()}
                testID="dev-clear-queue-btn"
              />
            </View>
          </Card>

          <Card style={{gap: theme.spacing.sm}}>
            <Text variant="overline" tone="muted">
              {t('devMenu.errorSection')}
            </Text>
            <AppErrorBoundary
              onError={err => {
                crashReporter.captureException(err, {source: 'dev-menu'});
                setEvents(telemetryBuffer.getRecentEvents());
              }}>
              <CrashProbe shouldThrow={throwCrash} />
              <Button
                label={t('devMenu.triggerError')}
                variant="danger"
                onPress={() => setThrowCrash(true)}
                fullWidth
                testID="dev-trigger-crash-btn"
              />
            </AppErrorBoundary>
          </Card>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
