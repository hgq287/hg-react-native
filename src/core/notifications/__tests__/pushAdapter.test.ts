import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {createMockPushAdapter} from '../mockPushAdapter';
import {createPushRegistrationService} from '../pushRegistrationService';

describe('push notification adapter and registration', () => {
  it('requests permission, returns token, and dispatches deep-link opens', async () => {
    const adapter = createMockPushAdapter({platform: 'ios'});
    expect(await adapter.getPermissionStatus()).toBe('undetermined');
    expect(await adapter.getToken()).toBeNull();

    expect(await adapter.requestPermission()).toBe('granted');
    expect(await adapter.getToken()).toBe('mock-push-token-ios');

    const listener = jest.fn();
    const unsub = adapter.onNotificationOpen(listener);
    adapter.simulateNotificationOpen?.({
      id: 'p1',
      title: 'Hello',
      body: 'World',
      deepLink: 'hgapp://notifications',
    });
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({deepLink: 'hgapp://notifications'}),
    );
    unsub();
  });

  it('registers and unregisters device token through httpClient', async () => {
    const adapter = createMockPushAdapter({
      initialStatus: 'granted',
      platform: 'ios',
    });
    const post = jest.fn(async () => ({ok: true}));
    const del = jest.fn(async () => ({deleted: true}));
    const reg = createPushRegistrationService({
      httpClient: {post, delete: del} as unknown as HttpClient,
      pushAdapter: adapter,
      logger: createConsoleLogger(false),
    });

    const token = await reg.registerDevice();
    expect(token).toBe('mock-push-token-ios');
    expect(post).toHaveBeenCalledWith(
      'devices',
      expect.objectContaining({token: 'mock-push-token-ios'}),
    );

    await reg.unregisterDevice();
    expect(del).toHaveBeenCalledWith('devices/mock-push-token-ios');
  });
});
