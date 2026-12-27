import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StatusBarStyle,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {Edge, SafeAreaView} from 'react-native-safe-area-context';

import {useTheme} from '@shared/theme';
import {useTopBannerVisible} from './TopBannerContext';
import {RefreshableScrollView} from './motion/PullToRefresh';

export type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  keyboardAware?: boolean;
  padded?: boolean;
  edges?: Edge[];
  statusBarStyle?: StatusBarStyle;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  refreshing?: boolean;
  onRefresh?: () => void;
};

export function Screen({
  children,
  scroll = false,
  keyboardAware = false,
  padded = true,
  edges = ['top', 'left', 'right'],
  statusBarStyle,
  style,
  contentStyle,
  refreshing,
  onRefresh,
}: ScreenProps) {
  const {theme, isDark} = useTheme();
  const topBannerVisible = useTopBannerVisible();
  const resolvedBarStyle: StatusBarStyle =
    statusBarStyle ?? (isDark ? 'light-content' : 'dark-content');
  // The top banner already includes the status bar inset, so do not add it again.
  const resolvedEdges = topBannerVisible
    ? edges.filter(edge => edge !== 'top')
    : edges;

  const contentContainerStyle = [
    styles.scrollContent,
    padded && {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    contentStyle,
  ];

  const body = scroll ? (
    onRefresh && refreshing !== undefined ? (
      <RefreshableScrollView
        refreshing={refreshing}
        onRefresh={onRefresh}
        contentContainerStyle={contentContainerStyle}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {children}
      </RefreshableScrollView>
    ) : (
      <ScrollView
        contentContainerStyle={contentContainerStyle}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    )
  ) : (
    <View
      style={[
        styles.flex,
        padded && {
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.md,
        },
        contentStyle,
      ]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView
      edges={resolvedEdges}
      style={[styles.flex, {backgroundColor: theme.colors.canvas}, style]}>
      <StatusBar barStyle={resolvedBarStyle} />
      {keyboardAware ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
