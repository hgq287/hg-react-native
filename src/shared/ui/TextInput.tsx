import React, {useState} from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  View,
} from 'react-native';

import {useTheme} from '@shared/theme';
import {Icon, IconName} from './icons/Icon';
import {Text} from './Text';

export type TextInputProps = RNTextInputProps & {
  label?: string;
  error?: string;
  leadingIcon?: IconName;
  passwordToggle?: boolean;
};

export function TextInput({
  label,
  error,
  leadingIcon,
  passwordToggle = false,
  secureTextEntry,
  onFocus,
  onBlur,
  style,
  ...rest
}: TextInputProps) {
  const {theme} = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));

  const borderColor = error
    ? theme.colors.danger
    : focused
      ? theme.colors.primary
      : theme.colors.border;

  const backgroundColor = focused
    ? theme.colors.surface
    : theme.colors.surfaceSubtle;

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text
          variant="label"
          tone="secondary"
          style={{marginBottom: theme.spacing.xxs + 2}}>
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.field,
          {
            backgroundColor,
            borderColor,
            borderRadius: theme.radii.md,
            paddingHorizontal: theme.spacing.sm + 2,
          },
        ]}>
        {leadingIcon ? (
          <View style={{marginRight: theme.spacing.xs + 2}}>
            <Icon
              name={leadingIcon}
              size={18}
              color={
                error
                  ? theme.colors.danger
                  : focused
                    ? theme.colors.primary
                    : theme.colors.textMuted
              }
            />
          </View>
        ) : null}

        <RNTextInput
          {...rest}
          secureTextEntry={passwordToggle ? hidden : secureTextEntry}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            theme.typography.body,
            {color: theme.colors.textPrimary},
            style,
          ]}
        />

        {passwordToggle ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(prev => !prev)}
            hitSlop={10}
            testID="password-visibility-toggle"
            style={styles.toggle}>
            <Icon
              name={hidden ? 'eye' : 'eye-off'}
              size={18}
              color={
                focused ? theme.colors.textSecondary : theme.colors.textMuted
              }
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View
          style={[
            styles.errorRow,
            {marginTop: theme.spacing.xxs + 2, gap: theme.spacing.xxs},
          ]}>
          <Icon name="alert-circle" size={14} color={theme.colors.danger} />
          <Text variant="caption" tone="danger">
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    borderWidth: 1.25,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 11,
  },
  toggle: {
    // Keep the eye icon pinned to the right edge even if the input does not grow.
    marginLeft: 'auto',
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
