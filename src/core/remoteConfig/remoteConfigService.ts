import type {FeatureFlags} from '@core/config/env';
import type {HttpClient} from '@core/http/types';
import type {Logger} from '@core/logger/logger';
import type {KeyValueStorage} from '@core/storage/types';
import {isVersionBelow} from './semver';

export type RemoteAppConfig = {
  minSupportedVersion: string;
  latestVersion: string;
  maintenanceMode: boolean;
  maintenanceMessage: string | null;
  storeUrl: {
    ios: string;
    android: string;
  };
  flags: Partial<FeatureFlags>;
};

export type GateReason = 'none' | 'force-update' | 'maintenance';

export type GateOverride = 'force-update' | 'maintenance' | null;

export type GateState = {
  reason: GateReason;
  isSimulated: boolean;
  config: RemoteAppConfig;
};

export const APP_VERSION = '0.0.1';

const CACHE_KEY = 'remoteConfig.cache';

export const DEFAULT_REMOTE_CONFIG: RemoteAppConfig = {
  minSupportedVersion: '0.0.1',
  latestVersion: APP_VERSION,
  maintenanceMode: false,
  maintenanceMessage: null,
  storeUrl: {
    ios: 'https://apps.apple.com',
    android: 'https://play.google.com',
  },
  flags: {},
};

export interface RemoteConfigService {
  fetch(): Promise<RemoteAppConfig>;
  getConfig(): RemoteAppConfig;
  evaluateGate(currentVersion?: string): GateState;
  getGateOverride(): GateOverride;
  setGateOverride(override: GateOverride): void;
  getFeatureFlagOverrides(): Partial<FeatureFlags>;
  setFeatureFlagOverride<K extends keyof FeatureFlags>(
    key: K,
    value: FeatureFlags[K],
  ): void;
  clearFeatureFlagOverrides(): void;
  getEffectiveFlags(baseFlags: FeatureFlags): FeatureFlags;
  subscribe(listener: () => void): () => void;
}

export type RemoteConfigDeps = {
  httpClient: HttpClient;
  kvStorage: KeyValueStorage;
  logger: Logger;
  currentVersion?: string;
};

function readCachedConfig(kvStorage: KeyValueStorage): RemoteAppConfig | null {
  const raw = kvStorage.getString(CACHE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<RemoteAppConfig>;
    return {
      ...DEFAULT_REMOTE_CONFIG,
      ...parsed,
      storeUrl: {
        ...DEFAULT_REMOTE_CONFIG.storeUrl,
        ...(parsed.storeUrl ?? {}),
      },
      flags: {
        ...DEFAULT_REMOTE_CONFIG.flags,
        ...(parsed.flags ?? {}),
      },
    };
  } catch {
    return null;
  }
}

export function createRemoteConfigService(
  deps: RemoteConfigDeps,
): RemoteConfigService {
  const {httpClient, kvStorage, logger, currentVersion = APP_VERSION} = deps;
  let currentConfig: RemoteAppConfig =
    readCachedConfig(kvStorage) ?? DEFAULT_REMOTE_CONFIG;
  let gateOverride: GateOverride = null;
  let flagOverrides: Partial<FeatureFlags> = {};
  const listeners = new Set<() => void>();

  const notify = () => {
    listeners.forEach(listener => listener());
  };

  return {
    async fetch(): Promise<RemoteAppConfig> {
      try {
        const remote = await httpClient.get<RemoteAppConfig>('app/config', {
          skipAuth: true,
        });
        if (remote && typeof remote === 'object') {
          currentConfig = {
            ...DEFAULT_REMOTE_CONFIG,
            ...remote,
            storeUrl: {
              ...DEFAULT_REMOTE_CONFIG.storeUrl,
              ...(remote.storeUrl ?? {}),
            },
            flags: {
              ...DEFAULT_REMOTE_CONFIG.flags,
              ...(remote.flags ?? {}),
            },
          };
          kvStorage.setString(CACHE_KEY, JSON.stringify(currentConfig));
          notify();
        }
      } catch (err) {
        // Fail open so network errors or offline starts never block the app.
        logger.warn(
          'Remote config fetch failed; using cached or default config',
          {
            error: err instanceof Error ? err.message : String(err),
          },
        );
      }
      return currentConfig;
    },

    getConfig(): RemoteAppConfig {
      return currentConfig;
    },

    evaluateGate(version = currentVersion): GateState {
      if (gateOverride === 'maintenance') {
        return {
          reason: 'maintenance',
          isSimulated: true,
          config: currentConfig,
        };
      }
      if (gateOverride === 'force-update') {
        return {
          reason: 'force-update',
          isSimulated: true,
          config: currentConfig,
        };
      }
      if (currentConfig.maintenanceMode) {
        return {
          reason: 'maintenance',
          isSimulated: false,
          config: currentConfig,
        };
      }
      if (isVersionBelow(version, currentConfig.minSupportedVersion)) {
        return {
          reason: 'force-update',
          isSimulated: false,
          config: currentConfig,
        };
      }
      return {
        reason: 'none',
        isSimulated: false,
        config: currentConfig,
      };
    },

    getGateOverride(): GateOverride {
      return gateOverride;
    },

    setGateOverride(override: GateOverride): void {
      gateOverride = override;
      notify();
    },

    getFeatureFlagOverrides(): Partial<FeatureFlags> {
      return {...flagOverrides};
    },

    setFeatureFlagOverride(key, value): void {
      flagOverrides = {...flagOverrides, [key]: value};
      notify();
    },

    clearFeatureFlagOverrides(): void {
      flagOverrides = {};
      notify();
    },

    getEffectiveFlags(baseFlags: FeatureFlags): FeatureFlags {
      return {
        ...baseFlags,
        ...currentConfig.flags,
        ...flagOverrides,
      };
    },

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
