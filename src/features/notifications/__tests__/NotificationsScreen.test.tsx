import React from 'react';
import {act, fireEvent, render, waitFor} from '@testing-library/react-native';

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
import {NotificationsScreen} from '@features/notifications';
import {createAppStore} from '@redux/store';

describe('NotificationsScreen', () => {
  it('renders notifications from API and marks unread item read on tap', async () => {
    let read = false;
    const request = jest.fn(async (cfg: {method?: string; url: string}) => {
      if (cfg.method === 'PATCH' && cfg.url === 'notifications/n-1/read') {
        read = true;
        return {
          status: 200,
          data: {
            id: 'n-1',
            title: 'Welcome aboard',
            body: 'Your account is ready.',
            read: true,
            createdAt: '2026-12-20T10:00:00Z',
          },
          headers: {},
          requestId: 'r-2',
        };
      }
      return {
        status: 200,
        data: {
          items: [
            {
              id: 'n-1',
              title: 'Welcome aboard',
              body: 'Your account is ready.',
              read,
              createdAt: '2026-12-20T10:00:00Z',
            },
          ],
          page: 1,
          limit: 20,
          total: 1,
          unreadCount: read ? 0 : 1,
        },
        headers: {},
        requestId: 'r-1',
      };
    });

    const container = createAppContainer({
      config: parseAppConfig({API_BASE_URL: 'https://api.example.test'}),
      logger: createConsoleLogger(false),
      secureStorage: createMemorySecureStorage(),
      kvStorage: createMemoryKeyValueStorage(),
      httpClient: {
        request: request as unknown as HttpClient['request'],
        get: jest.fn(),
        post: jest.fn(),
        put: jest.fn(),
        patch: jest.fn(),
        delete: jest.fn(),
      },
    });
    const store = createAppStore(container);

    const {getByText, getByTestId, queryByTestId, unmount} = render(
      <AppProviders container={container} store={store}>
        <NotificationsScreen />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(getByText('Welcome aboard')).toBeTruthy();
    });
    expect(getByTestId('unread-dot-n-1')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('notification-n-1'));
    });

    await waitFor(() => {
      expect(request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'PATCH',
          url: 'notifications/n-1/read',
        }),
      );
      expect(queryByTestId('unread-dot-n-1')).toBeNull();
    });

    unmount();
    store.dispatch(baseApi.util.resetApiState());
  });

  it('shows empty state when API returns no notifications', async () => {
    const request: HttpClient['request'] = jest.fn(async () => ({
      status: 200,
      data: {items: [], page: 1, limit: 20, total: 0, unreadCount: 0},
      headers: {},
      requestId: 'r-empty',
    })) as unknown as HttpClient['request'];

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
    });
    const store = createAppStore(container);

    const {getByText, unmount} = render(
      <AppProviders container={container} store={store}>
        <NotificationsScreen />
      </AppProviders>,
    );

    await waitFor(() => {
      expect(getByText('All caught up')).toBeTruthy();
    });

    unmount();
    store.dispatch(baseApi.util.resetApiState());
  });
});
