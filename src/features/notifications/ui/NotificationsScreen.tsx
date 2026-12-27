import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';

import {isAppError} from '@core/errors/appError';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Badge,
  Card,
  EmptyState,
  ErrorBanner,
  FadeInView,
  HeaderBar,
  Icon,
  motionStagger,
  RefreshableFlatList,
  ScalePressable,
  SkeletonList,
  NotificationsEmptyIllustration,
  Screen,
  Text,
} from '@shared/ui';
import {useNotifications} from '../hooks/useNotifications';
import type {NotificationItem} from '../model/notificationTypes';
import {animateNextLayout, useReducedMotion} from '@shared/ui';

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function NotificationsScreen() {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const {
    items,
    unreadCount,
    hasMore,
    isLoadingMore,
    loadMore,
    isLoading,
    isFetching,
    error,
    refetch,
    markRead,
  } = useNotifications();
  const reducedMotion = useReducedMotion();

  const renderItem = ({
    item,
    index,
  }: {
    item: NotificationItem;
    index: number;
  }) => {
    const card = (
      <ScalePressable
        accessibilityRole="button"
        onPress={() => {
          if (!item.read) {
            animateNextLayout(reducedMotion);
            markRead(item.id);
          }
        }}
        testID={`notification-${item.id}`}
        scaleTo={0.985}>
        <Card
          style={[
            styles.cardSpacing,
            !item.read && styles.unreadCard,
            !item.read && {borderColor: theme.colors.primary},
          ]}>
          <View style={[styles.row, {gap: theme.spacing.sm}]}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: item.read
                    ? theme.colors.surfaceSubtle
                    : theme.colors.primaryTint,
                  borderRadius: theme.radii.full,
                },
              ]}>
              <Icon
                name={item.read ? 'check-circle' : 'bell'}
                size={18}
                color={
                  item.read ? theme.colors.textMuted : theme.colors.primary
                }
              />
            </View>

            <View style={[styles.flex, {gap: theme.spacing.xxs}]}>
              <View style={styles.titleRow}>
                <Text
                  variant="bodyMedium"
                  tone={item.read ? 'secondary' : 'primary'}
                  style={styles.flex}
                  numberOfLines={1}>
                  {item.title}
                </Text>
                <Text variant="caption" tone="muted">
                  {formatTimestamp(item.createdAt)}
                </Text>
              </View>
              <Text variant="body" tone="muted">
                {item.body}
              </Text>
            </View>

            {!item.read ? (
              <View
                testID={`unread-dot-${item.id}`}
                style={[
                  styles.unreadDot,
                  {
                    backgroundColor: theme.colors.primary,
                    borderRadius: theme.radii.full,
                  },
                ]}
              />
            ) : null}
          </View>
        </Card>
      </ScalePressable>
    );
    if (index < 6) {
      return (
        <FadeInView delay={index * motionStagger} offsetY={10}>
          {card}
        </FadeInView>
      );
    }
    return card;
  };

  if (isLoading) {
    return (
      <Screen padded={false} edges={['left', 'right']}>
        <HeaderBar title={t('notifications.title')} />
        <SkeletonList />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['left', 'right']}>
      <HeaderBar
        title={t('notifications.title')}
        rightSlot={
          unreadCount > 0 ? (
            <Badge label={String(unreadCount)} tone="accent" />
          ) : null
        }
      />

      <RefreshableFlatList
        data={items}
        refreshing={isFetching && !isLoading}
        onRefresh={() => {
          refetch();
        }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.xxl,
          },
        ]}
        ListHeaderComponent={
          <View style={{gap: theme.spacing.sm, marginBottom: theme.spacing.sm}}>
            {unreadCount > 0 ? (
              <Text variant="caption" tone="muted">
                {t('notifications.markReadHint')}
              </Text>
            ) : null}
            {error ? (
              <ErrorBanner
                message={
                  isAppError(error)
                    ? error.message
                    : t('common.unexpectedError')
                }
                onRetry={refetch}
                retryLabel={t('common.retry')}
              />
            ) : null}
          </View>
        }
        ListFooterComponent={
          isLoadingMore ? (
            <View
              testID="notifications-loading-more"
              style={[styles.footer, {paddingVertical: theme.spacing.md}]}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text variant="caption" tone="muted">
                {t('common.loadingMore')}
              </Text>
            </View>
          ) : !hasMore && items.length > 0 ? (
            <View style={[styles.footer, {paddingVertical: theme.spacing.sm}]}>
              <Text variant="caption" tone="muted">
                {t('common.endOfList')}
              </Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            illustration={<NotificationsEmptyIllustration />}
            title={t('notifications.emptyTitle')}
            subtitle={t('notifications.emptySubtitle')}
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  cardSpacing: {
    marginBottom: 12,
  },
  unreadCard: {
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    marginTop: 6,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
