import {useCallback, useEffect, useState} from 'react';

import {useContainer} from '@app/ContainerContext';
import {baseApi} from '@core/api/baseApi';
import {hydratePreferences} from '@redux/slices/preferencesSlice';
import {
  clearSession,
  setHydrated,
  setSession,
} from '@redux/slices/sessionSlice';
import {useAppDispatch} from '@redux/store';
import type {BootstrapStatus} from '@src/types/asyncStatus';

export function useBootstrap() {
  const dispatch = useAppDispatch();
  const {
    authService,
    settingsRepo,
    sessionEvents,
    crashReporter,
    analytics,
    remoteConfig,
  } = useContainer();
  const [status, setStatus] = useState<BootstrapStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setAttempt(current => current + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = sessionEvents.subscribe(() => {
      dispatch(clearSession());
      dispatch(baseApi.util.resetApiState());
      crashReporter.setUser(null);
      analytics.reset();
    });

    async function boot() {
      setStatus('loading');
      setError(null);
      try {
        const settings = settingsRepo.load();
        const [user] = await Promise.all([
          authService.hydrate(),
          remoteConfig.fetch(),
        ]);
        if (!cancelled) {
          dispatch(
            hydratePreferences({
              appearance: settings.appearance,
              locale: settings.locale,
              onboardingDone: settings.onboardingDone,
              biometricLockEnabled: settings.biometricLockEnabled,
            }),
          );
          dispatch(setSession(user));
          dispatch(setHydrated(true));
          if (user) {
            crashReporter.setUser({id: user.uid, email: user.email});
            analytics.identify(user.uid, {email: user.email});
          }
          setStatus('ready');
        }
      } catch (err) {
        crashReporter.captureException(err, {phase: 'bootstrap'});
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
          setStatus('error');
        }
      }
    }

    boot();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [
    dispatch,
    authService,
    settingsRepo,
    sessionEvents,
    crashReporter,
    analytics,
    remoteConfig,
    attempt,
  ]);

  return {status, error, retry};
}
