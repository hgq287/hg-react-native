import React from 'react';
import {StyleSheet, View} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Card,
  HeaderBar,
  Icon,
  Screen,
  SegmentedControl,
  Text,
} from '@shared/ui';

function InfoRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  const {theme} = useTheme();
  return (
    <View
      style={[
        styles.infoRow,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.colors.border,
        },
        {paddingVertical: theme.spacing.sm},
      ]}>
      <Text variant="body" tone="secondary">
        {label}
      </Text>
      <Text variant="label" tone="primary" numberOfLines={1} style={styles.val}>
        {value}
      </Text>
    </View>
  );
}

export function SettingsScreen() {
  const {theme, mode, setMode} = useTheme();
  const {locale, setLocale, t} = useTranslation();
  const {config} = useContainer();

  const flagLabel = (enabled: boolean) =>
    enabled ? t('settings.enabled') : t('settings.disabled');

  return (
    <Screen scroll padded={false} edges={['left', 'right']}>
      <HeaderBar title={t('settings.title')} showBack />
      <View
        style={{
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.lg,
          gap: theme.spacing.lg,
        }}>
        <Card style={{gap: theme.spacing.md}}>
          <Text variant="overline" tone="muted">
            {t('settings.appearanceSection')}
          </Text>
          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[
              {
                value: 'system',
                label: t('profile.themeSystem'),
                icon: 'monitor',
              },
              {value: 'light', label: t('profile.themeLight'), icon: 'sun'},
              {value: 'dark', label: t('profile.themeDark'), icon: 'moon'},
            ]}
          />
          <SegmentedControl
            value={locale}
            onChange={setLocale}
            options={[
              {value: 'en', label: t('profile.langEn'), icon: 'globe'},
              {value: 'vi', label: t('profile.langVi'), icon: 'globe'},
            ]}
          />
        </Card>

        <Card>
          <View
            style={[
              styles.sectionHeader,
              {gap: theme.spacing.xs, marginBottom: theme.spacing.xs},
            ]}>
            <Icon name="shield" size={16} color={theme.colors.primary} />
            <Text variant="overline" tone="muted">
              {t('settings.environmentSection')}
            </Text>
          </View>
          <InfoRow label={t('settings.appEnv')} value={config.appEnv} />
          <InfoRow label={t('settings.apiUrl')} value={config.apiUrl} />
          <InfoRow label={t('settings.appVersion')} value="1.0.0" last />
        </Card>

        <Card>
          <View
            style={[
              styles.sectionHeader,
              {gap: theme.spacing.xs, marginBottom: theme.spacing.xs},
            ]}>
            <Icon name="sparkles" size={16} color={theme.colors.primary} />
            <Text variant="overline" tone="muted">
              {t('settings.featureFlagsSection')}
            </Text>
          </View>
          <InfoRow
            label={t('settings.crashReporting')}
            value={flagLabel(config.features.enableCrashReporting)}
          />
          <InfoRow
            label={t('settings.mockBanner')}
            value={flagLabel(config.features.enableMockBanner)}
          />
          <InfoRow
            label={t('settings.forgotPassword')}
            value={flagLabel(config.features.enableForgotPassword)}
            last
          />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  val: {
    maxWidth: '60%',
    textAlign: 'right',
  },
});
