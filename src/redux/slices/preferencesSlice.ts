import {createSlice, PayloadAction} from '@reduxjs/toolkit';

import type {
  AppearanceMode,
  SupportedLocale,
} from '@core/settings/settingsRepository';

export type PreferencesState = {
  appearance: AppearanceMode;
  locale: SupportedLocale | null;
  onboardingDone: boolean;
  biometricLockEnabled: boolean;
};

const initialState: PreferencesState = {
  appearance: 'system',
  locale: null,
  onboardingDone: false,
  biometricLockEnabled: false,
};

export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    hydratePreferences(
      state,
      action: PayloadAction<
        Omit<PreferencesState, 'biometricLockEnabled'> & {
          biometricLockEnabled?: boolean;
        }
      >,
    ) {
      state.appearance = action.payload.appearance;
      state.locale = action.payload.locale;
      state.onboardingDone = action.payload.onboardingDone;
      state.biometricLockEnabled = action.payload.biometricLockEnabled ?? false;
    },
    setAppearancePreference(state, action: PayloadAction<AppearanceMode>) {
      state.appearance = action.payload;
    },
    setLocalePreference(state, action: PayloadAction<SupportedLocale | null>) {
      state.locale = action.payload;
    },
    setOnboardingDonePreference(state, action: PayloadAction<boolean>) {
      state.onboardingDone = action.payload;
    },
    setBiometricLockPreference(state, action: PayloadAction<boolean>) {
      state.biometricLockEnabled = action.payload;
    },
  },
});

export const {
  hydratePreferences,
  setAppearancePreference,
  setLocalePreference,
  setOnboardingDonePreference,
  setBiometricLockPreference,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
