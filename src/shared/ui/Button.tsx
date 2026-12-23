import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import {useTheme} from '@shared/theme';
import {Icon, IconName} from './icons/Icon';
import {Text, TextTone} from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  testID?: string;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  testID,
}: ButtonProps) {
  const {theme} = useTheme();
  const isDisabled = disabled || loading;

  const heightMap: Record<ButtonSize, number> = {
    sm: 38,
    md: 48,
    lg: 54,
  };

  const bgByVariant = (pressed: boolean): string => {
    switch (variant) {
      case 'primary':
        return pressed ? theme.colors.primaryPressed : theme.colors.primary;
      case 'secondary':
        return pressed ? theme.colors.surfacePressed : theme.colors.surface;
      case 'danger':
        return pressed ? theme.colors.danger : theme.colors.dangerTint;
      case 'ghost':
        return pressed ? theme.colors.surfaceSubtle : 'transparent';
    }
  };

  const borderByVariant = (): string => {
    if (variant === 'secondary') {
      return theme.colors.borderStrong;
    }
    if (variant === 'danger') {
      return theme.colors.danger;
    }
    return 'transparent';
  };

  const textToneByVariant: Record<ButtonVariant, TextTone> = {
    primary: 'onPrimary',
    secondary: 'primary',
    ghost: 'accent',
    danger: 'danger',
  };

  const iconColorByVariant: Record<ButtonVariant, string> = {
    primary: theme.colors.onPrimary,
    secondary: theme.colors.textPrimary,
    ghost: theme.colors.primary,
    danger: theme.colors.danger,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled, busy: loading}}
      disabled={isDisabled}
      onPress={onPress}
      testID={testID}
      style={({pressed}) => [
        styles.base,
        {
          minHeight: heightMap[size],
          borderRadius: theme.radii.md,
          paddingHorizontal: theme.spacing.lg,
          backgroundColor: bgByVariant(pressed),
          borderColor: borderByVariant(),
          borderWidth: variant === 'secondary' || variant === 'danger' ? 1 : 0,
          opacity: isDisabled ? 0.55 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={iconColorByVariant[variant]}
          testID={testID ? `${testID}-spinner` : 'button-spinner'}
        />
      ) : (
        <View style={[styles.content, {gap: theme.spacing.xs}]}>
          {icon ? (
            <Icon name={icon} size={18} color={iconColorByVariant[variant]} />
          ) : null}
          <Text
            variant={size === 'sm' ? 'label' : 'bodyMedium'}
            tone={textToneByVariant[variant]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
