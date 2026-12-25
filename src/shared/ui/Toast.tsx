import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {Animated, Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {useTheme} from '@shared/theme';
import {Icon, IconName} from './icons/Icon';
import {motionDurations, motionEasing, useReducedMotion} from './motion';
import {Text} from './Text';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export type ToastAction = {
  label: string;
  onPress: () => void;
};

export type ToastOptions = {
  message: string;
  tone?: ToastTone;
  duration?: number;
  action?: ToastAction;
};

type ToastItem = ToastOptions & {
  id: number;
  tone: ToastTone;
  duration: number;
};

export type ToastContextValue = {
  show: (options: ToastOptions) => void;
  dismiss: () => void;
};

const noopContext: ToastContextValue = {
  show: () => undefined,
  dismiss: () => undefined,
};

const ToastContext = createContext<ToastContextValue>(noopContext);

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}

function ToastHost({
  toast,
  onDismiss,
}: {
  toast: ToastItem | null;
  onDismiss: () => void;
}) {
  const {theme} = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toast) {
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
  }, [toast, progress, reducedMotion]);

  if (!toast) {
    return null;
  }

  const toneConfig: Record<
    ToastTone,
    {icon: IconName; color: string; tint: string}
  > = {
    info: {
      icon: 'info',
      color: theme.colors.info,
      tint: theme.colors.infoTint,
    },
    success: {
      icon: 'check-circle',
      color: theme.colors.success,
      tint: theme.colors.successTint,
    },
    warning: {
      icon: 'alert-circle',
      color: theme.colors.warning,
      tint: theme.colors.warningTint,
    },
    danger: {
      icon: 'alert-circle',
      color: theme.colors.danger,
      tint: theme.colors.dangerTint,
    },
  };

  const active = toneConfig[toast.tone];
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.host,
        {
          bottom: Math.max(insets.bottom, theme.spacing.md) + 68,
          paddingHorizontal: theme.spacing.lg,
        },
      ]}>
      <Animated.View
        testID="toast-banner"
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[
          styles.toast,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.borderStrong,
            borderRadius: theme.radii.lg,
            paddingHorizontal: theme.spacing.sm + 2,
            paddingVertical: theme.spacing.sm,
            gap: theme.spacing.sm,
            opacity: progress,
            transform: [{translateY}],
          },
          theme.shadows.elevated,
        ]}>
        <View
          style={[
            styles.iconWrap,
            {backgroundColor: active.tint, borderRadius: theme.radii.full},
          ]}>
          <Icon name={active.icon} size={16} color={active.color} />
        </View>

        <Text variant="body" style={styles.message} numberOfLines={2}>
          {toast.message}
        </Text>

        {toast.action ? (
          <Pressable
            accessibilityRole="button"
            testID="toast-action-btn"
            hitSlop={8}
            onPress={() => {
              const fn = toast.action?.onPress;
              onDismiss();
              fn?.();
            }}
            style={[
              styles.actionBtn,
              {
                backgroundColor: theme.colors.primaryTint,
                borderRadius: theme.radii.sm,
              },
            ]}>
            <Text variant="label" tone="accent">
              {toast.action.label}
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          testID="toast-dismiss-btn"
          hitSlop={8}
          onPress={onDismiss}
          style={styles.closeBtn}>
          <Icon name="close" size={15} color={theme.colors.textMuted} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

export function ToastProvider({children}: {children: React.ReactNode}) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextIdRef = useRef(1);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const dismiss = useCallback(() => {
    clearTimer();
    setToast(null);
  }, [clearTimer]);

  const show = useCallback(
    (options: ToastOptions) => {
      clearTimer();
      const duration = options.duration ?? (options.action ? 5000 : 3500);
      const item: ToastItem = {
        ...options,
        id: nextIdRef.current++,
        tone: options.tone ?? 'info',
        duration,
      };
      setToast(item);
      if (duration > 0) {
        timerRef.current = setTimeout(() => {
          setToast(current => (current?.id === item.id ? null : current));
          timerRef.current = null;
        }, duration);
      }
    },
    [clearTimer],
  );

  useEffect(() => clearTimer, [clearTimer]);

  const value = useMemo(() => ({show, dismiss}), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastHost toast={toast} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 100,
    alignItems: 'center',
  },
  toast: {
    width: '100%',
    maxWidth: 460,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  iconWrap: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    flex: 1,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  closeBtn: {
    padding: 4,
  },
});
