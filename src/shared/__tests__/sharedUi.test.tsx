import React from 'react';
import {fireEvent, render} from '@testing-library/react-native';

import {createSettingsRepository} from '@core/settings/settingsRepository';
import {createMemoryKeyValueStorage} from '@core/storage/memoryStorage';
import {I18nProvider, useTranslation} from '@shared/i18n';
import {ThemeProvider, useTheme} from '@shared/theme';
import {
  AppErrorBoundary,
  Button,
  Icon,
  SegmentedControl,
  Text,
  TextInput,
} from '@shared/ui';

function ThemeProbe() {
  const {theme, mode, setMode} = useTheme();
  return (
    <>
      <Text testID="theme-name">{theme.name}</Text>
      <Text testID="theme-mode">{mode}</Text>
      <Button label="Dark" onPress={() => setMode('dark')} />
    </>
  );
}

function I18nProbe() {
  const {locale, setLocale, t} = useTranslation();
  return (
    <>
      <Text testID="locale">{locale}</Text>
      <Text testID="greeting">{t('tabs.home')}</Text>
      <Button label="Switch VI" onPress={() => setLocale('vi')} />
    </>
  );
}

function Crasher({shouldCrash}: {shouldCrash: boolean}) {
  if (shouldCrash) {
    throw new Error('Render exploded');
  }
  return <Text>Recovered</Text>;
}

describe('shared theme, i18n, and UI kit', () => {
  it('renders Button, handles presses, and shows spinner when loading', () => {
    const onPress = jest.fn();
    const {getByText, rerender, getByTestId} = render(
      <ThemeProvider>
        <Button label="Continue" onPress={onPress} testID="cta" />
      </ThemeProvider>,
    );

    fireEvent.press(getByText('Continue'));
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(
      <ThemeProvider>
        <Button label="Continue" onPress={onPress} loading testID="cta" />
      </ThemeProvider>,
    );
    expect(getByTestId('cta-spinner')).toBeTruthy();
  });

  it('toggles password visibility and renders inline error in TextInput', () => {
    const {getByTestId, getByText, getByPlaceholderText} = render(
      <ThemeProvider>
        <TextInput
          label="Password"
          placeholder="Enter password"
          secureTextEntry
          passwordToggle
          leadingIcon="lock"
          error="Password is required"
        />
      </ThemeProvider>,
    );

    const input = getByPlaceholderText('Enter password');
    expect(input.props.secureTextEntry).toBe(true);
    fireEvent.press(getByTestId('password-visibility-toggle'));
    expect(input.props.secureTextEntry).toBe(false);
    expect(getByText('Password is required')).toBeTruthy();
  });

  it('persists theme changes through SettingsRepository', () => {
    const repo = createSettingsRepository(createMemoryKeyValueStorage());
    const {getByTestId, getByText} = render(
      <ThemeProvider settingsRepo={repo}>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(getByTestId('theme-mode').props.children).toBe('system');
    fireEvent.press(getByText('Dark'));
    expect(getByTestId('theme-name').props.children).toBe('dark');
    expect(repo.load().appearance).toBe('dark');
  });

  it('switches locale live and persists it through SettingsRepository', () => {
    const repo = createSettingsRepository(createMemoryKeyValueStorage());
    const {getByTestId, getByText} = render(
      <ThemeProvider>
        <I18nProvider settingsRepo={repo}>
          <I18nProbe />
        </I18nProvider>
      </ThemeProvider>,
    );

    expect(getByTestId('greeting').props.children).toBe('Home');
    fireEvent.press(getByText('Switch VI'));
    expect(getByTestId('locale').props.children).toBe('vi');
    expect(getByTestId('greeting').props.children).toBe('Trang chủ');
    expect(repo.load().locale).toBe('vi');
  });

  it('catches render errors in AppErrorBoundary and recovers on retry', () => {
    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const onError = jest.fn();

    const {getByText, rerender} = render(
      <ThemeProvider>
        <I18nProvider>
          <AppErrorBoundary onError={onError}>
            <Crasher shouldCrash />
          </AppErrorBoundary>
        </I18nProvider>
      </ThemeProvider>,
    );

    expect(getByText('Something went wrong')).toBeTruthy();
    expect(getByText('Render exploded')).toBeTruthy();
    expect(onError).toHaveBeenCalledTimes(1);

    rerender(
      <ThemeProvider>
        <I18nProvider>
          <AppErrorBoundary onError={onError}>
            <Crasher shouldCrash={false} />
          </AppErrorBoundary>
        </I18nProvider>
      </ThemeProvider>,
    );
    fireEvent.press(getByText('Try again'));
    expect(getByText('Recovered')).toBeTruthy();

    consoleSpy.mockRestore();
  });

  it('renders SVG Icon and SegmentedControl cleanly', () => {
    const onChange = jest.fn();
    const {getByTestId} = render(
      <ThemeProvider>
        <Icon name="sparkles" size={20} />
        <SegmentedControl
          options={[
            {value: 'light', label: 'Light', icon: 'sun'},
            {value: 'dark', label: 'Dark', icon: 'moon'},
          ]}
          value="light"
          onChange={onChange}
          testIDPrefix="seg"
        />
      </ThemeProvider>,
    );

    expect(getByTestId('icon-sparkles')).toBeTruthy();
    fireEvent.press(getByTestId('seg-dark'));
    expect(onChange).toHaveBeenCalledWith('dark');
  });
});
