import React, {useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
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
  Icon,
  Screen,
  Text,
  TextInput,
} from '@shared/ui';
import {useAuthActions} from '../hooks/useAuthActions';
import {
  createForgotPasswordSchema,
  ForgotPasswordFormValues,
} from '../model/authSchemas';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({navigation}: Props) {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const {forgotPassword} = useAuthActions();
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const validationSchema = useMemo(() => createForgotPasswordSchema(t), [t]);

  const handleSubmit = async (values: ForgotPasswordFormValues) => {
    setFormError(null);
    try {
      await forgotPassword(values.email);
      setSent(true);
    } catch (error) {
      setFormError(
        isAppError(error) ? error.message : t('common.unexpectedError'),
      );
    }
  };

  return (
    <Screen
      scroll
      keyboardAware
      padded={false}
      edges={['left', 'right', 'bottom']}>
      <HeaderBar title={t('auth.forgotTitle')} showBack />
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
          <Text variant="title">{t('auth.forgotTitle')}</Text>
          <Text variant="subtitle" tone="secondary">
            {t('auth.forgotSubtitle')}
          </Text>
        </FadeInView>

        {formError ? <ErrorBanner message={formError} /> : null}

        {sent ? (
          <FadeInView offsetY={12}>
            <Card style={{gap: theme.spacing.md}}>
              <View style={[styles.successRow, {gap: theme.spacing.sm}]}>
                <View
                  style={[
                    styles.iconCircle,
                    {
                      backgroundColor: theme.colors.successTint,
                      borderRadius: theme.radii.full,
                    },
                  ]}>
                  <Icon
                    name="check-circle"
                    size={22}
                    color={theme.colors.success}
                  />
                </View>
                <Text variant="body" style={styles.flexText}>
                  {t('auth.resetSentMessage')}
                </Text>
              </View>
              <Button
                label={t('auth.backToSignIn')}
                onPress={() => navigation.navigate('SignIn')}
                variant="outline"
                fullWidth
              />
            </Card>
          </FadeInView>
        ) : (
          <FadeInView delay={55} offsetY={14}>
            <Card>
              <Formik
                validationSchema={validationSchema}
                initialValues={{email: ''}}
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
                    />
                    <Button
                      label={t('auth.sendResetButton')}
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
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  successRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexText: {
    flex: 1,
  },
});
