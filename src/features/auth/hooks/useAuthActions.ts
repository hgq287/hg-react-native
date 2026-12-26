import {useCallback} from 'react';

import {useContainer} from '@app/ContainerContext';
import {toAppError} from '@core/errors/appError';
import {setSession} from '@redux/slices/sessionSlice';
import {useAppDispatch} from '@redux/store';
import type {SignInFormValues, SignUpFormValues} from '../model/authSchemas';

export function useAuthActions() {
  const dispatch = useAppDispatch();
  const {authService, settingsRepo, crashReporter, analytics} = useContainer();

  const signIn = useCallback(
    async (values: SignInFormValues) => {
      try {
        const user = await authService.signIn({
          email: values.email.trim(),
          password: values.password,
        });
        settingsRepo.setLastEmail(user.email);
        crashReporter.setUser({id: user.uid, email: user.email});
        analytics.identify(user.uid, {email: user.email});
        analytics.track('auth.sign_in');
        dispatch(setSession(user));
        return user;
      } catch (error) {
        throw toAppError(error);
      }
    },
    [authService, settingsRepo, crashReporter, analytics, dispatch],
  );

  const signUp = useCallback(
    async (values: SignUpFormValues) => {
      try {
        const user = await authService.signUp({
          email: values.email.trim(),
          password: values.password,
          displayName: values.displayName.trim(),
        });
        settingsRepo.setLastEmail(user.email);
        crashReporter.setUser({id: user.uid, email: user.email});
        analytics.identify(user.uid, {email: user.email});
        analytics.track('auth.sign_up');
        dispatch(setSession(user));
        return user;
      } catch (error) {
        throw toAppError(error);
      }
    },
    [authService, settingsRepo, crashReporter, analytics, dispatch],
  );

  const forgotPassword = useCallback(
    async (email: string) => {
      try {
        analytics.track('auth.forgot_password');
        return await authService.forgotPassword(email.trim());
      } catch (error) {
        throw toAppError(error);
      }
    },
    [authService, analytics],
  );

  const signOut = useCallback(async () => {
    analytics.track('auth.sign_out');
    analytics.reset();
    await authService.signOut();
  }, [authService, analytics]);

  const deleteAccount = useCallback(async () => {
    try {
      await authService.deleteAccount();
      analytics.track('account.deleted');
      analytics.reset();
    } catch (error) {
      throw toAppError(error);
    }
  }, [authService, analytics]);

  return {
    signIn,
    signUp,
    forgotPassword,
    signOut,
    deleteAccount,
    lastEmail: settingsRepo.load().lastEmail ?? '',
  };
}
