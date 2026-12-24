import {Easing} from 'react-native';

export const motionDurations = {
  fast: 160,
  normal: 240,
  slow: 360,
} as const;

export const motionEasing = {
  standard: Easing.out(Easing.cubic),
  editorial: Easing.bezier(0.22, 1, 0.36, 1),
  linear: Easing.linear,
} as const;

export const motionSprings = {
  press: {friction: 7, tension: 220, useNativeDriver: true},
  release: {friction: 6, tension: 180, useNativeDriver: true},
  settle: {friction: 9, tension: 90, useNativeDriver: true},
  sheet: {friction: 11, tension: 70, useNativeDriver: true},
  slide: {friction: 10, tension: 120, useNativeDriver: true},
} as const;

export const motionStagger = 55;
