import {createMemoryKeyValueStorage} from '@core/storage/memoryStorage';
import {createSettingsRepository} from '../settingsRepository';

describe('settingsRepository', () => {
  it('returns sensible defaults when storage is empty', () => {
    const repo = createSettingsRepository(createMemoryKeyValueStorage());
    expect(repo.load()).toEqual({
      appearance: 'system',
      locale: null,
      onboardingDone: false,
      biometricLockEnabled: false,
      lastEmail: null,
    });
  });

  it('persists and resets settings values', () => {
    const repo = createSettingsRepository(createMemoryKeyValueStorage());
    repo.setAppearance('dark');
    repo.setLocale('vi');
    repo.setOnboardingDone(true);
    repo.setBiometricLockEnabled(true);
    repo.setLastEmail('demo@example.com');

    expect(repo.load()).toEqual({
      appearance: 'dark',
      locale: 'vi',
      onboardingDone: true,
      biometricLockEnabled: true,
      lastEmail: 'demo@example.com',
    });

    repo.reset();
    expect(repo.load().appearance).toBe('system');
    expect(repo.load().locale).toBeNull();
  });

  it('ignores invalid stored values safely', () => {
    const storage = createMemoryKeyValueStorage();
    storage.setString('settings.appearance', 'neon');
    storage.setString('settings.locale', 'fr');

    const repo = createSettingsRepository(storage);
    expect(repo.load().appearance).toBe('system');
    expect(repo.load().locale).toBeNull();
  });
});
