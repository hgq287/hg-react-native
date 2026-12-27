import {AppConfig, getAppConfig} from '@core/config/env';
import {createAxiosHttpClient} from '@core/http/axiosHttpClient';
import {createTokenStore, TokenStore} from '@core/http/tokenStore';
import type {HttpClient} from '@core/http/types';
import {createConsoleLogger, Logger} from '@core/logger/logger';
import {
  createDefaultNetworkMonitor,
  NetworkMonitor,
} from '@core/network/networkMonitor';
import {
  createMockPushAdapter,
  createPushRegistrationService,
  PushNotificationAdapter,
  PushRegistrationService,
} from '@core/notifications';
import {createOfflineMutationQueue, OfflineMutationQueue} from '@core/offline';
import {
  createRemoteConfigService,
  RemoteConfigService,
} from '@core/remoteConfig';
import {
  BiometricLockService,
  createBiometricLockService,
} from '@core/security/biometricLock';
import {createSessionEvents, SessionEvents} from '@core/session/sessionEvents';
import {
  createSettingsRepository,
  SettingsRepository,
} from '@core/settings/settingsRepository';
import {AuthService, createAuthService} from '@core/services/authService';
import {
  createKeychainStorage,
  createMmkvStorage,
  KeyValueStorage,
  SecureStorage,
} from '@core/storage';
import {
  AnalyticsTracker,
  CrashReporter,
  createConsoleTelemetry,
  TelemetryBuffer,
} from '@core/telemetry';

export const DEV_API_BASE_URL_OVERRIDE_KEY = 'dev.apiBaseUrlOverride';

export interface AppContainer {
  config: AppConfig;
  logger: Logger;
  crashReporter: CrashReporter;
  analytics: AnalyticsTracker;
  telemetryBuffer: TelemetryBuffer;
  secureStorage: SecureStorage;
  kvStorage: KeyValueStorage;
  settingsRepo: SettingsRepository;
  tokenStore: TokenStore;
  sessionEvents: SessionEvents;
  httpClient: HttpClient;
  authService: AuthService;
  networkMonitor: NetworkMonitor;
  remoteConfig: RemoteConfigService;
  pushAdapter: PushNotificationAdapter;
  pushRegistration: PushRegistrationService;
  biometricLock: BiometricLockService;
  offlineQueue: OfflineMutationQueue;
}

export type AppContainerOverrides = Partial<AppContainer>;

function resolveEffectiveConfig(
  baseConfig: AppConfig,
  kvStorage: KeyValueStorage,
): AppConfig {
  const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
  if (!isDev) {
    return baseConfig;
  }
  const overrideBaseUrl = kvStorage
    .getString(DEV_API_BASE_URL_OVERRIDE_KEY)
    ?.trim()
    .replace(/\/+$/, '');
  if (!overrideBaseUrl || !/^https?:\/\//i.test(overrideBaseUrl)) {
    return baseConfig;
  }
  return {
    ...baseConfig,
    apiBaseUrl: overrideBaseUrl,
    apiUrl: `${overrideBaseUrl}/${baseConfig.apiNamespace}`,
  };
}

export function createAppContainer(
  overrides: AppContainerOverrides = {},
): AppContainer {
  const kvStorage = overrides.kvStorage ?? createMmkvStorage();
  const baseConfig = overrides.config ?? getAppConfig();
  const config = resolveEffectiveConfig(baseConfig, kvStorage);
  const isDev =
    config.appEnv !== 'production' && typeof __DEV__ !== 'undefined'
      ? __DEV__
      : false;
  const logger = overrides.logger ?? createConsoleLogger(isDev);
  const defaultTelemetry = createConsoleTelemetry(logger, {
    enabled: config.features.enableCrashReporting || isDev,
  });
  const crashReporter =
    overrides.crashReporter ?? defaultTelemetry.crashReporter;
  const analytics = overrides.analytics ?? defaultTelemetry.analytics;
  const telemetryBuffer = overrides.telemetryBuffer ?? defaultTelemetry.buffer;
  const secureStorage = overrides.secureStorage ?? createKeychainStorage();
  const settingsRepo =
    overrides.settingsRepo ?? createSettingsRepository(kvStorage);
  const tokenStore = overrides.tokenStore ?? createTokenStore(secureStorage);
  const sessionEvents = overrides.sessionEvents ?? createSessionEvents();
  const httpClient =
    overrides.httpClient ??
    createAxiosHttpClient({
      baseURL: config.apiUrl,
      tokenStore,
      sessionEvents,
      logger,
    });
  const authService =
    overrides.authService ??
    createAuthService({
      httpClient,
      tokenStore,
      sessionEvents,
      logger,
    });
  const networkMonitor =
    overrides.networkMonitor ?? createDefaultNetworkMonitor(true);
  const remoteConfig =
    overrides.remoteConfig ??
    createRemoteConfigService({
      httpClient,
      kvStorage,
      logger,
    });
  const pushAdapter = overrides.pushAdapter ?? createMockPushAdapter();
  const pushRegistration =
    overrides.pushRegistration ??
    createPushRegistrationService({
      httpClient,
      pushAdapter,
      logger,
    });
  const biometricLock = overrides.biometricLock ?? createBiometricLockService();
  const offlineQueue =
    overrides.offlineQueue ??
    createOfflineMutationQueue({
      kvStorage,
      httpClient,
      networkMonitor,
      logger,
    });

  return {
    config,
    logger,
    crashReporter,
    analytics,
    telemetryBuffer,
    secureStorage,
    kvStorage,
    settingsRepo,
    tokenStore,
    sessionEvents,
    httpClient,
    authService,
    networkMonitor,
    remoteConfig,
    pushAdapter,
    pushRegistration,
    biometricLock,
    offlineQueue,
  };
}
