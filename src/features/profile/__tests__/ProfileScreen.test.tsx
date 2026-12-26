import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';

import AppProviders from '@app/AppProviders';
import {createAppContainer} from '@app/container';
import {baseApi} from '@core/api/baseApi';
import {parseAppConfig} from '@core/config/env';
import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {
  createMemoryKeyValueStorage,
  createMemorySecureStorage,
} from '@core/storage/memoryStorage';
import {ProfileScreen} from '@features/profile';
import {setSession} from '@redux/slices/sessionSlice';
import {createAppStore} from '@redux/store';

const mockNav = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => false,
} as unknown as Parameters<typeof ProfileScreen>[0]['navigation'];

const mockRoute = {
  key: 'Profile-1',
  name: 'Profile' as const,
};

describe('ProfileScreen', () => {
  it('loads real profile from /me, switches language live, and signs out', async () => {
    const request: HttpClient['request'] = jest.fn(async () => ({
      status: 200,
      data: {
        uid: 'u-1',
        email: 'demo@example.com',
        displayName: 'Alex Nguyen',
        bio: 'Building mobile apps.',
      },
      headers: {},
      requestId: 'r-me',
    })) as unknown as HttpClient['request'];

    const signOut = jest.fn(async () => {});
    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient: {
        request,
        get: jest.fn(),
        post: jest.fn(),
        put: jest.fn(),
        patch: jest.fn(),
        delete: jest.fn(),
      },
      authService: {
        hydrate: jest.fn(async () => null),
        signIn: jest.fn(),
        signUp: jest.fn(),
        forgotPassword: jest.fn(),
        deleteAccount: jest.fn(),
        signOut,
      },
    });
    const store = createAppStore(container);
    store.dispatch(
      setSession({uid: 'u-1', email: 'demo@example.com', displayName: 'Alex'}),
    );

    const {getByText, getByTestId, unmount} = render(
      <AppProviders container={container} store={store}>
        <ProfileScreen navigation={mockNav} route={mockRoute} />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(getByText('Alex Nguyen')).toBeTruthy();
    });

    fireEvent.press(getByTestId('lang-opt-vi'));
    expect(getByText('Hồ sơ')).toBeTruthy();

    fireEvent.press(getByTestId('signout-row'));
    expect(signOut).not.toHaveBeenCalled();
    fireEvent.press(getByTestId('signout-confirm-dialog-cancel'));
    expect(signOut).not.toHaveBeenCalled();
    fireEvent.press(getByTestId('signout-row'));
    fireEvent.press(getByTestId('signout-confirm-dialog-confirm'));
    expect(signOut).toHaveBeenCalledTimes(1);
    unmount();
    store.dispatch(baseApi.util.resetApiState());
  });
});
