import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {
  ForgotPasswordScreen,
  SignInScreen,
  SignUpScreen,
  WelcomeScreen,
} from '@features/auth';
import {OnboardingScreen} from '@features/onboarding';
import {selectPreferences, useAppSelector} from '@redux/store';
import {useTheme} from '@shared/theme';
import {useTopBannerVisible} from '@shared/ui';
import type {AuthStackParamList} from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  const {theme, isDark} = useTheme();
  const {onboardingDone} = useAppSelector(selectPreferences);
  const topBannerVisible = useTopBannerVisible();
  const themeBarStyle = isDark ? 'light' : 'dark';

  return (
    <Stack.Navigator
      initialRouteName={onboardingDone ? 'Welcome' : 'Onboarding'}
      screenOptions={{
        headerShown: false,
        contentStyle: {backgroundColor: theme.colors.canvas},
        statusBarStyle: themeBarStyle,
      }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{statusBarStyle: topBannerVisible ? themeBarStyle : 'light'}}
      />
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}
