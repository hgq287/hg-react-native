import React from 'react';
import {Image, ImageSourcePropType, StyleSheet, View} from 'react-native';

import {useTheme} from '@shared/theme';
import {Button} from './Button';
import {FadeInView} from './motion';
import {Icon, IconName} from './icons/Icon';
import {Text} from './Text';

export type EmptyStateProps = {
  icon?: IconName;
  image?: ImageSourcePropType;
  illustration?: React.ReactNode;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon = 'inbox',
  image,
  illustration,
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const {theme} = useTheme();

  return (
    <FadeInView
      offsetY={12}
      style={[
        styles.container,
        {
          paddingVertical: theme.spacing.xxxl,
          paddingHorizontal: theme.spacing.xl,
          gap: theme.spacing.sm,
        },
      ]}>
      {illustration ? (
        <View style={styles.illustrationWrap}>{illustration}</View>
      ) : image ? (
        <Image source={image} style={styles.image} resizeMode="contain" />
      ) : (
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: theme.colors.surfaceSubtle,
              borderRadius: theme.radii.full,
            },
          ]}>
          <Icon name={icon} size={26} color={theme.colors.textMuted} />
        </View>
      )}
      <Text variant="heading" align="center">
        {title}
      </Text>
      {subtitle ? (
        <Text
          variant="body"
          tone="muted"
          align="center"
          style={styles.subtitle}>
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="sm"
          style={{marginTop: theme.spacing.xs}}
        />
      ) : null}
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationWrap: {
    marginBottom: 4,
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
