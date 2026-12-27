import React, {useEffect, useState} from 'react';
import {Linking, StyleSheet, View} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import {useOfflineQueue} from '@core/offline';
import {useBootstrap} from '@hooks/useBootstrap';
import AppTabs from '@navigation/AppTabs';
import AuthStack from '@navigation/AuthStack';
import {
  selectIsAuthenticated,
  selectIsHydrated,
  useAppSelector,
} from '@redux/store';
import {OfflineBanner, TopBannerProvider} from '@shared/ui';
import AppGateScreen from './AppGateScreen';
import BiometricLockOverlay from './BiometricLockOverlay';
import BootstrapError from './BootstrapError';
import SplashScreen from './SplashScreen';

export default function RootNavigator() {
  const {networkMonitor, remoteConfig, pushAdapter, analytics} = useContainer();
  const {status, error, retry} = useBootstrap();
  const isHydrated = useAppSelector(selectIsHydrated);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const {pendingCount} = useOfflineQueue();
  const [online, setOnline] = useState(() => networkMonitor.isOnline());
  const [gate, setGate] = useState(() => remoteConfig.evaluateGate());

  useEffect(() => networkMonitor.subscribe(setOnline), [networkMonitor]);

  useEffect(() => {
    setGate(remoteConfig.evaluateGate());
    return remoteConfig.subscribe(() => {
      setGate(remoteConfig.evaluateGate());
    });
  }, [remoteConfig, status]);

  useEffect(() => {
    return pushAdapter.onNotificationOpen(payload => {
      analytics.track('push.opened', {
        notificationId: payload.id,
        hasDeepLink: Boolean(payload.deepLink),
      });
      if (payload.deepLink) {
        Linking.openURL(payload.deepLink).catch(() => {});
      }
    });
  }, [pushAdapter, analytics]);

  if (status === 'error') {
    return <BootstrapError message={error} onRetry={retry} />;
  }

  if (status !== 'ready' || !isHydrated) {
    return <SplashScreen />;
  }

  if (gate.reason !== 'none') {
    return (
      <AppGateScreen
        gate={gate}
        onRetry={() => {
          remoteConfig.fetch();
        }}
        onClearSimulation={() => {
          remoteConfig.setGateOverride(null);
        }}
      />
    );
  }

  const topBannerVisible = !online || pendingCount > 0;

  return (
    <TopBannerProvider visible={topBannerVisible}>
      <View style={styles.root}>
        <OfflineBanner
          visible={topBannerVisible}
          isOffline={!online}
          pendingCount={pendingCount}
        />
        {isAuthenticated ? <AppTabs /> : <AuthStack />}
        <BiometricLockOverlay />
      </View>
    </TopBannerProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
