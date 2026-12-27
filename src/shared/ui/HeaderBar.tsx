import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {useTheme} from '@shared/theme';
import {useTopBannerVisible} from './TopBannerContext';
import {Icon} from './icons/Icon';
import {Text} from './Text';

export type HeaderBarProps = {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
};

export function HeaderBar({
  title,
  showBack = false,
  onBack,
  rightSlot,
}: HeaderBarProps) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {theme} = useTheme();
  const topBannerVisible = useTopBannerVisible();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
          paddingTop: (topBannerVisible ? 0 : insets.top) + theme.spacing.sm,
          paddingBottom: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
        },
      ]}>
      <View style={styles.side}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={handleBack}
            hitSlop={10}
            style={({pressed}) => [
              styles.backButton,
              {
                backgroundColor: pressed
                  ? theme.colors.surfacePressed
                  : theme.colors.surfaceSubtle,
                borderRadius: theme.radii.full,
              },
            ]}>
            <Icon
              name="chevron-left"
              size={20}
              color={theme.colors.textPrimary}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.center}>
        <Text variant="heading" numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
      </View>

      <View style={[styles.side, styles.right]}>{rightSlot}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  side: {
    width: 48,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  right: {
    alignItems: 'flex-end',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
