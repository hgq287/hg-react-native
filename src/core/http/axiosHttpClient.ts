import axios, {
  AxiosAdapter,
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

import {
  AppError,
  AppErrorKind,
  createAppError,
  FieldErrors,
} from '@core/errors/appError';
import type {Logger} from '@core/logger/logger';
import type {SessionEvents} from '@core/session/sessionEvents';
import {createRefreshCoordinator, RefreshOutcome} from './refreshCoordinator';
import type {TokenStore} from './tokenStore';
import type {HttpClient, HttpRequestConfig, HttpResponse} from './types';

type InternalConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _skipAuth?: boolean;
  _requestId?: string;
};

const AUTH_EXEMPT_PATHS = [
  'accounts/signin',
  'accounts/signup',
  'accounts/token/refresh',
  'accounts/password/forgot',
];

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);
const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_MAX_GET_RETRIES = 2;
const DEFAULT_BASE_RETRY_DELAY_MS = 200;

export type AxiosHttpClientOptions = {
  baseURL: string;
  tokenStore: TokenStore;
  sessionEvents: SessionEvents;
  logger: Logger;
  timeoutMs?: number;
  maxGetRetries?: number;
  baseRetryDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
  adapter?: AxiosAdapter;
};

function createRequestId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `req_${Date.now().toString(36)}_${rand}`;
}

function isAuthExemptPath(url?: string): boolean {
  if (!url) {
    return false;
  }
  const normalized = url.replace(/^\/+/, '').split('?')[0];
  return AUTH_EXEMPT_PATHS.some(
    path => normalized === path || normalized.endsWith(`/${path}`),
  );
}

function parseRetryAfterMs(
  headers?: Record<string, unknown>,
): number | undefined {
  if (!headers) {
    return undefined;
  }
  const raw = headers['retry-after'] ?? headers['Retry-After'];
  if (raw === undefined || raw === null) {
    return undefined;
  }
  const asSeconds = Number(raw);
  if (Number.isFinite(asSeconds) && asSeconds >= 0) {
    return asSeconds * 1000;
  }
  const asDate = Date.parse(String(raw));
  if (!Number.isNaN(asDate)) {
    return Math.max(0, asDate - Date.now());
  }
  return undefined;
}

function normalizeFieldErrors(
  raw: Record<string, unknown>,
): FieldErrors | undefined {
  const result: FieldErrors = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') {
      result[key] = value;
    } else if (Array.isArray(value) && typeof value[0] === 'string') {
      result[key] = value[0];
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

function statusToKind(status: number): AppErrorKind {
  if (status === 401) {
    return 'unauthorized';
  }
  if (status === 403) {
    return 'forbidden';
  }
  if (status === 404) {
    return 'not_found';
  }
  if (status === 409) {
    return 'conflict';
  }
  if (status === 422 || status === 400) {
    return 'validation';
  }
  if (status === 429) {
    return 'rate_limited';
  }
  if (status >= 500) {
    return 'server';
  }
  return 'unknown';
}

export function mapAxiosErrorToAppError(
  error: unknown,
  fallbackRequestId?: string,
): AppError {
  if (!axios.isAxiosError(error)) {
    return createAppError({
      kind: 'unknown',
      message:
        error instanceof Error
          ? error.message
          : 'Unexpected network error occurred.',
      requestId: fallbackRequestId,
      cause: error,
    });
  }

  const axiosErr = error as AxiosError<Record<string, unknown>>;
  const config = axiosErr.config as InternalConfig | undefined;
  const requestId = config?._requestId ?? fallbackRequestId;

  if (
    axiosErr.code === 'ECONNABORTED' ||
    axiosErr.code === 'ETIMEDOUT' ||
    /timeout/i.test(axiosErr.message)
  ) {
    return createAppError({
      kind: 'timeout',
      code: 'REQUEST_TIMEOUT',
      message: 'The request timed out. Please try again.',
      requestId,
      cause: error,
    });
  }

  if (!axiosErr.response) {
    return createAppError({
      kind: 'network',
      code: 'NETWORK_ERROR',
      message: 'Could not reach the server. Check your internet connection.',
      requestId,
      cause: error,
    });
  }

  const {status, data, headers} = axiosErr.response;
  const retryAfterMs = parseRetryAfterMs(headers as Record<string, unknown>);

  let code: string | undefined;
  let message = axiosErr.message || `Request failed with status ${status}.`;
  let fieldErrors: FieldErrors | undefined;
  let bodyRequestId: string | undefined;

  if (data && typeof data === 'object') {
    if (typeof data.code === 'string') {
      code = data.code;
    }
    if (typeof data.message === 'string' && data.message.trim() !== '') {
      message = data.message;
    }
    if (typeof data.requestId === 'string') {
      bodyRequestId = data.requestId;
    }
    if (data.errors && typeof data.errors === 'object') {
      fieldErrors = normalizeFieldErrors(
        data.errors as Record<string, unknown>,
      );
    }
  }

  return createAppError({
    kind: statusToKind(status),
    status,
    code,
    message,
    fieldErrors,
    requestId: bodyRequestId ?? requestId,
    retryAfterMs,
    cause: error,
  });
}

function normalizeHeaders(
  headers: AxiosResponse['headers'],
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!headers) {
    return out;
  }
  for (const [key, val] of Object.entries(headers)) {
    if (val !== undefined && val !== null) {
      out[key.toLowerCase()] = String(val);
    }
  }
  return out;
}

function ensureParsedJsonResponse<T>(
  response: AxiosResponse<T>,
  requestId: string,
): T {
  const contentType = String(
    response.headers?.['content-type'] ??
      response.headers?.['Content-Type'] ??
      '',
  ).toLowerCase();

  if (
    contentType.includes('application/json') &&
    typeof response.data === 'string' &&
    response.data.trim() !== ''
  ) {
    try {
      return JSON.parse(response.data) as T;
    } catch (cause) {
      throw createAppError({
        kind: 'server',
        status: response.status,
        code: 'INVALID_JSON',
        message: 'The server returned an unreadable response.',
        requestId,
        cause,
      });
    }
  }

  return response.data;
}

const defaultSleep = (ms: number) =>
  new Promise<void>(resolve => {
    setTimeout(resolve, ms);
  });

export function createAxiosHttpClient(
  options: AxiosHttpClientOptions,
): HttpClient {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxGetRetries = options.maxGetRetries ?? DEFAULT_MAX_GET_RETRIES;
  const baseRetryDelayMs =
    options.baseRetryDelayMs ?? DEFAULT_BASE_RETRY_DELAY_MS;
  const sleep = options.sleep ?? defaultSleep;

  const client: AxiosInstance = axios.create({
    baseURL: options.baseURL,
    timeout: timeoutMs,
    adapter: options.adapter,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  const refreshClient: AxiosInstance = axios.create({
    baseURL: options.baseURL,
    timeout: timeoutMs,
    adapter: options.adapter,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  const refreshCoordinator = createRefreshCoordinator(
    async (): Promise<RefreshOutcome> => {
      const refreshToken = await options.tokenStore.getRefreshToken();
      if (!refreshToken) {
        await options.tokenStore.clear();
        options.sessionEvents.notifyUnauthorized();
        return {status: 'unauthorized'};
      }

      try {
        const res = await refreshClient.post<{
          idToken?: string;
          refreshToken?: string;
        }>('accounts/token/refresh', {refreshToken});

        const body = ensureParsedJsonResponse(res, 'refresh');
        if (!body?.idToken) {
          await options.tokenStore.clear();
          options.sessionEvents.notifyUnauthorized();
          return {status: 'unauthorized'};
        }

        const saveResult = await options.tokenStore.saveTokens({
          accessToken: body.idToken,
          refreshToken: body.refreshToken,
        });
        if (!saveResult.ok) {
          options.logger.error('Failed to persist refreshed tokens', {
            code: saveResult.error.code,
          });
          return {status: 'transient_error', error: saveResult.error};
        }

        return {status: 'refreshed', accessToken: body.idToken};
      } catch (err) {
        const mapped = mapAxiosErrorToAppError(err);
        // Only sign out when the server explicitly rejects the refresh token.
        if (mapped.status === 401 || mapped.status === 403) {
          await options.tokenStore.clear();
          options.sessionEvents.notifyUnauthorized();
          return {status: 'unauthorized'};
        }
        // Keep session intact on offline, timeout, or 5xx errors.
        options.logger.warn('Token refresh failed due to transient error', {
          kind: mapped.kind,
          status: mapped.status,
        });
        return {status: 'transient_error', error: mapped};
      }
    },
  );

  client.interceptors.request.use(async rawConfig => {
    const reqConfig = rawConfig as InternalConfig;
    const requestId = reqConfig._requestId ?? createRequestId();
    reqConfig._requestId = requestId;
    reqConfig.headers['X-Request-Id'] = requestId;

    if (!reqConfig._skipAuth && !isAuthExemptPath(reqConfig.url)) {
      const token = await options.tokenStore.getAccessToken();
      if (token) {
        reqConfig.headers.Authorization = `Bearer ${token}`;
      }
    }

    options.logger.debug('HTTP request', {
      method: reqConfig.method?.toUpperCase(),
      url: reqConfig.url,
      requestId,
      headers: reqConfig.headers,
    });

    return reqConfig;
  });

  client.interceptors.response.use(
    response => {
      const reqConfig = response.config as InternalConfig;
      options.logger.debug('HTTP response', {
        status: response.status,
        url: reqConfig.url,
        requestId: reqConfig._requestId,
      });
      return response;
    },
    async error => {
      const axiosErr = error as AxiosError;
      const original = axiosErr.config as InternalConfig | undefined;

      if (
        axiosErr.response?.status === 401 &&
        original &&
        !original._retry &&
        !original._skipAuth &&
        !isAuthExemptPath(original.url)
      ) {
        original._retry = true;
        const outcome = await refreshCoordinator.refresh();
        if (outcome.status === 'refreshed') {
          original.headers.Authorization = `Bearer ${outcome.accessToken}`;
          return client(original);
        }
        if (outcome.status === 'transient_error') {
          return Promise.reject(outcome.error);
        }
      }

      return Promise.reject(error);
    },
  );

  async function executeWithRetry<T>(
    config: HttpRequestConfig,
  ): Promise<HttpResponse<T>> {
    const method = (config.method ?? 'GET').toUpperCase();
    const requestId = createRequestId();
    const maxAttempts = method === 'GET' ? maxGetRetries + 1 : 1;

    let lastError: AppError | null = null;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const axiosConfig: InternalConfig = {
          url: config.url,
          method,
          params: config.params,
          data: config.data,
          timeout: config.timeoutMs ?? timeoutMs,
          headers: (config.headers ?? {}) as InternalConfig['headers'],
          _skipAuth: config.skipAuth,
          _requestId: requestId,
        };
        const response = await client.request<T>(axiosConfig);
        const parsedData = ensureParsedJsonResponse(response, requestId);
        return {
          status: response.status,
          data: parsedData,
          headers: normalizeHeaders(response.headers),
          requestId,
        };
      } catch (err) {
        const appError =
          typeof err === 'object' &&
          err !== null &&
          'isAppError' in err &&
          (err as AppError).isAppError
            ? (err as AppError)
            : mapAxiosErrorToAppError(err, requestId);

        lastError = appError;

        const isRetryable =
          method === 'GET' &&
          attempt < maxAttempts - 1 &&
          (appError.kind === 'network' ||
            appError.kind === 'timeout' ||
            (appError.status !== undefined &&
              RETRYABLE_STATUSES.has(appError.status)));

        if (!isRetryable) {
          throw appError;
        }

        const jitter = Math.floor(Math.random() * 50);
        const delayMs =
          appError.retryAfterMs !== undefined
            ? appError.retryAfterMs
            : baseRetryDelayMs * Math.pow(2, attempt) + jitter;

        options.logger.warn('Retrying GET request', {
          url: config.url,
          attempt: attempt + 1,
          delayMs,
          kind: appError.kind,
          status: appError.status,
        });

        await sleep(delayMs);
      }
    }

    throw (
      lastError ??
      createAppError({
        kind: 'unknown',
        message: 'Request failed.',
        requestId,
      })
    );
  }

  type ShortConfig = Omit<HttpRequestConfig, 'url' | 'method' | 'data'>;

  return {
    request: executeWithRetry,
    async get<T>(url: string, config?: ShortConfig) {
      const res = await executeWithRetry<T>({...config, url, method: 'GET'});
      return res.data;
    },
    async post<T>(url: string, data?: unknown, config?: ShortConfig) {
      const res = await executeWithRetry<T>({
        ...config,
        url,
        method: 'POST',
        data,
      });
      return res.data;
    },
    async put<T>(url: string, data?: unknown, config?: ShortConfig) {
      const res = await executeWithRetry<T>({
        ...config,
        url,
        method: 'PUT',
        data,
      });
      return res.data;
    },
    async patch<T>(url: string, data?: unknown, config?: ShortConfig) {
      const res = await executeWithRetry<T>({
        ...config,
        url,
        method: 'PATCH',
        data,
      });
      return res.data;
    },
    async delete<T>(url: string, config?: ShortConfig) {
      const res = await executeWithRetry<T>({
        ...config,
        url,
        method: 'DELETE',
      });
      return res.data;
    },
  };
}
