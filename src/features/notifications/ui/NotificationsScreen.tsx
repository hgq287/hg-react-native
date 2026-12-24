import React from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import {isAppError} from '@core/errors/appError';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Badge,
  Card,
  EmptyState,
  ErrorBanner,
  HeaderBar,
  Icon,
  LoadingView,
  NotificationsEmptyIllustration,
  Screen,
  Text,
} from '@shared/ui';
import {useNotifications} from '../hooks/useNotifications';
import type {NotificationItem} from '../model/notificationTypes';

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
  const {items, unreadCount, isLoading, isFetching, error, refetch, markRead} =
    useNotifications();

  const renderItem = ({item}: {item: NotificationItem}) => (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        if (!item.read) {
          markRead(item.id);
        }
      }}
      testID={`notification-${item.id}`}
      style={({pressed}) => [{opacity: pressed ? 0.88 : 1}]}>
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
              color={item.read ? theme.colors.textMuted : theme.colors.primary}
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
    </Pressable>
  );

  if (isLoading) {
    return (
      <Screen padded={false} edges={['left', 'right']}>
        <HeaderBar title={t('notifications.title')} />
        <LoadingView message={t('common.loading')} />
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

      <FlatList
        data={items}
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
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              refetch();
            }}
            tintColor={theme.colors.primary}
          />
        }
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
});
