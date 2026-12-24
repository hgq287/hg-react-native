import React, {useEffect, useRef} from 'react';
import {Animated, StyleProp, ViewStyle} from 'react-native';

import {motionDurations, motionEasing} from './motionTokens';
import {useReducedMotion} from './useReducedMotion';

export type FadeInViewProps = {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  offsetY?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

// Gentle entrance: fades in while settling up from offsetY pixels.
export function FadeInView({
  children,
  delay = 0,
  duration = motionDurations.slow,
  offsetY = 10,
  style,
  testID,
}: FadeInViewProps) {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: motionEasing.editorial,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [delay, duration, progress, reducedMotion]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [offsetY, 0],
  });

  return (
    <Animated.View
      testID={testID}
      style={[style, {opacity: progress, transform: [{translateY}]}]}>
      {children}
    </Animated.View>
  );
}
