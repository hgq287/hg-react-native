import React from 'react';
import {Image, StatusBar, StyleSheet, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Defs, LinearGradient, Rect, Stop} from 'react-native-svg';

import type {AuthStackParamList} from '@navigation/types';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  BrandMark,
  Button,
  FadeInView,
  Icon,
  Text,
  useTopBannerVisible,
} from '@shared/ui';

const backdropImage = require('@assets/images/unsplash-backgound.png');

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({navigation}: Props) {
  const {theme, isDark} = useTheme();
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const topBannerVisible = useTopBannerVisible();

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle={
          topBannerVisible
            ? isDark
              ? 'light-content'
              : 'dark-content'
            : 'light-content'
        }
      />
      <Image
        source={backdropImage}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="welcomeScrim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#0C0E12" stopOpacity="0.86" />
            <Stop offset="48%" stopColor="#12141A" stopOpacity="0.54" />
            <Stop offset="100%" stopColor="#0C0E12" stopOpacity="0.92" />
          </LinearGradient>
        </Defs>
        <Rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="url(#welcomeScrim)"
        />
      </Svg>

      <View style={styles.layout}>
        <View
          style={[
            styles.topArea,
            {
              paddingTop:
                (topBannerVisible ? 0 : insets.top) + theme.spacing.lg,
              paddingHorizontal: theme.spacing.xl,
            },
          ]}>
          <FadeInView style={styles.brandRow} offsetY={-8}>
            <BrandMark size={48} ringColor="rgba(255, 255, 255, 0.2)" />
            <View style={styles.brandMeta}>
              <Text variant="heading" tone="onDark">
                HG Starter
              </Text>
              <Text variant="caption" tone="onDarkMuted">
                React Native Template
              </Text>
            </View>
          </FadeInView>

          <FadeInView
            delay={80}
            style={[styles.chipRow, {marginTop: theme.spacing.xl}]}>
            <View style={styles.glassChip}>
              <Icon name="shield" size={13} color={theme.colors.onDark} />
              <Text variant="caption" tone="onDark">
                Auth & Token Refresh
              </Text>
            </View>
            <View style={styles.glassChip}>
              <Icon name="sparkles" size={13} color={theme.colors.onDark} />
              <Text variant="caption" tone="onDark">
                Light & Dark
              </Text>
            </View>
          </FadeInView>
        </View>

        <FadeInView
          delay={140}
          offsetY={28}
          duration={460}
          style={[
            styles.bottomSheet,
            {
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radii.xxl,
              borderTopRightRadius: theme.radii.xxl,
              paddingHorizontal: theme.spacing.xl,
              paddingTop: theme.spacing.md,
              paddingBottom:
                Math.max(insets.bottom, theme.spacing.lg) + theme.spacing.md,
              gap: theme.spacing.md,
            },
            theme.shadows.elevated,
          ]}>
          <View
            style={[
              styles.sheetHandle,
              {backgroundColor: theme.colors.borderStrong},
            ]}
          />

          <View style={{gap: theme.spacing.xs}}>
            <Text variant="display">{t('welcome.title')}</Text>
            <Text variant="subtitle" tone="secondary">
              {t('welcome.subtitle')}
            </Text>
          </View>

          <View
            style={[
              styles.actions,
              {gap: theme.spacing.sm, marginTop: theme.spacing.xs},
            ]}>
            <Button
              label={t('welcome.signIn')}
              onPress={() => navigation.navigate('SignIn')}
              size="lg"
              fullWidth
              testID="welcome-signin-btn"
            />
            <Button
              label={t('welcome.createAccount')}
              onPress={() => navigation.navigate('SignUp')}
              variant="outline"
              size="lg"
              fullWidth
              testID="welcome-signup-btn"
            />
          </View>
        </FadeInView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0C0E12',
  },
  layout: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topArea: {
    alignItems: 'flex-start',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandMeta: {
    gap: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  glassChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  bottomSheet: {
    width: '100%',
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  actions: {
    width: '100%',
  },
});
