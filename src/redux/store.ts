import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';

import type {AppContainer} from '@app/container';
import {baseApi} from '@core/api/baseApi';
import {preferencesSlice} from './slices/preferencesSlice';
import {sessionSlice} from './slices/sessionSlice';

const rootReducer = combineReducers({
  session: sessionSlice.reducer,
  preferences: preferencesSlice.reducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export function createAppStore(container: Pick<AppContainer, 'httpClient'>) {
  return configureStore({
    reducer: rootReducer,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: {
            httpClient: container.httpClient,
          },
        },
      }).concat(baseApi.middleware),
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore['dispatch'];

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<AppState> = useSelector;

export const selectSessionUser = (state: AppState) => state.session.user;
export const selectIsHydrated = (state: AppState) => state.session.isHydrated;
export const selectIsAuthenticated = (state: AppState) =>
  Boolean(state.session.user);
export const selectPendingDeepLink = (state: AppState) =>
  state.session.pendingDeepLink;
export const selectPreferences = (state: AppState) => state.preferences;
