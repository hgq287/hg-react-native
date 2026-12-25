import React, {useEffect, useRef} from 'react';
import {Animated, Modal, Pressable, StyleSheet, View} from 'react-native';

import {useTheme} from '@shared/theme';
import {Button} from './Button';
import {Icon, IconName} from './icons/Icon';
import {motionDurations, motionEasing, useReducedMotion} from './motion';
import {Text} from './Text';

export type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  icon?: IconName;
  onConfirm: () => void;
  onCancel: () => void;
  testID?: string;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  icon,
  onConfirm,
  onCancel,
  testID = 'confirm-dialog',
}: ConfirmDialogProps) {
  const {theme} = useTheme();
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      progress.setValue(0);
      return;
    }
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: motionDurations.normal,
      easing: motionEasing.editorial,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [visible, progress, reducedMotion]);

  if (!visible) {
    return null;
  }

  const cardScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1],
  });

  const accentBg = destructive
    ? theme.colors.dangerTint
    : theme.colors.primaryTint;
  const accentFg = destructive ? theme.colors.danger : theme.colors.primary;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        if (!loading) {
          onCancel();
        }
      }}>
      <View style={styles.root} testID={testID}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {backgroundColor: theme.colors.overlay, opacity: progress},
          ]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={cancelLabel}
            testID={`${testID}-backdrop`}
            disabled={loading}
            onPress={onCancel}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View
          accessibilityRole="alert"
          style={[
            styles.dialog,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.xl,
              padding: theme.spacing.xl,
              gap: theme.spacing.md,
              opacity: progress,
              transform: [{scale: cardScale}],
            },
            theme.shadows.elevated,
          ]}>
          {icon ? (
            <View
              style={[
                styles.iconCircle,
                {backgroundColor: accentBg, borderRadius: theme.radii.full},
              ]}>
              <Icon name={icon} size={22} color={accentFg} />
            </View>
          ) : null}

          <View style={{gap: theme.spacing.xs}}>
            <Text variant="heading" align="center">
              {title}
            </Text>
            {message ? (
              <Text variant="body" tone="secondary" align="center">
                {message}
              </Text>
            ) : null}
          </View>

          <View style={[styles.actions, {gap: theme.spacing.sm}]}>
            <Button
              label={cancelLabel}
              variant="outline"
              onPress={onCancel}
              disabled={loading}
              style={styles.flex}
              testID={`${testID}-cancel`}
            />
            <Button
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              onPress={onConfirm}
              loading={loading}
              disabled={loading}
              style={styles.flex}
              testID={`${testID}-confirm`}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 4,
  },
  flex: {
    flex: 1,
  },
});
