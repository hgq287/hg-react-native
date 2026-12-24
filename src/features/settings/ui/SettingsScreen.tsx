import React from 'react';
import {StyleSheet, View} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Badge,
  Card,
  FadeInView,
  HeaderBar,
  Icon,
  Screen,
  Text,
} from '@shared/ui';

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
  const {config} = useContainer();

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
            <InfoRow label={t('settings.appVersion')} value="1.0.0" last />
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
              value={onOff(config.features.enableCrashReporting)}
              badgeTone={
                config.features.enableCrashReporting ? 'success' : 'neutral'
              }
            />
            <InfoRow
              label={t('settings.mockBanner')}
              value={onOff(config.features.enableMockBanner)}
              badgeTone={
                config.features.enableMockBanner ? 'success' : 'neutral'
              }
            />
            <InfoRow
              label={t('settings.forgotPassword')}
              value={onOff(config.features.enableForgotPassword)}
              badgeTone={
                config.features.enableForgotPassword ? 'success' : 'neutral'
              }
              last
            />
          </Card>
        </FadeInView>
      </View>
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
});
