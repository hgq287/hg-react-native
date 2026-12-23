import React from 'react';
import {fireEvent, render, waitFor} from '@testing-library/react-native';

import AppProviders from '@app/AppProviders';
import {createAppContainer} from '@app/container';
import {parseAppConfig} from '@core/config/env';
import {createAppError} from '@core/errors/appError';
import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {
  createMemoryKeyValueStorage,
  createMemorySecureStorage,
} from '@core/storage/memoryStorage';
import {createLoginSchema, SignInScreen} from '@features/auth';
import {createAppStore, selectIsAuthenticated} from '@redux/store';

function makeFakeHttp(overrides: Partial<HttpClient> = {}): HttpClient {
  return {
    request: jest.fn(async () => ({
      status: 200,
      data: {},
      headers: {},
      requestId: 'req-1',
    })) as unknown as HttpClient['request'],
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    ...overrides,
  };
}

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => true,
} as unknown as Parameters<typeof SignInScreen>[0]['navigation'];

const mockRoute = {
  key: 'SignIn-1',
  name: 'SignIn' as const,
};

describe('auth schemas and SignInScreen', () => {
  it('validates email and 8-character password minimum', async () => {
    const schema = createLoginSchema(key => key);
    await expect(
      schema.validate({email: 'bad', password: 'Password123!'}),
    ).rejects.toThrow();
    await expect(
      schema.validate({email: 'demo@example.com', password: 'short'}),
    ).rejects.toThrow();
    await expect(
      schema.validate({email: 'demo@example.com', password: 'Password123!'}),
    ).resolves.toEqual({
      email: 'demo@example.com',
      password: 'Password123!',
    });
  });

  it('signs in successfully and updates Redux session', async () => {
    const httpClient = makeFakeHttp({
      post: jest.fn(async () => ({
        uid: 'u-1',
        idToken: 'tok-1',
        refreshToken: 'ref-1',
        email: 'demo@example.com',
        displayName: 'Demo User',
      })) as unknown as HttpClient['post'],
    });
    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient,
    });
    const store = createAppStore(container);

    const {findByTestId, getByTestId} = render(
      <AppProviders container={container} store={store}>
        <SignInScreen navigation={mockNavigation} route={mockRoute} />
      </AppProviders>,
    );

    fireEvent.changeText(
      await findByTestId('signin-email-input'),
      'demo@example.com',
    );
    fireEvent.changeText(getByTestId('signin-password-input'), 'Password123!');
    fireEvent.press(getByTestId('signin-submit-btn'));

    await waitFor(() => {
      expect(selectIsAuthenticated(store.getState())).toBe(true);
    });
  });

  it('shows non-field error banner on 401 and field errors on 422', async () => {
    const post = jest
      .fn()
      .mockRejectedValueOnce(
        createAppError({
          kind: 'unauthorized',
          status: 401,
          message: 'Wrong email or password.',
        }),
      )
      .mockRejectedValueOnce(
        createAppError({
          kind: 'validation',
          status: 422,
          message: 'Please fix the highlighted fields.',
          fieldErrors: {email: 'Email is not registered.'},
        }),
      );

    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient: makeFakeHttp({post: post as unknown as HttpClient['post']}),
    });
    const store = createAppStore(container);

    const {findByTestId, getByTestId, getByText} = render(
      <AppProviders container={container} store={store}>
        <SignInScreen navigation={mockNavigation} route={mockRoute} />
      </AppProviders>,
    );

    fireEvent.changeText(
      await findByTestId('signin-email-input'),
      'demo@example.com',
    );
    fireEvent.changeText(getByTestId('signin-password-input'), 'Password123!');
    fireEvent.press(getByTestId('signin-submit-btn'));

    await waitFor(() => {
      expect(getByText('Wrong email or password.')).toBeTruthy();
    });

    fireEvent.press(getByTestId('signin-submit-btn'));

    await waitFor(() => {
      expect(getByText('Email is not registered.')).toBeTruthy();
    });
  });
});
