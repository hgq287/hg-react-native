import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {useTheme} from '@shared/theme';
import {Icon, IconName} from './icons/Icon';
import {Text} from './Text';

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  icon?: IconName;
};

type Props<T extends string> = {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  testIDPrefix?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  testIDPrefix,
}: Props<T>) {
  const {theme} = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surfaceSubtle,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
        },
      ]}>
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{selected}}
            testID={
              testIDPrefix ? `${testIDPrefix}-${option.value}` : undefined
            }
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              selected && theme.isDark && styles.optionDarkSelected,
              {
                borderRadius: theme.radii.sm,
                backgroundColor: selected ? theme.colors.surface : undefined,
                borderColor: selected ? theme.colors.border : undefined,
              },
              selected && !theme.isDark && theme.shadows.card,
            ]}>
            {option.icon ? (
              <Icon
                name={option.icon}
                size={15}
                color={selected ? theme.colors.primary : theme.colors.textMuted}
              />
            ) : null}
            <Text
              variant="label"
              tone={selected ? 'primary' : 'muted'}
              numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    padding: 4,
    gap: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  option: {
    flex: 1,
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  optionDarkSelected: {
    borderWidth: 1,
  },
});
