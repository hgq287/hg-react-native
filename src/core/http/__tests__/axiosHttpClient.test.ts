import {AxiosAdapter, AxiosError, AxiosResponse} from 'axios';

import {isAppError} from '@core/errors/appError';
import {createConsoleLogger} from '@core/logger/logger';
import {createSessionEvents} from '@core/session/sessionEvents';
import {createMemorySecureStorage} from '@core/storage/memoryStorage';
import {createAxiosHttpClient} from '../axiosHttpClient';
import {createTokenStore} from '../tokenStore';

function makeResponse<T>(
  config: Parameters<AxiosAdapter>[0],
  status: number,
  data: T,
  headers: Record<string, string> = {'content-type': 'application/json'},
): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: String(status),
    headers,
    config,
  };
}

function makeHttpError(
  config: Parameters<AxiosAdapter>[0],
  status: number,
  data: unknown,
  headers: Record<string, string> = {'content-type': 'application/json'},
): AxiosError {
  return new AxiosError(
    `Request failed with status ${status}`,
    'ERR_BAD_REQUEST',
    config,
    undefined,
    makeResponse(config, status, data, headers),
  );
}

describe('axiosHttpClient', () => {
  const quietLogger = createConsoleLogger(false);

  it('deduplicates parallel 401s into a single rotating refresh call', async () => {
    const secureStorage = createMemorySecureStorage();
    const tokenStore = createTokenStore(secureStorage);
    await tokenStore.saveTokens({
      accessToken: 'expired-token',
      refreshToken: 'refresh-v1',
    });

    const sessionEvents = createSessionEvents();
    const onUnauthorized = jest.fn();
    sessionEvents.subscribe(onUnauthorized);

    let refreshCount = 0;
    const adapter: AxiosAdapter = async config => {
      if (config.url === 'accounts/token/refresh') {
        refreshCount += 1;
        const body =
          typeof config.data === 'string'
            ? JSON.parse(config.data)
            : config.data;
        if (body.refreshToken !== 'refresh-v1') {
          throw makeHttpError(config, 401, {
            code: 'REFRESH_TOKEN_REUSED',
            message: 'Refresh token already rotated',
          });
        }
        return makeResponse(config, 200, {
          idToken: 'fresh-token-v2',
          refreshToken: 'refresh-v2',
        });
      }

      if (config.headers?.Authorization === 'Bearer fresh-token-v2') {
        return makeResponse(config, 200, {ok: true, path: config.url});
      }

      throw makeHttpError(config, 401, {
        code: 'TOKEN_EXPIRED',
        message: 'Token expired',
      });
    };

    const http = createAxiosHttpClient({
      baseURL: 'https://api.example.test/v1',
      tokenStore,
      sessionEvents,
      logger: quietLogger,
      adapter,
      sleep: async () => {},
    });

    const [a, b, c] = await Promise.all([
      http.get<{ok: boolean; path: string}>('me'),
      http.get<{ok: boolean; path: string}>('items'),
      http.get<{ok: boolean; path: string}>('notifications'),
    ]);

    expect(refreshCount).toBe(1);
    expect(a.ok).toBe(true);
    expect(b.path).toBe('items');
    expect(c.path).toBe('notifications');
    expect(await tokenStore.getAccessToken()).toBe('fresh-token-v2');
    expect(await tokenStore.getRefreshToken()).toBe('refresh-v2');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('preserves session when refresh fails with 500 or network error', async () => {
    const tokenStore = createTokenStore(createMemorySecureStorage());
    await tokenStore.saveTokens({
      accessToken: 'expired-token',
      refreshToken: 'valid-refresh',
    });

    const sessionEvents = createSessionEvents();
    const onUnauthorized = jest.fn();
    sessionEvents.subscribe(onUnauthorized);

    const adapter: AxiosAdapter = async config => {
      if (config.url === 'accounts/token/refresh') {
        throw makeHttpError(config, 500, {
          code: 'SERVER_ERROR',
          message: 'Upstream down',
        });
      }
      throw makeHttpError(config, 401, {message: 'Token expired'});
    };

    const http = createAxiosHttpClient({
      baseURL: 'https://api.example.test/v1',
      tokenStore,
      sessionEvents,
      logger: quietLogger,
      adapter,
      maxGetRetries: 0,
    });

    await expect(http.get('me')).rejects.toMatchObject({
      isAppError: true,
      kind: 'server',
      status: 500,
    });

    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(await tokenStore.getRefreshToken()).toBe('valid-refresh');
  });

  it('clears session and notifies all listeners when refresh returns 401', async () => {
    const tokenStore = createTokenStore(createMemorySecureStorage());
    await tokenStore.saveTokens({
      accessToken: 'expired-token',
      refreshToken: 'revoked-refresh',
    });

    const sessionEvents = createSessionEvents();
    const listenerA = jest.fn();
    const listenerB = jest.fn();
    sessionEvents.subscribe(listenerA);
    sessionEvents.subscribe(listenerB);

    const adapter: AxiosAdapter = async config => {
      throw makeHttpError(config, 401, {
        code: 'INVALID_REFRESH',
        message: 'Session expired',
      });
    };

    const http = createAxiosHttpClient({
      baseURL: 'https://api.example.test/v1',
      tokenStore,
      sessionEvents,
      logger: quietLogger,
      adapter,
      maxGetRetries: 0,
    });

    await expect(http.get('me')).rejects.toMatchObject({
      isAppError: true,
      kind: 'unauthorized',
    });

    expect(listenerA).toHaveBeenCalledTimes(1);
    expect(listenerB).toHaveBeenCalledTimes(1);
    expect(await tokenStore.getAccessToken()).toBeNull();
    expect(await tokenStore.getRefreshToken()).toBeNull();
  });

  it('skips refresh when sign-in itself returns 401', async () => {
    const tokenStore = createTokenStore(createMemorySecureStorage());
    await tokenStore.saveTokens({
      accessToken: 'old',
      refreshToken: 'old-refresh',
    });
    const sessionEvents = createSessionEvents();
    const onUnauthorized = jest.fn();
    sessionEvents.subscribe(onUnauthorized);

    let refreshCalled = false;
    const adapter: AxiosAdapter = async config => {
      if (config.url === 'accounts/token/refresh') {
        refreshCalled = true;
      }
      throw makeHttpError(config, 401, {
        code: 'INVALID_CREDENTIALS',
        message: 'Wrong email or password.',
      });
    };

    const http = createAxiosHttpClient({
      baseURL: 'https://api.example.test/v1',
      tokenStore,
      sessionEvents,
      logger: quietLogger,
      adapter,
    });

    await expect(
      http.post('accounts/signin', {email: 'a@b.com', password: 'wrong'}),
    ).rejects.toMatchObject({
      isAppError: true,
      kind: 'unauthorized',
      code: 'INVALID_CREDENTIALS',
      message: 'Wrong email or password.',
    });

    expect(refreshCalled).toBe(false);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('maps timeout errors to AppError(timeout)', async () => {
    const tokenStore = createTokenStore(createMemorySecureStorage());
    const sessionEvents = createSessionEvents();

    const adapter: AxiosAdapter = async config => {
      throw new AxiosError(
        'timeout of 15000ms exceeded',
        'ECONNABORTED',
        config,
      );
    };

    const http = createAxiosHttpClient({
      baseURL: 'https://api.example.test/v1',
      tokenStore,
      sessionEvents,
      logger: quietLogger,
      adapter,
      maxGetRetries: 0,
    });

    await expect(http.get('slow')).rejects.toMatchObject({
      isAppError: true,
      kind: 'timeout',
    });
  });

  it('retries GET on 429 honoring Retry-After header', async () => {
    const tokenStore = createTokenStore(createMemorySecureStorage());
    const sessionEvents = createSessionEvents();
    const delays: number[] = [];

    let attempts = 0;
    const adapter: AxiosAdapter = async config => {
      attempts += 1;
      if (attempts === 1) {
        throw makeHttpError(
          config,
          429,
          {code: 'RATE_LIMITED', message: 'Too many requests'},
          {'content-type': 'application/json', 'retry-after': '2'},
        );
      }
      return makeResponse(config, 200, {items: [1, 2]});
    };

    const http = createAxiosHttpClient({
      baseURL: 'https://api.example.test/v1',
      tokenStore,
      sessionEvents,
      logger: quietLogger,
      adapter,
      sleep: async ms => {
        delays.push(ms);
      },
    });

    const data = await http.get<{items: number[]}>('items');
    expect(data.items).toEqual([1, 2]);
    expect(attempts).toBe(2);
    expect(delays).toEqual([2000]);
  });

  it('handles malformed JSON cleanly as AppError(server)', async () => {
    const tokenStore = createTokenStore(createMemorySecureStorage());
    const sessionEvents = createSessionEvents();

    const adapter: AxiosAdapter = async config =>
      makeResponse(config, 200, '{invalid json', {
        'content-type': 'application/json',
      });

    const http = createAxiosHttpClient({
      baseURL: 'https://api.example.test/v1',
      tokenStore,
      sessionEvents,
      logger: quietLogger,
      adapter,
      maxGetRetries: 0,
    });

    try {
      await http.get('broken');
      throw new Error('Expected failure');
    } catch (err) {
      expect(isAppError(err)).toBe(true);
      if (isAppError(err)) {
        expect(err.kind).toBe('server');
        expect(err.code).toBe('INVALID_JSON');
      }
    }
  });

  it('maps 422 field errors (array and string values) into fieldErrors', async () => {
    const tokenStore = createTokenStore(createMemorySecureStorage());
    const sessionEvents = createSessionEvents();

    const adapter: AxiosAdapter = async config => {
      throw makeHttpError(config, 422, {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        requestId: 'srv_req_1',
        errors: {
          email: ['Email is invalid'],
          password: 'Password is too short',
        },
      });
    };

    const http = createAxiosHttpClient({
      baseURL: 'https://api.example.test/v1',
      tokenStore,
      sessionEvents,
      logger: quietLogger,
      adapter,
    });

    await expect(http.post('accounts/signin', {})).rejects.toMatchObject({
      isAppError: true,
      kind: 'validation',
      status: 422,
      requestId: 'srv_req_1',
      fieldErrors: {
        email: 'Email is invalid',
        password: 'Password is too short',
      },
    });
  });

  it('reports storage error when tokenStore fails to persist', async () => {
    const failingStorage = createMemorySecureStorage({failWrites: true});
    const tokenStore = createTokenStore(failingStorage);
    const res = await tokenStore.saveSession(
      {accessToken: 'a', refreshToken: 'r'},
      {uid: 'u1', email: 'a@b.com'},
    );
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.kind).toBe('storage');
    }
  });
});
