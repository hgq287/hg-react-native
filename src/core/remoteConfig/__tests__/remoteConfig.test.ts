import type {HttpClient} from '@core/http/types';
import {createConsoleLogger} from '@core/logger/logger';
import {createMemoryKeyValueStorage} from '@core/storage';
import {createRemoteConfigService} from '../remoteConfigService';
import {compareSemver, isVersionBelow} from '../semver';

describe('semver helpers', () => {
  it('compares semantic versions accurately', () => {
    expect(compareSemver('1.0.0', '1.0.0')).toBe(0);
    expect(compareSemver('1.2.0', '1.10.0')).toBe(-1);
    expect(compareSemver('2.0.0', '1.9.9')).toBe(1);
    expect(isVersionBelow('0.0.1', '0.1.0')).toBe(true);
    expect(isVersionBelow('1.2.3', '1.2.3')).toBe(false);
  });
});

describe('createRemoteConfigService', () => {
  const baseFlags = {
    enableCrashReporting: false,
    enableMockBanner: true,
    enableForgotPassword: true,
  };

  it('fetches config, caches it, and evaluates force-update and maintenance gates', async () => {
    const kvStorage = createMemoryKeyValueStorage();
    const httpClient = {
      get: jest.fn(async () => ({
        minSupportedVersion: '2.0.0',
        latestVersion: '2.1.0',
        maintenanceMode: false,
        maintenanceMessage: null,
        storeUrl: {
          ios: 'https://apps.apple.com',
          android: 'https://play.google.com',
        },
        flags: {enableCrashReporting: true},
      })),
    } as unknown as HttpClient;

    const service = createRemoteConfigService({
      httpClient,
      kvStorage,
      logger: createConsoleLogger(false),
      currentVersion: '1.0.0',
    });

    await service.fetch();
    expect(service.evaluateGate().reason).toBe('force-update');
    expect(service.evaluateGate('2.0.0').reason).toBe('none');
    expect(service.getEffectiveFlags(baseFlags).enableCrashReporting).toBe(
      true,
    );

    service.setGateOverride('maintenance');
    const simulated = service.evaluateGate('2.0.0');
    expect(simulated.reason).toBe('maintenance');
    expect(simulated.isSimulated).toBe(true);

    service.setFeatureFlagOverride('enableMockBanner', false);
    expect(service.getEffectiveFlags(baseFlags).enableMockBanner).toBe(false);
  });

  it('fails open on network error so startup is never blocked', async () => {
    const service = createRemoteConfigService({
      httpClient: {
        get: jest.fn(async () => {
          throw new Error('Network offline');
        }),
      } as unknown as HttpClient,
      kvStorage: createMemoryKeyValueStorage(),
      logger: createConsoleLogger(false),
    });

    await expect(service.fetch()).resolves.toBeDefined();
    expect(service.evaluateGate().reason).toBe('none');
  });
});
