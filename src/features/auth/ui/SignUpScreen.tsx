import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {Formik} from 'formik';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {isAppError} from '@core/errors/appError';
import type {AuthStackParamList} from '@navigation/types';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Button,
  Card,
  ErrorBanner,
  FadeInView,
  HeaderBar,
  Screen,
  Text,
  TextInput,
} from '@shared/ui';
import {useAuthActions} from '../hooks/useAuthActions';
import {createSignUpSchema, SignUpFormValues} from '../model/authSchemas';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

export function SignUpScreen({navigation}: Props) {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const {signUp} = useAuthActions();
  const [formError, setFormError] = useState<string | null>(null);

  const validationSchema = useMemo(() => createSignUpSchema(t), [t]);

  const handleSubmit = async (
    values: SignUpFormValues,
    {setErrors}: {setErrors: (errors: Record<string, string>) => void},
  ) => {
    setFormError(null);
    try {
      await signUp(values);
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
      <HeaderBar title={t('auth.signUpButton')} showBack />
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
        <FadeInView offsetY={12} style={{gap: theme.spacing.xxs}}>
          <Text variant="title">{t('auth.signUpTitle')}</Text>
          <Text variant="subtitle" tone="secondary">
            {t('auth.signUpSubtitle')}
          </Text>
        </FadeInView>

        {formError ? <ErrorBanner message={formError} /> : null}

        <FadeInView delay={55} offsetY={14}>
          <Card>
            <Formik
              validationSchema={validationSchema}
              initialValues={{displayName: '', email: '', password: ''}}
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
                    label={t('auth.displayNameLabel')}
                    placeholder={t('auth.displayNamePlaceholder')}
                    leadingIcon="user"
                    value={values.displayName}
                    onChangeText={handleChange('displayName')}
                    onBlur={handleBlur('displayName')}
                    error={touched.displayName ? errors.displayName : undefined}
                  />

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
                  />

                  <Button
                    label={t('auth.signUpButton')}
                    onPress={() => submitForm()}
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    size="lg"
                    fullWidth
                  />
                </View>
              )}
            </Formik>
          </Card>
        </FadeInView>

        <FadeInView
          delay={110}
          style={[styles.footerRow, {gap: theme.spacing.xxs + 2}]}>
          <Text variant="body" tone="muted">
            {t('auth.hasAccountPrompt')}
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => navigation.navigate('SignIn')}
            hitSlop={8}
            style={styles.footerLink}
            testID="signup-signin-link">
            <Text variant="bodyMedium" tone="accent">
              {t('auth.signInButton')}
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
});
