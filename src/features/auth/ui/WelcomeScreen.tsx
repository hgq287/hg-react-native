import React from 'react';
import {
  Image,
  ImageBackground,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';

import type {AuthStackParamList} from '@navigation/types';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {Button, Text} from '@shared/ui';

const backdropImage = require('@assets/images/unsplash-backgound.png');
const logoImage = require('@assets/images/logo.png');

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({navigation}: Props) {
  const {theme} = useTheme();
  const {t} = useTranslation();

  return (
    <ImageBackground
      source={backdropImage}
      style={styles.background}
      resizeMode="cover">
      <StatusBar barStyle="light-content" />
      <View style={[styles.scrim, {backgroundColor: theme.colors.scrimStrong}]}>
        <SafeAreaView style={styles.safeArea}>
          <View
            style={[
              styles.brandWrap,
              {
                paddingHorizontal: theme.spacing.xl,
                paddingTop: theme.spacing.xxl,
              },
            ]}>
            <View
              style={[
                styles.logoBadge,
                {
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.radii.xl,
                },
                theme.shadows.elevated,
              ]}>
              <Image
                source={logoImage}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
          </View>

          <View
            style={[
              styles.bottomSheet,
              {
                backgroundColor: theme.colors.surface,
                borderTopLeftRadius: theme.radii.xl,
                borderTopRightRadius: theme.radii.xl,
                paddingHorizontal: theme.spacing.xl,
                paddingTop: theme.spacing.xl,
                paddingBottom: theme.spacing.xxl,
                gap: theme.spacing.md,
              },
              theme.shadows.elevated,
            ]}>
            <View style={{gap: theme.spacing.xs}}>
              <Text variant="display">{t('welcome.title')}</Text>
              <Text variant="subtitle" tone="secondary">
                {t('welcome.subtitle')}
              </Text>
            </View>

            <View style={{gap: theme.spacing.sm, marginTop: theme.spacing.xs}}>
              <Button
                label={t('welcome.signIn')}
                onPress={() => navigation.navigate('SignIn')}
                variant="primary"
                size="lg"
                fullWidth
                testID="welcome-signin-btn"
              />
              <Button
                label={t('welcome.createAccount')}
                onPress={() => navigation.navigate('SignUp')}
                variant="secondary"
                size="lg"
                fullWidth
                testID="welcome-signup-btn"
              />
            </View>
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  scrim: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  brandWrap: {
    alignItems: 'flex-start',
  },
  logoBadge: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 48,
    height: 48,
  },
  bottomSheet: {
    width: '100%',
  },
});
