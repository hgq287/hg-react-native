import React, {useRef} from 'react';
import {
  Animated,
  GestureResponderEvent,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';

import {motionSprings} from './motionTokens';
import {useReducedMotion} from './useReducedMotion';

export type ScalePressableProps = Omit<PressableProps, 'style'> & {
  children?: React.ReactNode;
  scaleTo?: number;
  pressedOpacity?: number;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
};

// Styles that place the pressable inside its parent. They stay on the outer
// Pressable so flex, margins, and alignment keep working as callers expect.
const OUTER_LAYOUT_KEYS = new Set<string>([
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'alignSelf',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'marginStart',
  'marginEnd',
  'position',
  'top',
  'right',
  'bottom',
  'left',
  'start',
  'end',
  'zIndex',
]);

export function splitScalePressableStyle(style: StyleProp<ViewStyle>): {
  outer: ViewStyle;
  inner: ViewStyle;
} {
  const flat = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(flat)) {
    if (value === undefined) {
      continue;
    }
    if (OUTER_LAYOUT_KEYS.has(key)) {
      outer[key] = value;
    } else {
      inner[key] = value;
    }
  }
  // When the outer pressable grows, the inner surface should fill it too.
  if (outer.flex !== undefined || outer.flexGrow !== undefined) {
    if (inner.flex === undefined && inner.flexGrow === undefined) {
      inner.flexGrow = 1;
    }
  }
  return {outer: outer as ViewStyle, inner: inner as ViewStyle};
}

// Pressable with a tactile spring scale-down and a light opacity dim.
// The visual and child layout styles (flexDirection, alignItems,
// justifyContent, gap, padding, size, background, border) go on the inner
// Animated.View, which directly wraps the children. This keeps rows
// horizontal and scales the whole styled surface on press.
export function ScalePressable({
  children,
  scaleTo = 0.97,
  pressedOpacity = 0.9,
  style,
  containerStyle,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: ScalePressableProps) {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const {outer, inner} = splitScalePressableStyle(style);

  const animateTo = (pressed: boolean) => {
    if (reducedMotion || disabled) {
      return;
    }
    Animated.parallel([
      Animated.spring(scale, {
        toValue: pressed ? scaleTo : 1,
        ...motionSprings.press,
      }),
      Animated.spring(opacity, {
        toValue: pressed ? pressedOpacity : 1,
        ...motionSprings.press,
      }),
    ]).start();
  };

  const handlePressIn = (event: GestureResponderEvent) => {
    animateTo(true);
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    animateTo(false);
    onPressOut?.(event);
  };

  return (
    <Pressable
      {...rest}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={outer}>
      <Animated.View
        style={[inner, containerStyle, {opacity, transform: [{scale}]}]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
