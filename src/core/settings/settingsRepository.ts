import type {KeyValueStorage} from '@core/storage/types';

export type AppearanceMode = 'system' | 'light' | 'dark';
export type SupportedLocale = 'en' | 'vi';

export type AppSettings = {
  appearance: AppearanceMode;
  locale: SupportedLocale | null;
  onboardingDone: boolean;
  biometricLockEnabled: boolean;
  lastEmail: string | null;
};

export interface SettingsRepository {
  load(): AppSettings;
  setAppearance(mode: AppearanceMode): void;
  setLocale(locale: SupportedLocale | null): void;
  setOnboardingDone(done: boolean): void;
  setBiometricLockEnabled(enabled: boolean): void;
  setLastEmail(email: string | null): void;
  reset(): void;
}

const KEYS = {
  appearance: 'settings.appearance',
  locale: 'settings.locale',
  onboardingDone: 'settings.onboardingDone',
  biometricLockEnabled: 'settings.biometricLockEnabled',
  lastEmail: 'settings.lastEmail',
} as const;

const VALID_APPEARANCE = new Set<AppearanceMode>(['system', 'light', 'dark']);
const VALID_LOCALES = new Set<SupportedLocale>(['en', 'vi']);

export function createSettingsRepository(
  storage: KeyValueStorage,
): SettingsRepository {
  return {
    load(): AppSettings {
      const rawAppearance = storage.getString(KEYS.appearance);
      const appearance: AppearanceMode =
        rawAppearance && VALID_APPEARANCE.has(rawAppearance as AppearanceMode)
          ? (rawAppearance as AppearanceMode)
          : 'system';

      const rawLocale = storage.getString(KEYS.locale);
      const locale: SupportedLocale | null =
        rawLocale && VALID_LOCALES.has(rawLocale as SupportedLocale)
          ? (rawLocale as SupportedLocale)
          : null;

      return {
        appearance,
        locale,
        onboardingDone: storage.getBoolean(KEYS.onboardingDone) ?? false,
        biometricLockEnabled:
          storage.getBoolean(KEYS.biometricLockEnabled) ?? false,
        lastEmail: storage.getString(KEYS.lastEmail) ?? null,
      };
    },

    setAppearance(mode) {
      storage.setString(KEYS.appearance, mode);
    },

    setLocale(locale) {
      if (locale === null) {
        storage.delete(KEYS.locale);
      } else {
        storage.setString(KEYS.locale, locale);
      }
    },

    setOnboardingDone(done) {
      storage.setBoolean(KEYS.onboardingDone, done);
    },

    setBiometricLockEnabled(enabled) {
      storage.setBoolean(KEYS.biometricLockEnabled, enabled);
    },

    setLastEmail(email) {
      if (!email) {
        storage.delete(KEYS.lastEmail);
      } else {
        storage.setString(KEYS.lastEmail, email);
      }
    },

    reset() {
      storage.delete(KEYS.appearance);
      storage.delete(KEYS.locale);
      storage.delete(KEYS.onboardingDone);
      storage.delete(KEYS.biometricLockEnabled);
      storage.delete(KEYS.lastEmail);
    },
  };
}
