import React, {useEffect, useRef, useState} from 'react';
import {Animated, Pressable, StyleSheet, View} from 'react-native';

import {useTheme} from '@shared/theme';
import {Icon, IconName} from './icons/Icon';
import {motionSprings, useReducedMotion} from './motion';
import {Text} from './Text';

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  icon?: IconName;
};

type Props<T extends string> = {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  testIDPrefix?: string;
};

const TRACK_PADDING = 4;
const TRACK_GAP = 4;

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  testIDPrefix,
}: Props<T>) {
  const {theme} = useTheme();
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const selectedIndex = Math.max(
    0,
    options.findIndex(option => option.value === value),
  );
  const position = useRef(new Animated.Value(selectedIndex)).current;
  const mounted = useRef(false);

  const count = Math.max(options.length, 1);
  const segmentWidth =
    trackWidth > 0
      ? (trackWidth - TRACK_PADDING * 2 - TRACK_GAP * (count - 1)) / count
      : 0;

  useEffect(() => {
    if (!mounted.current || reducedMotion) {
      mounted.current = true;
      position.setValue(selectedIndex);
      return;
    }
    Animated.spring(position, {
      toValue: selectedIndex,
      ...motionSprings.slide,
    }).start();
  }, [selectedIndex, reducedMotion, position]);

  const translateX = position.interpolate({
    inputRange: [0, Math.max(count - 1, 1)],
    outputRange: [0, Math.max(count - 1, 1) * (segmentWidth + TRACK_GAP)],
  });

  return (
    <View
      onLayout={event => setTrackWidth(event.nativeEvent.layout.width)}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surfaceSubtle,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
        },
      ]}>
      {segmentWidth > 0 ? (
        <Animated.View
          testID="segmented-thumb"
          pointerEvents="none"
          style={[
            styles.thumb,
            theme.isDark && styles.thumbDark,
            {
              width: segmentWidth,
              borderRadius: theme.radii.sm,
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              transform: [{translateX}],
            },
            !theme.isDark && theme.shadows.card,
          ]}
        />
      ) : null}
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{selected}}
            testID={
              testIDPrefix ? `${testIDPrefix}-${option.value}` : undefined
            }
            onPress={() => onChange(option.value)}
            style={[styles.option, {borderRadius: theme.radii.sm}]}>
            {option.icon ? (
              <Icon
                name={option.icon}
                size={15}
                color={selected ? theme.colors.primary : theme.colors.textMuted}
              />
            ) : null}
            <Text
              variant="label"
              tone={selected ? 'primary' : 'muted'}
              numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    padding: TRACK_PADDING,
    gap: TRACK_GAP,
    borderWidth: StyleSheet.hairlineWidth,
  },
  thumb: {
    position: 'absolute',
    top: TRACK_PADDING,
    bottom: TRACK_PADDING,
    left: TRACK_PADDING,
  },
  thumbDark: {
    borderWidth: 1,
  },
  option: {
    flex: 1,
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
});
