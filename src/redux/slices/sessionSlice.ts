import {createSlice, PayloadAction} from '@reduxjs/toolkit';

import type {AuthUser} from '@src/types/types';

export type SessionState = {
  user: AuthUser | null;
  isHydrated: boolean;
  pendingDeepLink: string | null;
};

const initialState: SessionState = {
  user: null,
  isHydrated: false,
  pendingDeepLink: null,
};

export const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
    },
    setHydrated(state, action: PayloadAction<boolean>) {
      state.isHydrated = action.payload;
    },
    clearSession(state) {
      state.user = null;
    },
    setPendingDeepLink(state, action: PayloadAction<string | null>) {
      state.pendingDeepLink = action.payload;
    },
  },
});

export const {setSession, setHydrated, clearSession, setPendingDeepLink} =
  sessionSlice.actions;

export default sessionSlice.reducer;
