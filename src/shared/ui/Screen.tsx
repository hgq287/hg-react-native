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

export type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  keyboardAware?: boolean;
  padded?: boolean;
  edges?: Edge[];
  statusBarStyle?: StatusBarStyle;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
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
}: ScreenProps) {
  const {theme, isDark} = useTheme();
  const resolvedBarStyle: StatusBarStyle =
    statusBarStyle ?? (isDark ? 'light-content' : 'dark-content');

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        padded && {
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.md,
        },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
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
      edges={edges}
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
