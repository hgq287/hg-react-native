import React, {useRef} from 'react';
import {
  Animated,
  GestureResponderEvent,
  Pressable,
  PressableProps,
  StyleProp,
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

// Pressable with a tactile spring scale-down and a light opacity dim.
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
      style={style}>
      <Animated.View style={[containerStyle, {opacity, transform: [{scale}]}]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
