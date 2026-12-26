import React from 'react';
import {Provider} from 'react-redux';
import {act, fireEvent, render, waitFor} from '@testing-library/react-native';

import {createAppContainer} from '@app/container';
import {ContainerProvider} from '@app/ContainerContext';
import {parseAppConfig} from '@core/config/env';
import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {
  createMemoryKeyValueStorage,
  createMemorySecureStorage,
} from '@core/storage/memoryStorage';
import {
  createAppStore,
  selectIsAuthenticated,
  useAppSelector,
} from '@redux/store';
import {ThemeProvider} from '@shared/theme';
import {Button, Text} from '@shared/ui';
import {useBootstrap} from '../useBootstrap';

function BootstrapProbe() {
  const {status, error, retry} = useBootstrap();
  const isAuthed = useAppSelector(selectIsAuthenticated);
  return (
    <>
      <Text testID="status">{status}</Text>
      <Text testID="authed">{String(isAuthed)}</Text>
      {error ? <Text testID="error">{error}</Text> : null}
      <Button label="Retry" onPress={retry} />
    </>
  );
}

const dummyHttp: HttpClient = {
  request: jest.fn(),
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(),
};

describe('useBootstrap', () => {
  it('reaches ready state, hydrates session, and clears session on unauthorized event', async () => {
    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient: dummyHttp,
    });

    await container.tokenStore.saveSession(
      {accessToken: 'tok-1', refreshToken: 'ref-1'},
      {uid: 'u1', email: 'demo@example.com'},
    );

    const store = createAppStore(container);

    const {getByTestId} = render(
      <ContainerProvider container={container}>
        <Provider store={store}>
          <ThemeProvider>
            <BootstrapProbe />
          </ThemeProvider>
        </Provider>
      </ContainerProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('status').props.children).toBe('ready');
    });
    expect(getByTestId('authed').props.children).toBe('true');

    act(() => {
      container.sessionEvents.notifyUnauthorized();
    });

    await waitFor(() => {
      expect(getByTestId('authed').props.children).toBe('false');
    });
  });

  it('transitions to error when hydrate throws and recovers on retry', async () => {
    let failFirst = true;
    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient: dummyHttp,
      authService: {
        hydrate: async () => {
          if (failFirst) {
            failFirst = false;
            throw new Error('Keychain unavailable');
          }
          return null;
        },
        signIn: jest.fn(),
        signUp: jest.fn(),
        forgotPassword: jest.fn(),
        signOut: jest.fn(),
        deleteAccount: jest.fn(),
      },
    });
    const store = createAppStore(container);

    const {getByTestId, getByText} = render(
      <ContainerProvider container={container}>
        <Provider store={store}>
          <ThemeProvider>
            <BootstrapProbe />
          </ThemeProvider>
        </Provider>
      </ContainerProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('status').props.children).toBe('error');
    });
    expect(getByTestId('error').props.children).toBe('Keychain unavailable');

    fireEvent.press(getByText('Retry'));

    await waitFor(() => {
      expect(getByTestId('status').props.children).toBe('ready');
    });
  });
});
