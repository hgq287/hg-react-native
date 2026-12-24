import React from 'react';
import {Animated, FlatList, RefreshControl, Text as RNText} from 'react-native';
import {act, fireEvent, render} from '@testing-library/react-native';

import {createSettingsRepository} from '@core/settings/settingsRepository';
import {createMemoryKeyValueStorage} from '@core/storage/memoryStorage';
import {I18nProvider} from '@shared/i18n';
import {ThemeProvider} from '@shared/theme';
import {
  FadeInView,
  PULL_THRESHOLD,
  PullToRefreshIndicator,
  RefreshableFlatList,
  ScalePressable,
  Skeleton,
  SkeletonList,
  useReducedMotion,
} from '@shared/ui';

function wrap(node: React.ReactElement, locale?: 'en' | 'vi') {
  const repo = createSettingsRepository(createMemoryKeyValueStorage());
  if (locale) {
    repo.setLocale(locale);
  }
  return render(
    <ThemeProvider>
      <I18nProvider settingsRepo={repo}>{node}</I18nProvider>
    </ThemeProvider>,
  );
}

function ReducedMotionProbe() {
  const reduced = useReducedMotion();
  return <RNText testID="reduced">{String(reduced)}</RNText>;
}

describe('motion primitives', () => {
  it('renders children inside FadeInView', () => {
    const {getByText} = wrap(
      <FadeInView delay={40} offsetY={12}>
        <RNText>Hello motion</RNText>
      </FadeInView>,
    );
    expect(getByText('Hello motion')).toBeTruthy();
  });

  it('keeps press handlers and test ids on ScalePressable', () => {
    const onPress = jest.fn();
    const {getByTestId} = wrap(
      <ScalePressable
        testID="scale-press"
        accessibilityRole="button"
        onPress={onPress}>
        <RNText>Tap me</RNText>
      </ScalePressable>,
    );
    const target = getByTestId('scale-press');
    fireEvent(target, 'pressIn');
    fireEvent.press(target);
    fireEvent(target, 'pressOut');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders skeleton placeholders and a skeleton list', () => {
    const {getByTestId} = wrap(
      <>
        <Skeleton testID="skeleton-box" width={80} height={12} />
        <SkeletonList count={3} />
      </>,
    );
    expect(getByTestId('skeleton-box')).toBeTruthy();
    expect(getByTestId('skeleton-list')).toBeTruthy();
  });

  it('falls back to reduced motion off when nothing is enabled', () => {
    const {getByTestId} = wrap(<ReducedMotionProbe />);
    expect(getByTestId('reduced').props.children).toBe('false');
  });
});

describe('custom pull to refresh', () => {
  const pull = new Animated.Value(0);

  it('shows pull, release, and refreshing labels in English', () => {
    const idle = wrap(
      <PullToRefreshIndicator pull={pull} refreshing={false} ready={false} />,
    );
    expect(idle.getByText('Pull to refresh')).toBeTruthy();

    const ready = wrap(
      <PullToRefreshIndicator pull={pull} refreshing={false} ready />,
    );
    expect(ready.getByText('Release to refresh')).toBeTruthy();

    const busy = wrap(<PullToRefreshIndicator pull={pull} refreshing ready />);
    expect(busy.getByText('Refreshing...')).toBeTruthy();
  });

  it('shows Vietnamese labels', () => {
    const {getByText} = wrap(
      <PullToRefreshIndicator pull={pull} refreshing={false} ready={false} />,
      'vi',
    );
    expect(getByText('Kéo xuống để làm mới')).toBeTruthy();
  });

  it('renders the custom indicator and list content in RefreshableFlatList', () => {
    const onRefresh = jest.fn();
    const {getByTestId, getByText} = wrap(
      <RefreshableFlatList
        data={[{id: '1', title: 'First item'}]}
        keyExtractor={item => item.id}
        renderItem={({item}) => <RNText>{item.title}</RNText>}
        refreshing={false}
        onRefresh={onRefresh}
      />,
    );
    expect(getByTestId('pull-to-refresh-indicator')).toBeTruthy();
    expect(getByText('First item')).toBeTruthy();
  });

  it('switches to release label after pulling past the threshold', () => {
    const {getByText, UNSAFE_getByType} = wrap(
      <RefreshableFlatList
        data={[{id: '1', title: 'Row'}]}
        keyExtractor={item => item.id}
        renderItem={({item}) => <RNText>{item.title}</RNText>}
        refreshing={false}
        onRefresh={jest.fn()}
      />,
    );
    expect(getByText('Pull to refresh')).toBeTruthy();

    act(() => {
      fireEvent.scroll(UNSAFE_getByType(FlatList), {
        nativeEvent: {
          contentOffset: {y: -(PULL_THRESHOLD + 10), x: 0},
          contentSize: {height: 800, width: 390},
          layoutMeasurement: {height: 600, width: 390},
        },
      });
    });
    expect(getByText('Release to refresh')).toBeTruthy();

    act(() => {
      fireEvent.scroll(UNSAFE_getByType(FlatList), {
        nativeEvent: {
          contentOffset: {y: 0, x: 0},
          contentSize: {height: 800, width: 390},
          layoutMeasurement: {height: 600, width: 390},
        },
      });
    });
    expect(getByText('Pull to refresh')).toBeTruthy();
  });

  it('calls onRefresh from the refresh control', () => {
    const onRefresh = jest.fn();
    const {UNSAFE_getByType} = wrap(
      <RefreshableFlatList
        data={[]}
        keyExtractor={(_, index) => String(index)}
        renderItem={() => null}
        refreshing={false}
        onRefresh={onRefresh}
      />,
    );
    const control = UNSAFE_getByType(RefreshControl);
    act(() => {
      control.props.onRefresh();
    });
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it('reflects the refreshing state', () => {
    const {getByText, UNSAFE_getByType} = wrap(
      <RefreshableFlatList
        data={[]}
        keyExtractor={(_, index) => String(index)}
        renderItem={() => null}
        refreshing
        onRefresh={jest.fn()}
      />,
    );
    expect(getByText('Refreshing...')).toBeTruthy();
    expect(UNSAFE_getByType(RefreshControl).props.refreshing).toBe(true);
  });
});
