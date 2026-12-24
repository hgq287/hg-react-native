import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  FlatList,
  FlatListProps,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  RefreshControl,
  ScrollView,
  ScrollViewProps,
  StyleSheet,
  View,
} from 'react-native';
import Svg, {Circle} from 'react-native-svg';

import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {Text} from '../Text';
import {motionDurations, motionEasing, motionSprings} from './motionTokens';
import {useReducedMotion} from './useReducedMotion';

export const PULL_THRESHOLD = 72;
const SLOT_HEIGHT = 76;
const RING_SIZE = 40;
const STROKE = 2.5;
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type RefreshProps = {
  refreshing: boolean;
  onRefresh: () => void;
  refreshTestID?: string;
};

export type PullToRefreshIndicatorProps = {
  pull: Animated.Value;
  refreshing: boolean;
  ready: boolean;
  testID?: string;
};

// Themed SVG indicator: a progress arc fills around a small ring as the user
// pulls, then spins while refreshing.
export function PullToRefreshIndicator({
  pull,
  refreshing,
  ready,
  testID = 'pull-to-refresh-indicator',
}: PullToRefreshIndicatorProps) {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const reducedMotion = useReducedMotion();
  const spin = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!refreshing || reducedMotion) {
      spin.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 900,
        easing: motionEasing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [refreshing, reducedMotion, spin]);

  useEffect(() => {
    if (!ready || refreshing || reducedMotion) {
      return;
    }
    Animated.sequence([
      Animated.timing(pop, {
        toValue: 1.08,
        duration: motionDurations.fast,
        easing: motionEasing.standard,
        useNativeDriver: true,
      }),
      Animated.spring(pop, {toValue: 1, ...motionSprings.settle}),
    ]).start();
  }, [ready, refreshing, reducedMotion, pop]);

  const progress = pull.interpolate({
    inputRange: [-PULL_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const opacity = refreshing
    ? 1
    : pull.interpolate({
        inputRange: [-24, -4, 0],
        outputRange: [1, 0, 0],
        extrapolate: 'clamp',
      });
  const scaleIn = pull.interpolate({
    inputRange: [-PULL_THRESHOLD, 0],
    outputRange: [1, 0.7],
    extrapolate: 'clamp',
  });
  const dashOffset = refreshing
    ? CIRCUMFERENCE * 0.25
    : progress.interpolate({
        inputRange: [0, 1],
        outputRange: [CIRCUMFERENCE, 0],
      });
  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const label = refreshing
    ? t('common.refreshing')
    : ready
      ? t('common.releaseToRefresh')
      : t('common.pullToRefresh');

  return (
    <Animated.View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[styles.slot, {opacity}]}>
      <Animated.View
        style={{
          transform: [
            {scale: refreshing ? 1 : scaleIn},
            {scale: pop},
            {rotate},
          ],
        }}>
        <Svg width={RING_SIZE} height={RING_SIZE}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            stroke={theme.colors.border}
            strokeWidth={STROKE}
            fill={theme.colors.primaryTint}
          />
          <AnimatedCircle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            stroke={theme.colors.primary}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
          />
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={4}
            fill={theme.colors.primary}
          />
        </Svg>
      </Animated.View>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </Animated.View>
  );
}

// Tracks pull distance on iOS and exposes the custom indicator slot.
export function usePullToRefresh({refreshing}: {refreshing: boolean}) {
  const pull = useRef(new Animated.Value(0)).current;
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  const custom = Platform.OS === 'ios';

  const onScroll = React.useMemo(
    () =>
      Animated.event([{nativeEvent: {contentOffset: {y: pull}}}], {
        useNativeDriver: false,
        listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
          const next = event.nativeEvent.contentOffset.y <= -PULL_THRESHOLD;
          if (next !== readyRef.current) {
            readyRef.current = next;
            setReady(next);
          }
        },
      }),
    [pull],
  );

  useEffect(() => {
    if (!refreshing) {
      readyRef.current = false;
      setReady(false);
    }
  }, [refreshing]);

  return {pull, ready, custom, onScroll};
}

function useRefreshControl({
  refreshing,
  onRefresh,
  refreshTestID,
  custom,
}: RefreshProps & {custom: boolean}) {
  const {theme} = useTheme();
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      testID={refreshTestID}
      tintColor={custom ? 'transparent' : theme.colors.primary}
      colors={[theme.colors.primary]}
      progressBackgroundColor={theme.colors.surface}
    />
  );
}

export type RefreshableFlatListProps<T> = FlatListProps<T> & RefreshProps;

export function RefreshableFlatList<T>({
  refreshing,
  onRefresh,
  refreshTestID,
  ListHeaderComponent,
  onScroll,
  ...rest
}: RefreshableFlatListProps<T>) {
  const state = usePullToRefresh({refreshing});
  const refreshControl = useRefreshControl({
    refreshing,
    onRefresh,
    refreshTestID,
    custom: state.custom,
  });

  const header = state.custom ? (
    <View>
      <View style={styles.hiddenSlot} pointerEvents="none">
        <PullToRefreshIndicator
          pull={state.pull}
          refreshing={refreshing}
          ready={state.ready}
        />
      </View>
      {typeof ListHeaderComponent === 'function' ? (
        <ListHeaderComponent />
      ) : (
        ListHeaderComponent
      )}
    </View>
  ) : (
    ListHeaderComponent
  );

  return (
    <FlatList
      {...rest}
      ListHeaderComponent={header}
      refreshControl={refreshControl}
      onScroll={state.custom ? state.onScroll : onScroll}
      scrollEventThrottle={16}
      bounces
    />
  );
}

export type RefreshableScrollViewProps = ScrollViewProps &
  RefreshProps & {children?: React.ReactNode};

export function RefreshableScrollView({
  refreshing,
  onRefresh,
  refreshTestID,
  children,
  onScroll,
  ...rest
}: RefreshableScrollViewProps) {
  const state = usePullToRefresh({refreshing});
  const refreshControl = useRefreshControl({
    refreshing,
    onRefresh,
    refreshTestID,
    custom: state.custom,
  });

  return (
    <ScrollView
      {...rest}
      refreshControl={refreshControl}
      onScroll={state.custom ? state.onScroll : onScroll}
      scrollEventThrottle={16}
      bounces>
      {state.custom ? (
        <View style={styles.hiddenSlot} pointerEvents="none">
          <PullToRefreshIndicator
            pull={state.pull}
            refreshing={refreshing}
            ready={state.ready}
          />
        </View>
      ) : null}
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hiddenSlot: {
    height: SLOT_HEIGHT,
    marginTop: -SLOT_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slot: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
