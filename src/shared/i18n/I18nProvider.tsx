import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {I18n} from 'i18n-js';
import {findBestLanguageTag} from 'react-native-localize';

import type {
  SettingsRepository,
  SupportedLocale,
} from '@core/settings/settingsRepository';
import en from './en.json';
import vi from './vi.json';
import type {TranslateFn, TranslationKey, TranslationParams} from './types';

const translations = {en, vi};

function detectDeviceLocale(): SupportedLocale {
  const best = findBestLanguageTag(Object.keys(translations));
  return best?.languageTag === 'vi' ? 'vi' : 'en';
}

export type I18nContextValue = {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: TranslateFn;
};

const defaultI18n = new I18n(translations);
defaultI18n.enableFallback = true;
defaultI18n.locale = 'en';

export const I18nContext = createContext<I18nContextValue>({
  locale: 'en',
  setLocale: () => {},
  t: (key, params) => defaultI18n.t(key, params),
});

type Props = {
  children: React.ReactNode;
  initialLocale?: SupportedLocale;
  settingsRepo?: SettingsRepository;
};

export function I18nProvider({children, initialLocale, settingsRepo}: Props) {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    if (initialLocale) {
      return initialLocale;
    }
    const saved = settingsRepo?.load().locale;
    return saved ?? detectDeviceLocale();
  });

  const setLocale = useCallback(
    (next: SupportedLocale) => {
      setLocaleState(next);
      settingsRepo?.setLocale(next);
    },
    [settingsRepo],
  );

  const instance = useMemo(() => {
    const i18n = new I18n(translations);
    i18n.enableFallback = true;
    i18n.locale = locale;
    return i18n;
  }, [locale]);

  const t = useCallback<TranslateFn>(
    (key: TranslationKey, params?: TranslationParams) =>
      instance.t(key, params),
    [instance],
  );

  const value = useMemo<I18nContextValue>(
    () => ({locale, setLocale, t}),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation(): I18nContextValue {
  return useContext(I18nContext);
}
