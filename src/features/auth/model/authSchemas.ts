import * as Yup from 'yup';

import type {TranslateFn} from '@shared/i18n';

export type SignInFormValues = {
  email: string;
  password: string;
};

export type SignUpFormValues = {
  displayName: string;
  email: string;
  password: string;
};

export type ForgotPasswordFormValues = {
  email: string;
};

export const PASSWORD_MIN_LENGTH = 8;

export function createLoginSchema(t: TranslateFn) {
  return Yup.object().shape({
    email: Yup.string()
      .trim()
      .email(t('auth.validation.invalidEmail'))
      .required(t('auth.validation.emailRequired')),
    password: Yup.string()
      .min(PASSWORD_MIN_LENGTH, ({min}) =>
        t('auth.validation.passwordMin', {min}),
      )
      .required(t('auth.validation.passwordRequired')),
  });
}

export function createSignUpSchema(t: TranslateFn) {
  return Yup.object().shape({
    displayName: Yup.string()
      .trim()
      .required(t('auth.validation.displayNameRequired')),
    email: Yup.string()
      .trim()
      .email(t('auth.validation.invalidEmail'))
      .required(t('auth.validation.emailRequired')),
    password: Yup.string()
      .min(PASSWORD_MIN_LENGTH, ({min}) =>
        t('auth.validation.passwordMin', {min}),
      )
      .required(t('auth.validation.passwordRequired')),
  });
}

export function createForgotPasswordSchema(t: TranslateFn) {
  return Yup.object().shape({
    email: Yup.string()
      .trim()
      .email(t('auth.validation.invalidEmail'))
      .required(t('auth.validation.emailRequired')),
  });
}
