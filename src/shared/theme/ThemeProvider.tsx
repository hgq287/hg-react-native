import React, {createContext, useCallback, useMemo, useState} from 'react';
import {useColorScheme} from 'react-native';

import type {
  AppearanceMode,
  SettingsRepository,
} from '@core/settings/settingsRepository';
import {AppTheme, darkTheme, lightTheme} from './themes';

export type ThemeContextValue = {
  theme: AppTheme;
  mode: AppearanceMode;
  isDark: boolean;
  setMode: (mode: AppearanceMode) => void;
};

export const ThemeContext = createContext<ThemeContextValue>({
  theme: lightTheme,
  mode: 'system',
  isDark: false,
  setMode: () => {},
});

type Props = {
  children: React.ReactNode;
  initialMode?: AppearanceMode;
  settingsRepo?: SettingsRepository;
};

export function ThemeProvider({children, initialMode, settingsRepo}: Props) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<AppearanceMode>(() => {
    if (initialMode) {
      return initialMode;
    }
    return settingsRepo ? settingsRepo.load().appearance : 'system';
  });

  const setMode = useCallback(
    (next: AppearanceMode) => {
      setModeState(next);
      settingsRepo?.setAppearance(next);
    },
    [settingsRepo],
  );

  const isDark =
    mode === 'dark' || (mode === 'system' && systemScheme === 'dark');

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: isDark ? darkTheme : lightTheme,
      mode,
      isDark,
      setMode,
    }),
    [isDark, mode, setMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
