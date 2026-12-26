import type {LinkingOptions} from '@react-navigation/native';

import type {RootParamList} from './types';

export const linkingConfig: LinkingOptions<RootParamList> = {
  prefixes: ['hgapp://', 'https://hgapp.example.com'],
  config: {
    screens: {
      Onboarding: 'onboarding',
      Welcome: 'welcome',
      SignIn: 'signin',
      SignUp: 'signup',
      ForgotPassword: 'forgot-password',
      HomeTab: {
        screens: {
          Home: 'home',
        },
      },
      NotificationsTab: {
        screens: {
          Notifications: 'notifications',
        },
      },
      ProfileTab: {
        screens: {
          Profile: 'profile',
          Settings: 'settings',
        },
      },
    },
  },
};
