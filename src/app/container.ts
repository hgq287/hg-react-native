import {AppConfig, getAppConfig} from '@core/config/env';
import {createAxiosHttpClient} from '@core/http/axiosHttpClient';
import {createTokenStore, TokenStore} from '@core/http/tokenStore';
import type {HttpClient} from '@core/http/types';
import {
  CrashReporter,
  createConsoleLogger,
  createCrashReporter,
  Logger,
} from '@core/logger/logger';
import {
  createDefaultNetworkMonitor,
  NetworkMonitor,
} from '@core/network/networkMonitor';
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

export interface AppContainer {
  config: AppConfig;
  logger: Logger;
  crashReporter: CrashReporter;
  secureStorage: SecureStorage;
  kvStorage: KeyValueStorage;
  settingsRepo: SettingsRepository;
  tokenStore: TokenStore;
  sessionEvents: SessionEvents;
  httpClient: HttpClient;
  authService: AuthService;
  networkMonitor: NetworkMonitor;
}

export type AppContainerOverrides = Partial<AppContainer>;

export function createAppContainer(
  overrides: AppContainerOverrides = {},
): AppContainer {
  const config = overrides.config ?? getAppConfig();
  const logger =
    overrides.logger ??
    createConsoleLogger(
      config.appEnv !== 'production' && typeof __DEV__ !== 'undefined'
        ? __DEV__
        : false,
    );
  const crashReporter =
    overrides.crashReporter ??
    createCrashReporter(config.features.enableCrashReporting, logger);
  const secureStorage = overrides.secureStorage ?? createKeychainStorage();
  const kvStorage = overrides.kvStorage ?? createMmkvStorage();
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

  return {
    config,
    logger,
    crashReporter,
    secureStorage,
    kvStorage,
    settingsRepo,
    tokenStore,
    sessionEvents,
    httpClient,
    authService,
    networkMonitor,
  };
}
