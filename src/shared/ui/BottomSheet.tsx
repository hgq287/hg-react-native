import React, {useEffect, useMemo, useRef} from 'react';
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {useTheme} from '@shared/theme';
import {Button} from './Button';
import {Icon, IconName} from './icons/Icon';
import {
  motionDurations,
  motionEasing,
  motionSprings,
  ScalePressable,
  useReducedMotion,
} from './motion';
import {Text} from './Text';

export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  testID?: string;
};

const DISMISS_DISTANCE = 80;
const DISMISS_VELOCITY = 0.7;

export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  testID = 'bottom-sheet',
}: BottomSheetProps) {
  const {theme} = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const backdrop = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(320)).current;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!visible) {
      backdrop.setValue(0);
      translateY.setValue(320);
      return;
    }
    if (reducedMotion) {
      backdrop.setValue(1);
      translateY.setValue(0);
      return;
    }
    backdrop.setValue(0);
    translateY.setValue(240);
    const anim = Animated.parallel([
      Animated.timing(backdrop, {
        toValue: 1,
        duration: motionDurations.normal,
        easing: motionEasing.standard,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        ...motionSprings.sheet,
      }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [visible, backdrop, translateY, reducedMotion]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) =>
          gesture.dy > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            translateY.setValue(gesture.dy);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > DISMISS_DISTANCE || gesture.vy > DISMISS_VELOCITY) {
            onCloseRef.current();
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              ...motionSprings.settle,
            }).start();
          }
        },
      }),
    [translateY],
  );

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View style={styles.root} testID={testID}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {backgroundColor: theme.colors.overlay, opacity: backdrop},
          ]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close sheet"
            testID={`${testID}-backdrop`}
            onPress={onClose}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderTopLeftRadius: theme.radii.xxl,
              borderTopRightRadius: theme.radii.xxl,
              paddingHorizontal: theme.spacing.xl,
              paddingTop: theme.spacing.sm + 2,
              paddingBottom:
                Math.max(insets.bottom, theme.spacing.lg) + theme.spacing.sm,
              transform: [{translateY}],
            },
            theme.shadows.elevated,
          ]}>
          <View
            style={[
              styles.handle,
              {backgroundColor: theme.colors.borderStrong},
            ]}
          />

          {title || subtitle ? (
            <View
              style={[
                styles.header,
                {
                  marginBottom: theme.spacing.md,
                  gap: theme.spacing.xxs,
                },
              ]}>
              {title ? (
                <Text variant="heading" numberOfLines={1}>
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text variant="caption" tone="muted" numberOfLines={2}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          ) : null}

          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

export type ActionSheetOption = {
  id: string;
  label: string;
  subtitle?: string;
  icon?: IconName;
  destructive?: boolean;
  selected?: boolean;
  onPress: () => void;
  testID?: string;
};

export type ActionSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  options: ActionSheetOption[];
  cancelLabel?: string;
  testID?: string;
};

export function ActionSheet({
  visible,
  onClose,
  title,
  subtitle,
  options,
  cancelLabel = 'Cancel',
  testID = 'action-sheet',
}: ActionSheetProps) {
  const {theme} = useTheme();

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      testID={testID}>
      <View style={{gap: theme.spacing.xs}}>
        {options.map(option => {
          const iconBg = option.destructive
            ? theme.colors.dangerTint
            : theme.colors.primaryTint;
          const iconFg = option.destructive
            ? theme.colors.danger
            : theme.colors.primary;

          return (
            <ScalePressable
              key={option.id}
              accessibilityRole="button"
              testID={option.testID ?? `${testID}-opt-${option.id}`}
              scaleTo={0.985}
              onPress={() => {
                onClose();
                option.onPress();
              }}
              style={[
                styles.optionRow,
                {
                  backgroundColor: theme.colors.surfaceSubtle,
                  borderRadius: theme.radii.md,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.sm + 2,
                },
              ]}>
              <View style={[styles.optionLeft, {gap: theme.spacing.sm}]}>
                {option.icon ? (
                  <View
                    style={[
                      styles.optionIcon,
                      {
                        backgroundColor: iconBg,
                        borderRadius: theme.radii.sm,
                      },
                    ]}>
                    <Icon name={option.icon} size={17} color={iconFg} />
                  </View>
                ) : null}
                <View style={styles.optionText}>
                  <Text
                    variant="bodyMedium"
                    tone={option.destructive ? 'danger' : 'primary'}>
                    {option.label}
                  </Text>
                  {option.subtitle ? (
                    <Text variant="caption" tone="muted">
                      {option.subtitle}
                    </Text>
                  ) : null}
                </View>
              </View>
              {option.selected ? (
                <Icon name="check" size={18} color={theme.colors.primary} />
              ) : null}
            </ScalePressable>
          );
        })}

        <Button
          label={cancelLabel}
          variant="outline"
          onPress={onClose}
          fullWidth
          style={{marginTop: theme.spacing.xs}}
          testID={`${testID}-cancel`}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    alignItems: 'flex-start',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
});
