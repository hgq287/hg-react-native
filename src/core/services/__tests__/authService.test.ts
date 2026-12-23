import {createTokenStore} from '@core/http/tokenStore';
import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {createSessionEvents} from '@core/session/sessionEvents';
import {createMemorySecureStorage} from '@core/storage/memoryStorage';
import {createAuthService} from '../authService';

function createFakeHttp(postImpl: HttpClient['post'] = jest.fn()): HttpClient {
  return {
    request: jest.fn(),
    get: jest.fn(),
    post: postImpl,
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  };
}

describe('authService', () => {
  const logger = createConsoleLogger(false);

  it('hydrates null when no token is saved and returns user when present', async () => {
    const tokenStore = createTokenStore(createMemorySecureStorage());
    const service = createAuthService({
      httpClient: createFakeHttp(),
      tokenStore,
      sessionEvents: createSessionEvents(),
      logger,
    });

    await expect(service.hydrate()).resolves.toBeNull();

    await tokenStore.saveSession(
      {accessToken: 'tok-1', refreshToken: 'ref-1'},
      {uid: 'u1', email: 'demo@example.com'},
    );
    await expect(service.hydrate()).resolves.toEqual({
      uid: 'u1',
      email: 'demo@example.com',
    });
  });

  it('signs in, saves tokens, and returns user', async () => {
    const post = jest.fn(async () => ({
      uid: 'u1',
      idToken: 'id-1',
      refreshToken: 'ref-1',
      email: 'demo@example.com',
      displayName: 'Demo User',
    }));
    const tokenStore = createTokenStore(createMemorySecureStorage());
    const service = createAuthService({
      httpClient: createFakeHttp(post as unknown as HttpClient['post']),
      tokenStore,
      sessionEvents: createSessionEvents(),
      logger,
    });

    const user = await service.signIn({
      email: 'demo@example.com',
      password: 'Password123!',
    });

    expect(user).toEqual({
      uid: 'u1',
      email: 'demo@example.com',
      displayName: 'Demo User',
    });
    expect(await tokenStore.getAccessToken()).toBe('id-1');
    expect(await tokenStore.getRefreshToken()).toBe('ref-1');
  });

  it('throws AppError(storage) when secure storage refuses to save tokens', async () => {
    const post = jest.fn(async () => ({
      uid: 'u1',
      idToken: 'id-1',
      refreshToken: 'ref-1',
    }));
    const tokenStore = createTokenStore(
      createMemorySecureStorage({failWrites: true}),
    );
    const service = createAuthService({
      httpClient: createFakeHttp(post as unknown as HttpClient['post']),
      tokenStore,
      sessionEvents: createSessionEvents(),
      logger,
    });

    await expect(
      service.signIn({email: 'demo@example.com', password: 'Password123!'}),
    ).rejects.toMatchObject({
      isAppError: true,
      kind: 'storage',
    });
  });

  it('calls server sign-out best-effort and always clears local session', async () => {
    const post = jest.fn(async () => {
      throw new Error('Offline');
    });
    const tokenStore = createTokenStore(createMemorySecureStorage());
    await tokenStore.saveSession(
      {accessToken: 'id-1', refreshToken: 'ref-1'},
      {uid: 'u1', email: 'demo@example.com'},
    );
    const sessionEvents = createSessionEvents();
    const onUnauthorized = jest.fn();
    sessionEvents.subscribe(onUnauthorized);

    const service = createAuthService({
      httpClient: createFakeHttp(post as unknown as HttpClient['post']),
      tokenStore,
      sessionEvents,
      logger,
    });

    await service.signOut();

    expect(post).toHaveBeenCalledWith('accounts/signout', {
      refreshToken: 'ref-1',
    });
    expect(await tokenStore.getAccessToken()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});
