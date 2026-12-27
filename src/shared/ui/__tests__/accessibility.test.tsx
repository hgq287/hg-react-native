import React from 'react';
import {StyleSheet} from 'react-native';
import {render} from '@testing-library/react-native';

import {I18nProvider} from '@shared/i18n';
import {ThemeProvider} from '@shared/theme';
import {
  Button,
  ErrorBanner,
  Icon,
  OfflineBanner,
  SegmentedControl,
} from '@shared/ui';

function wrap(node: React.ReactElement) {
  return render(
    <ThemeProvider>
      <I18nProvider>{node}</I18nProvider>
    </ThemeProvider>,
  );
}

describe('shared UI accessibility', () => {
  it('enforces minimum 44pt height and accessible states on Button', () => {
    const {getByTestId} = wrap(
      <Button
        label="Save"
        size="sm"
        disabled
        loading
        accessibilityHint="Saves your changes"
        testID="a11y-btn"
      />,
    );
    const btn = getByTestId('a11y-btn');
    const style = StyleSheet.flatten(btn.props.style);
    expect(btn.props.accessibilityRole).toBe('button');
    expect(btn.props.accessibilityLabel).toBe('Save');
    expect(btn.props.accessibilityHint).toBe('Saves your changes');
    expect(btn.props.accessibilityState).toEqual({disabled: true, busy: true});
    expect(style.minHeight).toBeGreaterThanOrEqual(44);
  });

  it('exposes tab roles and selected state on SegmentedControl', () => {
    const {getByTestId} = wrap(
      <SegmentedControl
        value="open"
        onChange={jest.fn()}
        testIDPrefix="seg"
        options={[
          {value: 'all', label: 'All'},
          {value: 'open', label: 'Open'},
        ]}
      />,
    );
    const allTab = getByTestId('seg-all');
    const openTab = getByTestId('seg-open');
    expect(allTab.props.accessibilityRole).toBe('tab');
    expect(allTab.props.accessibilityState).toEqual({selected: false});
    expect(openTab.props.accessibilityState).toEqual({selected: true});
  });

  it('announces OfflineBanner and ErrorBanner with alert roles and live regions', () => {
    const {getByTestId, getByText} = wrap(
      <>
        <OfflineBanner visible isOffline pendingCount={3} />
        <ErrorBanner message="Failed to load" onRetry={jest.fn()} />
      </>,
    );
    const offline = getByTestId('offline-banner');
    expect(offline.props.accessibilityRole).toBe('alert');
    expect(offline.props.accessibilityLiveRegion).toBe('polite');
    expect(getByText('Offline. Pending sync (3)')).toBeTruthy();

    const err = getByTestId('error-banner');
    expect(err.props.accessibilityRole).toBe('alert');
    expect(err.props.accessibilityLiveRegion).toBe('assertive');
  });

  it('hides decorative Icon elements from screen readers', () => {
    const {getByTestId} = wrap(<Icon name="sparkles" testID="deco-icon" />);
    const icon = getByTestId('deco-icon');
    expect(icon.props.accessible).toBe(false);
    expect(icon.props.importantForAccessibility).toBe('no');
  });
});
