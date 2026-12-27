import React from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import {render} from '@testing-library/react-native';

import AppProviders from '@app/AppProviders';
import {SignInScreen, SignUpScreen, WelcomeScreen} from '@features/auth';
import {I18nProvider} from '@shared/i18n';
import {ThemeProvider} from '@shared/theme';
import {OfflineBanner, Screen, TextInput, TopBannerProvider} from '@shared/ui';

function flat(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>;
}

function wrap(node: React.ReactElement) {
  return render(
    <ThemeProvider initialMode="light">
      <I18nProvider>{node}</I18nProvider>
    </ThemeProvider>,
  );
}

const nav = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => true,
  replace: jest.fn(),
} as never;

describe('layout and status bar regressions', () => {
  it('pins the password visibility icon to the right edge with a 44pt target', () => {
    const {getByTestId} = wrap(
      <TextInput
        label="Password"
        leadingIcon="lock"
        secureTextEntry
        passwordToggle
        testID="pw"
      />,
    );
    const inputStyle = flat(getByTestId('pw').props.style);
    expect(inputStyle.flex).toBe(1);
    expect(inputStyle.minWidth).toBe(0);

    const toggleStyle = flat(
      getByTestId('password-visibility-toggle').props.style,
    );
    expect(toggleStyle.marginLeft).toBe('auto');
    expect(toggleStyle.minWidth).toBeGreaterThanOrEqual(44);
    expect(toggleStyle.minHeight).toBeGreaterThanOrEqual(44);
    expect(toggleStyle.alignItems).toBe('center');
    expect(toggleStyle.justifyContent).toBe('center');
  });

  it('keeps the sign in footer link vertically centered with the prompt', async () => {
    const {findByTestId} = render(
      <AppProviders>
        <SignInScreen
          navigation={nav}
          route={{key: 'SignIn-1', name: 'SignIn'} as never}
        />
      </AppProviders>,
    );
    const link = await findByTestId('signin-create-account-link');
    const style = flat(link.props.style);
    expect(style.minHeight).toBeGreaterThanOrEqual(44);
    expect(style.justifyContent).toBe('center');
    expect(style.alignItems).toBe('center');

    let row = link.parent;
    let rowStyle = flat(row?.props.style);
    while (row && rowStyle.flexDirection !== 'row') {
      row = row.parent;
      rowStyle = flat(row?.props.style);
    }
    expect(rowStyle.flexDirection).toBe('row');
    expect(rowStyle.alignItems).toBe('center');
  });

  it('keeps the sign up footer link vertically centered with the prompt', async () => {
    const {findByTestId} = render(
      <AppProviders>
        <SignUpScreen
          navigation={nav}
          route={{key: 'SignUp-1', name: 'SignUp'} as never}
        />
      </AppProviders>,
    );
    const link = await findByTestId('signup-signin-link');
    const style = flat(link.props.style);
    expect(style.justifyContent).toBe('center');
    expect(style.alignItems).toBe('center');
  });

  it('uses dark status bar content on the light theme', () => {
    const {UNSAFE_getByType} = wrap(<Screen>{null}</Screen>);
    expect(UNSAFE_getByType(StatusBar).props.barStyle).toBe('dark-content');
  });

  it('uses light status bar content on the dark theme', () => {
    const {UNSAFE_getByType} = render(
      <ThemeProvider initialMode="dark">
        <I18nProvider>
          <Screen>{null}</Screen>
        </I18nProvider>
      </ThemeProvider>,
    );
    expect(UNSAFE_getByType(StatusBar).props.barStyle).toBe('light-content');
  });

  it('keeps light status bar content on the always-dark Welcome screen', async () => {
    const {UNSAFE_getByType, findByTestId} = render(
      <AppProviders>
        <WelcomeScreen
          navigation={nav}
          route={{key: 'Welcome-1', name: 'Welcome'} as never}
        />
      </AppProviders>,
    );
    await findByTestId('welcome-signin-btn');
    expect(UNSAFE_getByType(StatusBar).props.barStyle).toBe('light-content');
  });

  it('switches Welcome status bar content to dark when the top banner covers the photo in light theme', async () => {
    const {UNSAFE_getByType, findByTestId} = render(
      <AppProviders>
        <TopBannerProvider visible>
          <WelcomeScreen
            navigation={nav}
            route={{key: 'Welcome-1', name: 'Welcome'} as never}
          />
        </TopBannerProvider>
      </AppProviders>,
    );
    await findByTestId('welcome-signin-btn');
    expect(UNSAFE_getByType(StatusBar).props.barStyle).toBe('dark-content');
  });

  it('pads the offline banner below the status bar inset', () => {
    const {getByTestId} = wrap(<OfflineBanner visible />);
    const style = flat(getByTestId('offline-banner').props.style);
    expect(style.paddingTop).toBeGreaterThanOrEqual(4);
  });
});
