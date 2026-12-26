import React, {useEffect, useState} from 'react';
import {Image, StyleSheet, Switch, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {useContainer} from '@app/ContainerContext';
import {isAppError} from '@core/errors/appError';
import type {BiometryLabel} from '@core/security/biometricLock';
import {useAuthActions} from '@features/auth';
import type {ProfileStackParamList} from '@navigation/types';
import {setBiometricLockPreference} from '@redux/slices/preferencesSlice';
import {
  selectPreferences,
  selectSessionUser,
  useAppDispatch,
  useAppSelector,
} from '@redux/store';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  animateNextLayout,
  Button,
  Card,
  ConfirmDialog,
  ErrorBanner,
  FadeInView,
  Icon,
  ScalePressable,
  Screen,
  SegmentedControl,
  Text,
  TextInput,
  useReducedMotion,
  useToast,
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
  const toast = useToast();
  const dispatch = useAppDispatch();
  const {biometricLock, settingsRepo} = useContainer();
  const sessionUser = useAppSelector(selectSessionUser);
  const {biometricLockEnabled} = useAppSelector(selectPreferences);
  const {signOut, deleteAccount} = useAuthActions();
  const {profile, isFetching, error, refetch, updateProfile, isUpdating} =
    useProfile();
  const reducedMotion = useReducedMotion();

  const [editing, setEditing] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [biometryType, setBiometryType] = useState<BiometryLabel>(null);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    let mounted = true;
    biometricLock.getBiometryType().then(type => {
      if (mounted) {
        setBiometryType(type);
      }
    });
    return () => {
      mounted = false;
    };
  }, [biometricLock]);

  const shownName =
    profile?.displayName ??
    sessionUser?.displayName ??
    sessionUser?.email ??
    '';
  const shownEmail = profile?.email ?? sessionUser?.email ?? '';
  const shownBio = profile?.bio ?? '';
  const initials = getInitials(shownName || shownEmail);

  const setEditingAnimated = (next: boolean) => {
    animateNextLayout(reducedMotion);
    setEditing(next);
  };

  const openEdit = () => {
    setDisplayName(shownName);
    setBio(shownBio);
    setEditingAnimated(true);
  };

  const handleSave = async () => {
    await updateProfile({
      displayName: displayName.trim() || shownName,
      bio: bio.trim(),
    });
    setEditingAnimated(false);
  };

  const handleToggleBiometric = (next: boolean) => {
    if (next && !biometryType) {
      toast.show({
        message: t('profile.biometricUnavailableToast'),
        tone: 'warning',
      });
      return;
    }
    settingsRepo.setBiometricLockEnabled(next);
    dispatch(setBiometricLockPreference(next));
    toast.show({
      message: next
        ? t('profile.biometricEnabledToast')
        : t('profile.biometricDisabledToast'),
      tone: 'success',
    });
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      setDeleteConfirmOpen(false);
      toast.show({
        message: t('profile.deleteAccountSuccess'),
        tone: 'success',
      });
    } catch (err) {
      setDeleteConfirmOpen(false);
      toast.show({
        message: isAppError(err) ? err.message : t('common.unexpectedError'),
        tone: 'danger',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Screen
      scroll
      keyboardAware
      refreshing={isFetching}
      onRefresh={() => {
        refetch();
      }}>
      <View style={{gap: theme.spacing.lg, paddingBottom: theme.spacing.xl}}>
        <FadeInView offsetY={8} style={styles.headerRow}>
          <Text variant="title">{t('profile.title')}</Text>
          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel={t('profile.editProfile')}
            onPress={editing ? () => setEditingAnimated(false) : openEdit}
            testID="profile-edit-btn"
            style={[
              styles.editPill,
              {
                backgroundColor: theme.colors.surface,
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
          </ScalePressable>
        </FadeInView>

        {error ? (
          <ErrorBanner
            message={
              isAppError(error) ? error.message : t('common.unexpectedError')
            }
            onRetry={refetch}
            retryLabel={t('common.retry')}
          />
        ) : null}

        <FadeInView delay={55} offsetY={12}>
          <Card elevated>
            <View style={[styles.hero, {gap: theme.spacing.sm}]}>
              {profile?.avatarUrl ? (
                <Image
                  source={{uri: profile.avatarUrl}}
                  style={[
                    styles.avatar,
                    {borderColor: theme.colors.primaryTint},
                  ]}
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
        </FadeInView>

        <FadeInView delay={110} offsetY={12}>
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

            <View
              style={[
                styles.biometricRow,
                {
                  borderTopColor: theme.colors.border,
                  paddingTop: theme.spacing.sm,
                },
              ]}>
              <View
                style={[styles.rowLeft, styles.flex1, {gap: theme.spacing.sm}]}>
                <View
                  style={[
                    styles.rowIcon,
                    {
                      backgroundColor: theme.colors.primaryTint,
                      borderRadius: theme.radii.sm,
                    },
                  ]}>
                  <Icon name="lock" size={18} color={theme.colors.primary} />
                </View>
                <View style={styles.flex1}>
                  <Text variant="bodyMedium">{t('profile.biometricLock')}</Text>
                  <Text variant="caption" tone="muted">
                    {biometryType
                      ? t('profile.biometricAvailable', {type: biometryType})
                      : t('profile.biometricUnavailable')}
                  </Text>
                </View>
              </View>
              <Switch
                testID="biometric-lock-switch"
                value={biometricLockEnabled}
                onValueChange={handleToggleBiometric}
                trackColor={{
                  false: theme.colors.borderStrong,
                  true: theme.colors.primary,
                }}
              />
            </View>
          </Card>
        </FadeInView>

        <FadeInView delay={165} offsetY={12}>
          <Card padded={false}>
            <ScalePressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Settings')}
              testID="open-settings-row"
              style={[
                styles.rowItem,
                {
                  padding: theme.spacing.md,
                  borderBottomColor: theme.colors.border,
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
                  <Icon
                    name="settings"
                    size={18}
                    color={theme.colors.primary}
                  />
                </View>
                <Text variant="bodyMedium">{t('profile.settings')}</Text>
              </View>
              <Icon
                name="chevron-right"
                size={18}
                color={theme.colors.textMuted}
              />
            </ScalePressable>

            <ScalePressable
              accessibilityRole="button"
              onPress={() => setSignOutConfirmOpen(true)}
              testID="signout-row"
              style={[
                styles.rowItem,
                {
                  padding: theme.spacing.md,
                  borderBottomColor: theme.colors.border,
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
              <Icon
                name="chevron-right"
                size={18}
                color={theme.colors.danger}
              />
            </ScalePressable>

            <ScalePressable
              accessibilityRole="button"
              onPress={() => setDeleteConfirmOpen(true)}
              testID="delete-account-row"
              style={[
                styles.rowItemLast,
                {
                  padding: theme.spacing.md,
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
                  <Icon name="trash" size={18} color={theme.colors.danger} />
                </View>
                <Text variant="bodyMedium" tone="danger">
                  {t('profile.deleteAccount')}
                </Text>
              </View>
              <Icon
                name="chevron-right"
                size={18}
                color={theme.colors.danger}
              />
            </ScalePressable>
          </Card>
        </FadeInView>
      </View>

      <ConfirmDialog
        visible={signOutConfirmOpen}
        title={t('profile.signOutConfirmTitle')}
        message={t('profile.signOutConfirmMessage')}
        confirmLabel={t('profile.signOut')}
        cancelLabel={t('common.cancel')}
        destructive
        icon="log-out"
        onCancel={() => setSignOutConfirmOpen(false)}
        onConfirm={() => {
          setSignOutConfirmOpen(false);
          signOut();
        }}
        testID="signout-confirm-dialog"
      />

      <ConfirmDialog
        visible={deleteConfirmOpen}
        title={t('profile.deleteAccountConfirmTitle')}
        message={t('profile.deleteAccountConfirmMessage')}
        confirmLabel={t('profile.deleteAccount')}
        cancelLabel={t('common.cancel')}
        destructive
        loading={isDeleting}
        icon="trash"
        onCancel={() => {
          if (!isDeleting) {
            setDeleteConfirmOpen(false);
          }
        }}
        onConfirm={handleDeleteAccount}
        testID="delete-account-confirm-dialog"
      />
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
  biometricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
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
  flex1: {
    flex: 1,
  },
  rowIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
