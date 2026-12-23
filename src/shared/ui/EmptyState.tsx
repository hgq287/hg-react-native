import React from 'react';
import {Image, ImageSourcePropType, StyleSheet, View} from 'react-native';

import {useTheme} from '@shared/theme';
import {Button} from './Button';
import {Icon, IconName} from './icons/Icon';
import {Text} from './Text';

export type EmptyStateProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  image?: ImageSourcePropType;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  title,
  subtitle,
  icon = 'inbox',
  image,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const {theme} = useTheme();

  return (
    <View style={[styles.container, {padding: theme.spacing.xl}]}>
      {image ? (
        <Image source={image} style={styles.image} resizeMode="contain" />
      ) : (
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: theme.colors.primaryTint,
              borderRadius: theme.radii.full,
            },
          ]}>
          <Icon name={icon} size={28} color={theme.colors.primary} />
        </View>
      )}
      <Text
        variant="heading"
        align="center"
        style={{marginTop: theme.spacing.md}}>
        {title}
      </Text>
      {subtitle ? (
        <Text
          variant="body"
          tone="muted"
          align="center"
          style={[styles.subtitle, {marginTop: theme.spacing.xs}]}>
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="sm"
          style={{marginTop: theme.spacing.md}}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: 96,
    height: 96,
  },
  subtitle: {
    maxWidth: 280,
  },
});
