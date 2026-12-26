import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';

import AppProviders from '@app/AppProviders';
import {createAppContainer} from '@app/container';
import RootNavigator from '@app/RootNavigator';
import {baseApi} from '@core/api/baseApi';
import {parseAppConfig} from '@core/config/env';
import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {
  createMemoryKeyValueStorage,
  createMemorySecureStorage,
} from '@core/storage/memoryStorage';
import {createAppStore} from '@redux/store';

function makeStubHttp(): HttpClient {
  return {
    request: jest.fn(async cfg => {
      if (cfg.url === 'items') {
        return {
          status: 200,
          data: {items: [], total: 0},
          headers: {},
          requestId: 'r-items',
        };
      }
      if (cfg.url === 'notifications') {
        return {
          status: 200,
          data: {items: [], page: 1, limit: 20, total: 0, unreadCount: 0},
          headers: {},
          requestId: 'r-notifs',
        };
      }
      return {
        status: 200,
        data: {},
        headers: {},
        requestId: 'r-default',
      };
    }) as unknown as HttpClient['request'],
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  };
}

describe('RootNavigator auth gating', () => {
  it('shows AuthStack Welcome screen when signed out', async () => {
    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient: makeStubHttp(),
    });
    const store = createAppStore(container);

    const {getByTestId, unmount} = render(
      <AppProviders container={container} store={store}>
        <RootNavigator />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(getByTestId('onboarding-skip-btn')).toBeTruthy();
    });
    fireEvent.press(getByTestId('onboarding-skip-btn'));
    await waitFor(() => {
      expect(getByTestId('welcome-signin-btn')).toBeTruthy();
    });
    unmount();
    store.dispatch(baseApi.util.resetApiState());
  });

  it('shows AppTabs Home workspace when session is hydrated', async () => {
    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient: makeStubHttp(),
    });
    await container.tokenStore.saveSession(
      {accessToken: 'tok-1', refreshToken: 'ref-1'},
      {uid: 'u1', email: 'demo@example.com'},
    );
    const store = createAppStore(container);

    const {getByTestId, unmount} = render(
      <AppProviders container={container} store={store}>
        <RootNavigator />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(getByTestId('toggle-add-item-btn')).toBeTruthy();
    });
    unmount();
    store.dispatch(baseApi.util.resetApiState());
  });
});
