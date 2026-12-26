import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';

import AppProviders from '@app/AppProviders';
import {createAppContainer} from '@app/container';
import {parseAppConfig} from '@core/config/env';
import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {
  createMemoryKeyValueStorage,
  createMemorySecureStorage,
} from '@core/storage';
import {createAppStore} from '@redux/store';
import {SettingsScreen} from '../ui/SettingsScreen';

const dummyHttp = {
  request: jest.fn(async () => ({})),
  get: jest.fn(async () => ({})),
  post: jest.fn(async () => ({})),
  put: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(async () => ({})),
} as unknown as HttpClient;

describe('SettingsScreen and Developer Menu', () => {
  it('opens Developer Menu after 5 taps on version row and toggles feature flags', async () => {
    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient: dummyHttp,
    });
    const store = createAppStore(container);

    const {getByTestId, findByTestId} = render(
      <AppProviders container={container} store={store}>
        <SettingsScreen />
      </AppProviders>,
    );

    const versionRow = await findByTestId('app-version-row');
    for (let i = 0; i < 5; i += 1) {
      fireEvent.press(versionRow);
    }

    expect(await findByTestId('dev-menu-modal')).toBeTruthy();

    fireEvent.press(getByTestId('dev-sim-maint-btn'));
    expect(container.remoteConfig.evaluateGate().reason).toBe('maintenance');

    // Enable push from Settings screen
    fireEvent.press(getByTestId('enable-push-btn'));
    await waitFor(() => {
      expect(dummyHttp.post).toHaveBeenCalledWith(
        'devices',
        expect.objectContaining({
          token: expect.stringContaining('mock-push-token'),
        }),
      );
    });
  });
});
