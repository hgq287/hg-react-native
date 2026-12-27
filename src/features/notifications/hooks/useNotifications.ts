import {useCallback, useEffect, useState} from 'react';

import {
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from '../api/notificationsApi';
import type {NotificationItem} from '../model/notificationTypes';

export function useNotifications(page = 1, limit = 10) {
  const query = useGetNotificationsQuery({page, limit});
  const [fetchPage] = useLazyGetNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();

  const [extraItems, setExtraItems] = useState<NotificationItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    setExtraItems([]);
    setNextCursor(query.data?.nextCursor ?? null);
    setHasMore(Boolean(query.data?.hasMore));
  }, [query.data]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore || !nextCursor) {
      return;
    }
    setIsLoadingMore(true);
    try {
      const result = await fetchPage(
        {limit, cursor: nextCursor},
        false,
      ).unwrap();
      setExtraItems(prev => {
        const seen = new Set(prev.map(item => item.id));
        const merged = [...prev];
        for (const item of result.items) {
          if (!seen.has(item.id)) {
            merged.push(item);
          }
        }
        return merged;
      });
      setNextCursor(result.nextCursor ?? null);
      setHasMore(Boolean(result.hasMore));
    } catch {
      // Keep already-loaded notifications intact on footer pagination failure.
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMore, nextCursor, limit, fetchPage]);

  const refresh = useCallback(() => {
    setExtraItems([]);
    return query.refetch();
  }, [query]);

  const firstPage = query.data?.items ?? [];
  const seenFirst = new Set(firstPage.map(n => n.id));
  const items = [
    ...firstPage,
    ...extraItems.filter(item => !seenFirst.has(item.id)),
  ];

  return {
    items,
    unreadCount: query.data?.unreadCount ?? 0,
    total: query.data?.total ?? items.length,
    hasMore,
    isLoadingMore,
    loadMore,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: refresh,
    markRead,
  };
}
