import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import {useBootstrap} from '@hooks/useBootstrap';
import AppTabs from '@navigation/AppTabs';
import AuthStack from '@navigation/AuthStack';
import {
  selectIsAuthenticated,
  selectIsHydrated,
  useAppSelector,
} from '@redux/store';
import {OfflineBanner} from '@shared/ui';
import BootstrapError from './BootstrapError';
import SplashScreen from './SplashScreen';

export default function RootNavigator() {
  const {networkMonitor} = useContainer();
  const {status, error, retry} = useBootstrap();
  const isHydrated = useAppSelector(selectIsHydrated);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [online, setOnline] = useState(() => networkMonitor.isOnline());

  useEffect(() => networkMonitor.subscribe(setOnline), [networkMonitor]);

  if (status === 'error') {
    return <BootstrapError message={error} onRetry={retry} />;
  }

  if (status !== 'ready' || !isHydrated) {
    return <SplashScreen />;
  }

  return (
    <View style={styles.root}>
      <OfflineBanner visible={!online} />
      {isAuthenticated ? <AppTabs /> : <AuthStack />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
