import React, {useState} from 'react';
import {Image, Pressable, StyleSheet, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {isAppError} from '@core/errors/appError';
import {useAuthActions} from '@features/auth';
import type {ProfileStackParamList} from '@navigation/types';
import {selectSessionUser, useAppSelector} from '@redux/store';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Button,
  Card,
  ErrorBanner,
  Icon,
  Screen,
  SegmentedControl,
  Text,
  TextInput,
} from '@shared/ui';
import {useProfile} from '../hooks/useProfile';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Profile'>;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'U';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ProfileScreen({navigation}: Props) {
  const {theme, mode, setMode} = useTheme();
  const {locale, setLocale, t} = useTranslation();
  const sessionUser = useAppSelector(selectSessionUser);
  const {signOut} = useAuthActions();
  const {profile, error, refetch, updateProfile, isUpdating} = useProfile();

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  const shownName =
    profile?.displayName ??
    sessionUser?.displayName ??
    sessionUser?.email ??
    '';
  const shownEmail = profile?.email ?? sessionUser?.email ?? '';
  const shownBio = profile?.bio ?? '';
  const initials = getInitials(shownName || shownEmail);

  const openEdit = () => {
    setDisplayName(shownName);
    setBio(shownBio);
    setEditing(true);
  };

  const handleSave = async () => {
    await updateProfile({
      displayName: displayName.trim() || shownName,
      bio: bio.trim(),
    });
    setEditing(false);
  };

  return (
    <Screen scroll keyboardAware>
      <View style={{gap: theme.spacing.lg, paddingBottom: theme.spacing.xl}}>
        <View style={styles.headerRow}>
          <Text variant="title">{t('profile.title')}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('profile.editProfile')}
            onPress={editing ? () => setEditing(false) : openEdit}
            testID="profile-edit-btn"
            style={({pressed}) => [
              styles.editPill,
              {
                backgroundColor: pressed
                  ? theme.colors.surfaceSubtle
                  : theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.full,
                gap: theme.spacing.xxs,
              },
            ]}>
            <Icon
              name={editing ? 'close' : 'edit'}
              size={15}
              color={theme.colors.primary}
            />
            <Text variant="label" tone="accent">
              {editing ? t('common.cancel') : t('common.edit')}
            </Text>
          </Pressable>
        </View>

        {error ? (
          <ErrorBanner
            message={
              isAppError(error) ? error.message : t('common.unexpectedError')
            }
            onRetry={refetch}
            retryLabel={t('common.retry')}
          />
        ) : null}

        <Card elevated>
          <View style={[styles.hero, {gap: theme.spacing.sm}]}>
            {profile?.avatarUrl ? (
              <Image
                source={{uri: profile.avatarUrl}}
                style={[styles.avatar, {borderColor: theme.colors.primaryTint}]}
              />
            ) : (
              <View
                style={[
                  styles.avatarFallback,
                  {
                    backgroundColor: theme.colors.primaryTint,
                    borderColor: theme.colors.primary,
                  },
                ]}>
                <Text variant="title" tone="accent">
                  {initials}
                </Text>
              </View>
            )}
            <View style={[styles.heroText, {gap: theme.spacing.xxs}]}>
              <Text variant="heading" align="center" testID="profile-name">
                {shownName}
              </Text>
              <Text variant="caption" tone="muted" align="center">
                {shownEmail}
              </Text>
              {shownBio ? (
                <Text
                  variant="body"
                  tone="secondary"
                  align="center"
                  style={{marginTop: theme.spacing.xxs}}>
                  {shownBio}
                </Text>
              ) : null}
            </View>
          </View>

          {editing ? (
            <View
              style={[
                styles.editForm,
                {
                  borderTopColor: theme.colors.border,
                  marginTop: theme.spacing.md,
                  paddingTop: theme.spacing.md,
                  gap: theme.spacing.sm,
                },
              ]}>
              <TextInput
                label={t('profile.displayNameLabel')}
                value={displayName}
                onChangeText={setDisplayName}
                leadingIcon="user"
                testID="profile-name-input"
              />
              <TextInput
                label={t('profile.bioLabel')}
                placeholder={t('profile.bioPlaceholder')}
                value={bio}
                onChangeText={setBio}
                multiline
                testID="profile-bio-input"
              />
              <Button
                label={t('common.save')}
                icon="check"
                onPress={handleSave}
                loading={isUpdating}
                disabled={isUpdating}
                fullWidth
                testID="profile-save-btn"
              />
            </View>
          ) : null}
        </Card>

        <Card style={{gap: theme.spacing.md}}>
          <Text variant="overline" tone="muted">
            {t('profile.preferences')}
          </Text>

          <View style={{gap: theme.spacing.xs}}>
            <Text variant="label" tone="secondary">
              {t('profile.appearance')}
            </Text>
            <SegmentedControl
              value={mode}
              onChange={setMode}
              testIDPrefix="theme-opt"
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
          </View>

          <View style={{gap: theme.spacing.xs}}>
            <Text variant="label" tone="secondary">
              {t('profile.language')}
            </Text>
            <SegmentedControl
              value={locale}
              onChange={setLocale}
              testIDPrefix="lang-opt"
              options={[
                {value: 'en', label: t('profile.langEn'), icon: 'globe'},
                {value: 'vi', label: t('profile.langVi'), icon: 'globe'},
              ]}
            />
          </View>
        </Card>

        <Card padded={false}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Settings')}
            testID="open-settings-row"
            style={({pressed}) => [
              styles.rowItem,
              {
                padding: theme.spacing.md,
                borderBottomColor: theme.colors.border,
                backgroundColor: pressed
                  ? theme.colors.surfaceSubtle
                  : 'transparent',
              },
            ]}>
            <View style={[styles.rowLeft, {gap: theme.spacing.sm}]}>
              <View
                style={[
                  styles.rowIcon,
                  {
                    backgroundColor: theme.colors.primaryTint,
                    borderRadius: theme.radii.sm,
                  },
                ]}>
                <Icon name="settings" size={18} color={theme.colors.primary} />
              </View>
              <Text variant="bodyMedium">{t('profile.settings')}</Text>
            </View>
            <Icon
              name="chevron-right"
              size={18}
              color={theme.colors.textMuted}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={signOut}
            testID="signout-row"
            style={({pressed}) => [
              styles.rowItemLast,
              {
                padding: theme.spacing.md,
                backgroundColor: pressed
                  ? theme.colors.dangerTint
                  : 'transparent',
              },
            ]}>
            <View style={[styles.rowLeft, {gap: theme.spacing.sm}]}>
              <View
                style={[
                  styles.rowIcon,
                  {
                    backgroundColor: theme.colors.dangerTint,
                    borderRadius: theme.radii.sm,
                  },
                ]}>
                <Icon name="log-out" size={18} color={theme.colors.danger} />
              </View>
              <Text variant="bodyMedium" tone="danger">
                {t('profile.signOut')}
              </Text>
            </View>
            <Icon name="chevron-right" size={18} color={theme.colors.danger} />
          </Pressable>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderWidth: StyleSheet.hairlineWidth,
  },
  hero: {
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
  },
  avatarFallback: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: {
    alignItems: 'center',
  },
  editForm: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowItemLast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
