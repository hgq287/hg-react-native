import React, {useEffect, useRef} from 'react';
import {Animated, Easing, StatusBar, StyleSheet, View} from 'react-native';

import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {BrandMark, Text} from '@shared/ui';
import {motionEasing, useReducedMotion} from '@shared/ui/motion';

const RING_SIZE = 92;

export default function SplashScreen() {
  const {theme, isDark} = useTheme();
  const {t} = useTranslation();
  const reducedMotion = useReducedMotion();
  const enter = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      enter.setValue(1);
      return;
    }
    Animated.timing(enter, {
      toValue: 1,
      duration: 420,
      easing: motionEasing.editorial,
      useNativeDriver: true,
    }).start();
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1400,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [enter, spin, reducedMotion]);

  const scale = enter.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
  });
  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View
      style={[
        styles.center,
        {backgroundColor: theme.colors.canvas, gap: theme.spacing.md},
      ]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Animated.View
        style={[styles.logoWrap, {opacity: enter, transform: [{scale}]}]}>
        <Animated.View
          style={[
            styles.ring,
            {
              borderColor: theme.colors.border,
              borderTopColor: theme.colors.primary,
              transform: [{rotate}],
            },
          ]}
        />
        <BrandMark
          size={68}
          ringColor={isDark ? 'rgba(255, 255, 255, 0.18)' : undefined}
        />
      </Animated.View>
      <Animated.View style={[styles.caption, {opacity: enter}]}>
        <Text variant="caption" tone="muted">
          {t('bootstrap.loading')}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 2,
  },
  caption: {
    alignItems: 'center',
  },
});
