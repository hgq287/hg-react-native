import {createSlice, PayloadAction} from '@reduxjs/toolkit';

import type {
  AppearanceMode,
  SupportedLocale,
} from '@core/settings/settingsRepository';

export type PreferencesState = {
  appearance: AppearanceMode;
  locale: SupportedLocale | null;
  onboardingDone: boolean;
};

const initialState: PreferencesState = {
  appearance: 'system',
  locale: null,
  onboardingDone: false,
};

export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    hydratePreferences(state, action: PayloadAction<PreferencesState>) {
      state.appearance = action.payload.appearance;
      state.locale = action.payload.locale;
      state.onboardingDone = action.payload.onboardingDone;
    },
    setAppearancePreference(state, action: PayloadAction<AppearanceMode>) {
      state.appearance = action.payload;
    },
    setLocalePreference(state, action: PayloadAction<SupportedLocale | null>) {
      state.locale = action.payload;
    },
  },
});

export const {
  hydratePreferences,
  setAppearancePreference,
  setLocalePreference,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
