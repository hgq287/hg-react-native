import React, {useMemo, useRef} from 'react';
import {StyleSheet} from 'react-native';
import {
  DarkTheme as NavDarkTheme,
  DefaultTheme as NavLightTheme,
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';

import {OfflineQueueProvider} from '@core/offline';
import {linkingConfig} from '@navigation/linking';
import type {RootParamList} from '@navigation/types';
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
  const {crashReporter, analytics} = useContainer();
  const navigationRef = useNavigationContainerRef<RootParamList>();
  const lastRouteRef = useRef<string | undefined>(undefined);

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

  const trackCurrentRoute = () => {
    const route = navigationRef.getCurrentRoute();
    const nextName = route?.name;
    if (nextName && nextName !== lastRouteRef.current) {
      lastRouteRef.current = nextName;
      analytics.screen(nextName);
    }
  };

  return (
    <AppErrorBoundary
      onError={err => crashReporter.captureException(err, {phase: 'render'})}>
      <NavigationContainer
        ref={navigationRef}
        linking={linkingConfig}
        theme={navTheme}
        onReady={trackCurrentRoute}
        onStateChange={trackCurrentRoute}>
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
                  <OfflineQueueProvider>
                    <NavigationShell>{children}</NavigationShell>
                  </OfflineQueueProvider>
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
