import {useCallback} from 'react';

import {useContainer} from '@app/ContainerContext';
import {toAppError} from '@core/errors/appError';
import {setSession} from '@redux/slices/sessionSlice';
import {useAppDispatch} from '@redux/store';
import type {SignInFormValues, SignUpFormValues} from '../model/authSchemas';

export function useAuthActions() {
  const dispatch = useAppDispatch();
  const {authService, settingsRepo, crashReporter} = useContainer();

  const signIn = useCallback(
    async (values: SignInFormValues) => {
      try {
        const user = await authService.signIn({
          email: values.email.trim(),
          password: values.password,
        });
        settingsRepo.setLastEmail(user.email);
        crashReporter.setUser({id: user.uid, email: user.email});
        dispatch(setSession(user));
        return user;
      } catch (error) {
        throw toAppError(error);
      }
    },
    [authService, settingsRepo, crashReporter, dispatch],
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
        dispatch(setSession(user));
        return user;
      } catch (error) {
        throw toAppError(error);
      }
    },
    [authService, settingsRepo, crashReporter, dispatch],
  );

  const forgotPassword = useCallback(
    async (email: string) => {
      try {
        return await authService.forgotPassword(email.trim());
      } catch (error) {
        throw toAppError(error);
      }
    },
    [authService],
  );

  const signOut = useCallback(async () => {
    await authService.signOut();
  }, [authService]);

  return {
    signIn,
    signUp,
    forgotPassword,
    signOut,
    lastEmail: settingsRepo.load().lastEmail ?? '',
  };
}
