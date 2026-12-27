import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {Formik} from 'formik';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {useContainer} from '@app/ContainerContext';
import {isAppError} from '@core/errors/appError';
import type {AuthStackParamList} from '@navigation/types';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  BrandMark,
  Button,
  Card,
  ErrorBanner,
  FadeInView,
  HeaderBar,
  Icon,
  Screen,
  Text,
  TextInput,
} from '@shared/ui';
import {useAuthActions} from '../hooks/useAuthActions';
import {createLoginSchema, SignInFormValues} from '../model/authSchemas';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignIn'>;

export function SignInScreen({navigation}: Props) {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const {config} = useContainer();
  const {signIn, lastEmail} = useAuthActions();
  const [formError, setFormError] = useState<string | null>(null);

  const validationSchema = useMemo(() => createLoginSchema(t), [t]);

  const handleSubmit = async (
    values: SignInFormValues,
    {setErrors}: {setErrors: (errors: Record<string, string>) => void},
  ) => {
    setFormError(null);
    try {
      await signIn(values);
    } catch (error) {
      if (isAppError(error)) {
        if (error.fieldErrors) {
          setErrors(error.fieldErrors);
        }
        if (!error.fieldErrors || error.message) {
          setFormError(error.message);
        }
      } else {
        setFormError(t('common.unexpectedError'));
      }
    }
  };

  return (
    <Screen
      scroll
      keyboardAware
      padded={false}
      edges={['left', 'right', 'bottom']}>
      <HeaderBar title={t('auth.signInButton')} showBack />
      <View
        style={[
          styles.body,
          {
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.xl,
            paddingBottom: theme.spacing.xxl,
            gap: theme.spacing.lg,
          },
        ]}>
        <FadeInView
          style={[styles.heroBlock, {gap: theme.spacing.sm}]}
          offsetY={12}>
          <BrandMark
            size={44}
            ringColor={theme.isDark ? 'rgba(255, 255, 255, 0.18)' : undefined}
          />
          <View style={{gap: theme.spacing.xxs}}>
            <Text variant="title">{t('auth.signInTitle')}</Text>
            <Text variant="subtitle" tone="secondary">
              {t('auth.signInSubtitle')}
            </Text>
          </View>
        </FadeInView>

        {config.features.enableMockBanner ? (
          <FadeInView
            delay={55}
            style={[
              styles.hintPill,
              {
                backgroundColor: theme.colors.infoTint,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.md,
                paddingHorizontal: theme.spacing.sm + 2,
                paddingVertical: theme.spacing.sm,
                gap: theme.spacing.xs + 2,
              },
            ]}>
            <Icon name="info" size={16} color={theme.colors.info} />
            <Text variant="caption" tone="secondary" style={styles.flexText}>
              {t('auth.demoHint')}
            </Text>
          </FadeInView>
        ) : null}

        {formError ? (
          <ErrorBanner message={formError} testID="signin-error-banner" />
        ) : null}

        <FadeInView delay={110} offsetY={14}>
          <Card>
            <Formik
              validationSchema={validationSchema}
              initialValues={{email: lastEmail, password: ''}}
              onSubmit={handleSubmit}>
              {({
                handleChange,
                handleBlur,
                handleSubmit: submitForm,
                values,
                errors,
                touched,
                isSubmitting,
              }) => (
                <View style={{gap: theme.spacing.md}}>
                  <TextInput
                    label={t('auth.emailLabel')}
                    placeholder={t('auth.emailPlaceholder')}
                    leadingIcon="mail"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={values.email}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    error={touched.email ? errors.email : undefined}
                    testID="signin-email-input"
                  />

                  <TextInput
                    label={t('auth.passwordLabel')}
                    placeholder={t('auth.passwordPlaceholder')}
                    leadingIcon="lock"
                    secureTextEntry
                    passwordToggle
                    value={values.password}
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    error={touched.password ? errors.password : undefined}
                    testID="signin-password-input"
                  />

                  {config.features.enableForgotPassword ? (
                    <Pressable
                      onPress={() => navigation.navigate('ForgotPassword')}
                      hitSlop={8}
                      style={styles.forgotLink}>
                      <Text variant="label" tone="accent">
                        {t('auth.forgotPassword')}
                      </Text>
                    </Pressable>
                  ) : null}

                  <Button
                    label={t('auth.signInButton')}
                    onPress={() => submitForm()}
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    size="lg"
                    fullWidth
                    testID="signin-submit-btn"
                  />
                </View>
              )}
            </Formik>
          </Card>
        </FadeInView>

        <FadeInView
          delay={165}
          style={[styles.footerRow, {gap: theme.spacing.xxs + 2}]}>
          <Text variant="body" tone="muted">
            {t('auth.noAccountPrompt')}
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => navigation.navigate('SignUp')}
            hitSlop={8}
            style={styles.footerLink}
            testID="signin-create-account-link">
            <Text variant="bodyMedium" tone="accent">
              {t('auth.signUpButton')}
            </Text>
          </Pressable>
        </FadeInView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  heroBlock: {
    alignItems: 'flex-start',
  },
  hintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  flexText: {
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLink: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  forgotLink: {
    alignSelf: 'flex-end',
    minHeight: 44,
    justifyContent: 'center',
  },
});
