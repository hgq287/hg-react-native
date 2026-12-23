import {parseAppConfig} from '../env';

describe('parseAppConfig', () => {
  it('parses valid development config with defaults', () => {
    const config = parseAppConfig({
      API_BASE_URL: 'http://localhost:4106/',
    });

    expect(config.appEnv).toBe('development');
    expect(config.apiBaseUrl).toBe('http://localhost:4106');
    expect(config.apiNamespace).toBe('v1');
    expect(config.apiUrl).toBe('http://localhost:4106/v1');
    expect(config.features.enableMockBanner).toBe(true);
    expect(config.features.enableCrashReporting).toBe(false);
    expect(config.features.enableForgotPassword).toBe(true);
  });

  it('parses production config and explicit feature flags', () => {
    const config = parseAppConfig({
      APP_ENV: 'production',
      API_BASE_URL: 'https://api.example.com',
      API_NAMESPACE: '/v2/',
      FEATURE_CRASH_REPORTING: 'true',
      FEATURE_MOCK_BANNER: 'false',
      FEATURE_FORGOT_PASSWORD: 'false',
    });

    expect(config.appEnv).toBe('production');
    expect(config.apiUrl).toBe('https://api.example.com/v2');
    expect(config.features.enableCrashReporting).toBe(true);
    expect(config.features.enableMockBanner).toBe(false);
    expect(config.features.enableForgotPassword).toBe(false);
  });

  it('throws when API_BASE_URL is missing', () => {
    expect(() => parseAppConfig({})).toThrow(/Missing API_BASE_URL/);
  });

  it('throws when API_BASE_URL is invalid', () => {
    expect(() => parseAppConfig({API_BASE_URL: 'not-a-url'})).toThrow(
      /Invalid API_BASE_URL/,
    );
  });

  it('throws when APP_ENV is invalid', () => {
    expect(() =>
      parseAppConfig({
        APP_ENV: 'qa',
        API_BASE_URL: 'https://api.example.com',
      }),
    ).toThrow(/Invalid APP_ENV/);
  });
});
