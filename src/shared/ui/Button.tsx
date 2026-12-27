import React, {useRef, useState} from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import {useTheme} from '@shared/theme';
import {Icon, IconName} from './icons/Icon';
import {motionSprings, useReducedMotion} from './motion';
import {Text, TextTone} from './Text';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  rightIcon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: ViewStyle;
  testID?: string;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const {theme} = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);
  const isDisabled = disabled || loading;

  const heightMap: Record<ButtonSize, number> = {
    sm: 44,
    md: 48,
    lg: 54,
  };

  const bgByVariant = (isPressed: boolean): string => {
    switch (variant) {
      case 'primary':
        return isPressed ? theme.colors.primaryPressed : theme.colors.primary;
      case 'secondary':
        return pressed
          ? theme.colors.surfacePressed
          : theme.colors.surfaceSubtle;
      case 'outline':
        return isPressed ? theme.colors.surfaceSubtle : theme.colors.surface;
      case 'danger':
        return isPressed ? theme.colors.danger : theme.colors.dangerTint;
      case 'ghost':
        return isPressed ? theme.colors.surfaceSubtle : 'transparent';
    }
  };

  const borderByVariant = (): string => {
    if (variant === 'secondary') {
      return theme.colors.border;
    }
    if (variant === 'outline') {
      return theme.colors.borderStrong;
    }
    if (variant === 'danger') {
      return theme.colors.danger;
    }
    return 'transparent';
  };

  const hasBorder =
    variant === 'secondary' || variant === 'outline' || variant === 'danger';

  const textToneByVariant: Record<ButtonVariant, TextTone> = {
    primary: 'onPrimary',
    secondary: 'primary',
    outline: 'primary',
    ghost: 'accent',
    danger: 'danger',
  };

  const iconColorByVariant: Record<ButtonVariant, string> = {
    primary: theme.colors.onPrimary,
    secondary: theme.colors.textPrimary,
    outline: theme.colors.textPrimary,
    ghost: theme.colors.primary,
    danger: theme.colors.danger,
  };

  const animateTo = (next: boolean) => {
    setPressed(next);
    if (reducedMotion || isDisabled) {
      return;
    }
    Animated.spring(scale, {
      toValue: next ? 0.975 : 1,
      ...motionSprings.press,
    }).start();
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{disabled: isDisabled, busy: loading}}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={() => animateTo(true)}
      onPressOut={() => animateTo(false)}
      testID={testID}
      style={[
        styles.base,
        {
          minHeight: heightMap[size],
          borderRadius: theme.radii.md,
          paddingHorizontal:
            size === 'sm' ? theme.spacing.md : theme.spacing.lg,
          backgroundColor: bgByVariant(pressed),
          borderColor: borderByVariant(),
          transform: [{scale}],
        },
        hasBorder && styles.bordered,
        isDisabled && styles.disabled,
        variant === 'primary' && !isDisabled && theme.shadows.card,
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
          {rightIcon ? (
            <Icon
              name={rightIcon}
              size={18}
              color={iconColorByVariant[variant]}
            />
          ) : null}
        </View>
      )}
    </AnimatedPressable>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const styles = StyleSheet.create({
  bordered: {
    borderWidth: 1,
  },
  disabled: {
    opacity: 0.55,
  },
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
