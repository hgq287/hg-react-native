import NativeConfig from 'react-native-config';

export type AppEnv = 'development' | 'staging' | 'production';

export type FeatureFlags = {
  enableCrashReporting: boolean;
  enableMockBanner: boolean;
  enableForgotPassword: boolean;
};

export type AppConfig = {
  appEnv: AppEnv;
  apiBaseUrl: string;
  apiNamespace: string;
  apiUrl: string;
  features: FeatureFlags;
};

export type RawEnv = {
  APP_ENV?: string;
  API_BASE_URL?: string;
  API_NAMESPACE?: string;
  FEATURE_CRASH_REPORTING?: string;
  FEATURE_MOCK_BANNER?: string;
  FEATURE_FORGOT_PASSWORD?: string;
};

const VALID_ENVS: ReadonlySet<string> = new Set([
  'development',
  'staging',
  'production',
]);

function parseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined || value.trim() === '') {
    return defaultValue;
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') {
    return true;
  }
  if (normalized === 'false' || normalized === '0' || normalized === 'no') {
    return false;
  }
  return defaultValue;
}

function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) {
    throw new Error(
      `Invalid API_BASE_URL "${rawUrl}". Expected an http:// or https:// URL.`,
    );
  }
  return trimmed;
}

export function parseAppConfig(raw: RawEnv): AppConfig {
  const rawEnv = (raw.APP_ENV ?? 'development').trim().toLowerCase();
  if (!VALID_ENVS.has(rawEnv)) {
    throw new Error(
      `Invalid APP_ENV "${raw.APP_ENV}". Expected development, staging, or production.`,
    );
  }
  const appEnv = rawEnv as AppEnv;

  if (!raw.API_BASE_URL || raw.API_BASE_URL.trim() === '') {
    throw new Error(
      'Missing API_BASE_URL in environment config. Copy .env.example to .env and set API_BASE_URL.',
    );
  }

  const apiBaseUrl = normalizeUrl(raw.API_BASE_URL);
  const apiNamespace = (raw.API_NAMESPACE ?? 'v1')
    .trim()
    .replace(/^\/+|\/+$/g, '');

  const apiUrl = apiNamespace ? `${apiBaseUrl}/${apiNamespace}` : apiBaseUrl;

  return {
    appEnv,
    apiBaseUrl,
    apiNamespace,
    apiUrl,
    features: {
      enableCrashReporting: parseBool(
        raw.FEATURE_CRASH_REPORTING,
        appEnv !== 'development',
      ),
      enableMockBanner: parseBool(
        raw.FEATURE_MOCK_BANNER,
        appEnv === 'development',
      ),
      enableForgotPassword: parseBool(raw.FEATURE_FORGOT_PASSWORD, true),
    },
  };
}

let cachedConfig: AppConfig | null = null;

export function getAppConfig(): AppConfig {
  if (!cachedConfig) {
    cachedConfig = parseAppConfig(NativeConfig ?? {});
  }
  return cachedConfig;
}

export function resetAppConfigCache(): void {
  cachedConfig = null;
}
