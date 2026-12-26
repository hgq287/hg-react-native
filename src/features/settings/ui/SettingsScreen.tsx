import React, {useEffect, useRef, useState} from 'react';
import {Modal, Pressable, StyleSheet, View} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import type {PushPermissionStatus} from '@core/notifications';
import {APP_VERSION} from '@core/remoteConfig';
import {OnboardingScreen} from '@features/onboarding';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Badge,
  Button,
  Card,
  FadeInView,
  HeaderBar,
  Icon,
  ScalePressable,
  Screen,
  Text,
  useToast,
} from '@shared/ui';
import {DevMenuModal} from './DevMenuModal';

const DEV_MENU_TAPS_REQUIRED = 5;
const DEV_MENU_TAP_WINDOW_MS = 3000;

function InfoRow({
  label,
  value,
  badgeTone,
  last = false,
}: {
  label: string;
  value: string;
  badgeTone?: 'accent' | 'neutral' | 'success';
  last?: boolean;
}) {
  const {theme} = useTheme();
  return (
    <View
      style={[
        styles.infoRow,
        !last && styles.infoRowDivider,
        {
          paddingVertical: theme.spacing.sm + 2,
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <Text variant="body" tone="secondary">
        {label}
      </Text>
      {badgeTone ? (
        <Badge label={value} tone={badgeTone} />
      ) : (
        <Text
          variant="bodyMedium"
          tone="primary"
          numberOfLines={1}
          style={styles.val}>
          {value}
        </Text>
      )}
    </View>
  );
}

export function SettingsScreen() {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const toast = useToast();
  const {config, remoteConfig, pushAdapter, pushRegistration} = useContainer();

  const [flags, setFlags] = useState(() =>
    remoteConfig.getEffectiveFlags(config.features),
  );
  const [pushStatus, setPushStatus] =
    useState<PushPermissionStatus>('undetermined');
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [enablingPush, setEnablingPush] = useState(false);
  const [devMenuOpen, setDevMenuOpen] = useState(false);
  const [onboardingModalOpen, setOnboardingModalOpen] = useState(false);

  const tapCountRef = useRef(0);
  const lastTapRef = useRef(0);

  useEffect(() => {
    setFlags(remoteConfig.getEffectiveFlags(config.features));
    return remoteConfig.subscribe(() => {
      setFlags(remoteConfig.getEffectiveFlags(config.features));
    });
  }, [remoteConfig, config.features]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      pushAdapter.getPermissionStatus(),
      pushAdapter.getToken(),
    ]).then(([status, token]) => {
      if (mounted) {
        setPushStatus(status);
        setPushToken(token);
      }
    });
    return () => {
      mounted = false;
    };
  }, [pushAdapter]);

  const handleEnablePush = async () => {
    setEnablingPush(true);
    try {
      const nextStatus = await pushAdapter.requestPermission();
      setPushStatus(nextStatus);
      if (nextStatus === 'granted') {
        const token =
          (await pushRegistration.registerDevice()) ??
          (await pushAdapter.getToken());
        setPushToken(token);
        toast.show({message: t('settings.pushEnabledToast'), tone: 'success'});
      }
    } finally {
      setEnablingPush(false);
    }
  };

  const handleVersionTap = () => {
    const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
    if (!isDev) {
      return;
    }
    const now = Date.now();
    if (now - lastTapRef.current > DEV_MENU_TAP_WINDOW_MS) {
      tapCountRef.current = 0;
    }
    lastTapRef.current = now;
    tapCountRef.current += 1;

    if (tapCountRef.current >= DEV_MENU_TAPS_REQUIRED) {
      tapCountRef.current = 0;
      setDevMenuOpen(true);
      return;
    }

    if (tapCountRef.current >= 3) {
      const remaining = DEV_MENU_TAPS_REQUIRED - tapCountRef.current;
      toast.show({
        message: t('settings.devMenuHint', {count: remaining}),
        tone: 'info',
        duration: 1800,
      });
    }
  };

  const onOff = (flag: boolean) =>
    flag ? t('settings.enabled') : t('settings.disabled');

  return (
    <Screen scroll padded={false} edges={['left', 'right']}>
      <HeaderBar title={t('settings.title')} showBack />
      <View
        style={{
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.lg,
          gap: theme.spacing.lg,
        }}>
        <FadeInView offsetY={12}>
          <Card>
            <View
              style={[
                styles.sectionHeader,
                {gap: theme.spacing.xs, marginBottom: theme.spacing.xs},
              ]}>
              <View
                style={[
                  styles.sectionIcon,
                  {
                    backgroundColor: theme.colors.primaryTint,
                    borderRadius: theme.radii.sm,
                  },
                ]}>
                <Icon name="shield" size={16} color={theme.colors.primary} />
              </View>
              <Text variant="overline" tone="muted">
                {t('settings.environmentSection')}
              </Text>
            </View>
            <InfoRow
              label={t('settings.appEnv')}
              value={config.appEnv}
              badgeTone="accent"
            />
            <InfoRow label={t('settings.apiUrl')} value={config.apiUrl} />
            <Pressable
              accessibilityRole="button"
              testID="app-version-row"
              onPress={handleVersionTap}>
              <InfoRow
                label={t('settings.appVersion')}
                value={APP_VERSION}
                last
              />
            </Pressable>
          </Card>
        </FadeInView>

        <FadeInView delay={55} offsetY={12}>
          <Card>
            <View
              style={[
                styles.sectionHeader,
                {gap: theme.spacing.xs, marginBottom: theme.spacing.xs},
              ]}>
              <View
                style={[
                  styles.sectionIcon,
                  {
                    backgroundColor: theme.colors.primaryTint,
                    borderRadius: theme.radii.sm,
                  },
                ]}>
                <Icon name="sparkles" size={16} color={theme.colors.primary} />
              </View>
              <Text variant="overline" tone="muted">
                {t('settings.featureFlagsSection')}
              </Text>
            </View>
            <InfoRow
              label={t('settings.crashReporting')}
              value={onOff(flags.enableCrashReporting)}
              badgeTone={flags.enableCrashReporting ? 'success' : 'neutral'}
            />
            <InfoRow
              label={t('settings.mockBanner')}
              value={onOff(flags.enableMockBanner)}
              badgeTone={flags.enableMockBanner ? 'success' : 'neutral'}
            />
            <InfoRow
              label={t('settings.forgotPassword')}
              value={onOff(flags.enableForgotPassword)}
              badgeTone={flags.enableForgotPassword ? 'success' : 'neutral'}
              last
            />
          </Card>
        </FadeInView>

        <FadeInView delay={110} offsetY={12}>
          <Card style={{gap: theme.spacing.xs}}>
            <View
              style={[
                styles.sectionHeader,
                {gap: theme.spacing.xs, marginBottom: theme.spacing.xs},
              ]}>
              <View
                style={[
                  styles.sectionIcon,
                  {
                    backgroundColor: theme.colors.primaryTint,
                    borderRadius: theme.radii.sm,
                  },
                ]}>
                <Icon name="bell" size={16} color={theme.colors.primary} />
              </View>
              <Text variant="overline" tone="muted">
                {t('settings.pushSection')}
              </Text>
            </View>
            <InfoRow
              label={t('settings.pushPermission')}
              value={pushStatus}
              badgeTone={pushStatus === 'granted' ? 'success' : 'neutral'}
            />
            <InfoRow
              label={t('settings.pushToken')}
              value={pushToken ?? t('settings.pushNotRegistered')}
              last
            />
            {pushStatus !== 'granted' ? (
              <View style={{marginTop: theme.spacing.xs}}>
                <Button
                  label={t('settings.pushEnableCta')}
                  variant="secondary"
                  loading={enablingPush}
                  onPress={handleEnablePush}
                  fullWidth
                  testID="enable-push-btn"
                />
              </View>
            ) : null}
          </Card>
        </FadeInView>

        <FadeInView delay={150} offsetY={12}>
          <Card padded={false}>
            <ScalePressable
              accessibilityRole="button"
              testID="replay-onboarding-row"
              onPress={() => setOnboardingModalOpen(true)}
              style={[styles.actionRow, {padding: theme.spacing.md}]}>
              <View style={[styles.sectionHeader, {gap: theme.spacing.sm}]}>
                <View
                  style={[
                    styles.sectionIcon,
                    {
                      backgroundColor: theme.colors.primaryTint,
                      borderRadius: theme.radii.sm,
                    },
                  ]}>
                  <Icon name="info" size={16} color={theme.colors.primary} />
                </View>
                <Text variant="bodyMedium">
                  {t('settings.replayOnboarding')}
                </Text>
              </View>
              <Icon
                name="chevron-right"
                size={18}
                color={theme.colors.textMuted}
              />
            </ScalePressable>
          </Card>
        </FadeInView>
      </View>

      {typeof __DEV__ !== 'undefined' && __DEV__ ? (
        <DevMenuModal
          visible={devMenuOpen}
          onClose={() => setDevMenuOpen(false)}
          onReplayOnboarding={() => setOnboardingModalOpen(true)}
        />
      ) : null}

      <Modal
        visible={onboardingModalOpen}
        animationType="slide"
        onRequestClose={() => setOnboardingModalOpen(false)}>
        <OnboardingScreen onComplete={() => setOnboardingModalOpen(false)} />
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoRowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  val: {
    maxWidth: '60%',
    textAlign: 'right',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
