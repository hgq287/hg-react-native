import React, {useEffect, useRef} from 'react';
import {
  Animated,
  DimensionValue,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import {useTheme} from '@shared/theme';
import {useReducedMotion} from './useReducedMotion';

export type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: ViewStyle;
  testID?: string;
};

export function Skeleton({
  width = '100%',
  height = 14,
  radius,
  style,
  testID,
}: SkeletonProps) {
  const {theme} = useTheme();
  const reducedMotion = useReducedMotion();
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    if (reducedMotion) {
      pulse.setValue(0.7);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 720,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 720,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  return (
    <Animated.View
      testID={testID}
      style={[
        {
          width,
          height,
          borderRadius: radius ?? theme.radii.sm,
          backgroundColor: theme.colors.surfacePressed,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

export function SkeletonCard({testID}: {testID?: string}) {
  const {theme} = useTheme();
  return (
    <View
      testID={testID ?? 'skeleton-card'}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
          gap: theme.spacing.sm,
        },
      ]}>
      <Skeleton width={40} height={40} radius={20} />
      <View style={[styles.lines, {gap: theme.spacing.xs}]}>
        <Skeleton width="70%" height={14} />
        <Skeleton width="45%" height={12} />
      </View>
    </View>
  );
}

export function SkeletonList({
  count = 4,
  testID = 'skeleton-list',
}: {
  count?: number;
  testID?: string;
}) {
  const {theme} = useTheme();
  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      style={{
        paddingHorizontal: theme.spacing.lg,
        paddingTop: theme.spacing.md,
        gap: theme.spacing.sm,
      }}>
      {Array.from({length: count}).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  lines: {
    flex: 1,
  },
});
