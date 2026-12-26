import React from 'react';
import {fireEvent, render} from '@testing-library/react-native';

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
import {OnboardingScreen} from '../ui/OnboardingScreen';

const dummyHttp = {
  request: jest.fn(),
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(),
} as unknown as HttpClient;

describe('OnboardingScreen', () => {
  it('completes onboarding on skip and persists onboardingDone', async () => {
    const kvStorage = createMemoryKeyValueStorage();
    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage,
      httpClient: dummyHttp,
    });
    const store = createAppStore(container);
    const onComplete = jest.fn();

    const {findByTestId} = render(
      <AppProviders container={container} store={store}>
        <OnboardingScreen onComplete={onComplete} />
      </AppProviders>,
    );

    fireEvent.press(await findByTestId('onboarding-skip-btn'));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(container.settingsRepo.load().onboardingDone).toBe(true);
    expect(store.getState().preferences.onboardingDone).toBe(true);
  });
});
