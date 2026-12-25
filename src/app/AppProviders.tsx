import React, {useMemo} from 'react';
import {StyleSheet} from 'react-native';
import {
  DarkTheme as NavDarkTheme,
  DefaultTheme as NavLightTheme,
  NavigationContainer,
} from '@react-navigation/native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';

import {linkingConfig} from '@navigation/linking';
import {AppStore, createAppStore} from '@redux/store';
import {I18nProvider} from '@shared/i18n';
import {ThemeProvider, useTheme} from '@shared/theme';
import {AppErrorBoundary, ToastProvider} from '@shared/ui';
import {AppContainer, createAppContainer} from './container';
import {ContainerProvider, useContainer} from './ContainerContext';

type Props = {
  children: React.ReactNode;
  container?: AppContainer;
  store?: AppStore;
};

function NavigationShell({children}: {children: React.ReactNode}) {
  const {theme, isDark} = useTheme();
  const {crashReporter} = useContainer();

  const navTheme = useMemo(() => {
    const base = isDark ? NavDarkTheme : NavLightTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.canvas,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.primary,
      },
    };
  }, [isDark, theme]);

  return (
    <AppErrorBoundary
      onError={err => crashReporter.captureException(err, {phase: 'render'})}>
      <NavigationContainer linking={linkingConfig} theme={navTheme}>
        {children}
      </NavigationContainer>
    </AppErrorBoundary>
  );
}

export default function AppProviders({
  children,
  container: providedContainer,
  store: providedStore,
}: Props) {
  const container = useMemo(
    () => providedContainer ?? createAppContainer(),
    [providedContainer],
  );
  const store = useMemo(
    () => providedStore ?? createAppStore(container),
    [providedStore, container],
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      <ContainerProvider container={container}>
        <Provider store={store}>
          <ThemeProvider settingsRepo={container.settingsRepo}>
            <I18nProvider settingsRepo={container.settingsRepo}>
              <SafeAreaProvider>
                <ToastProvider>
                  <NavigationShell>{children}</NavigationShell>
                </ToastProvider>
              </SafeAreaProvider>
            </I18nProvider>
          </ThemeProvider>
        </Provider>
      </ContainerProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
