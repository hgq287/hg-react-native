import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {
  ForgotPasswordScreen,
  SignInScreen,
  SignUpScreen,
  WelcomeScreen,
} from '@features/auth';
import {useTheme} from '@shared/theme';
import type {AuthStackParamList} from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  const {theme, isDark} = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: isDark ? 'light' : 'dark',
        contentStyle: {backgroundColor: theme.colors.canvas},
      }}>
      <Stack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{statusBarStyle: 'light'}}
      />
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}
