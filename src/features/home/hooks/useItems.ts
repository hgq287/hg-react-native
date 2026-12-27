import {useCallback, useEffect, useRef, useState} from 'react';

import {
  useCreateItemMutation,
  useDeleteItemMutation,
  useGetItemsQuery,
  useLazyGetItemsQuery,
  useUpdateItemMutation,
} from '../api/itemsApi';
import type {WorkspaceItem} from '../model/itemTypes';

export type UseItemsOptions = {
  q?: string;
  status?: 'all' | 'open' | 'done';
  limit?: number;
};

export function useItems(options: UseItemsOptions = {}) {
  const {q = '', status = 'all', limit = 10} = options;
  const query = useGetItemsQuery({q, status, limit});
  const [fetchPage] = useLazyGetItemsQuery();
  const [createItem, createState] = useCreateItemMutation();
  const [updateItem] = useUpdateItemMutation();
  const [deleteItem] = useDeleteItemMutation();

  const [extraItems, setExtraItems] = useState<WorkspaceItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const filterKeyRef = useRef(`${q}|${status}`);

  useEffect(() => {
    filterKeyRef.current = `${q}|${status}`;
    setExtraItems([]);
    setNextCursor(query.data?.nextCursor ?? null);
    setHasMore(Boolean(query.data?.hasMore));
  }, [q, status, query.data]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore || !nextCursor) {
      return;
    }
    const requestKey = `${q}|${status}`;
    setIsLoadingMore(true);
    try {
      const result = await fetchPage(
        {q, status, limit, cursor: nextCursor},
        false,
      ).unwrap();
      if (filterKeyRef.current !== requestKey) {
        return;
      }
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
      // Errors stay non-fatal on pagination footer so existing rows stay visible.
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMore, nextCursor, q, status, limit, fetchPage]);

  const refresh = useCallback(() => {
    setExtraItems([]);
    return query.refetch();
  }, [query]);

  const firstPage = query.data?.items ?? [];
  const seenFirst = new Set(firstPage.map(i => i.id));
  const items = [
    ...firstPage,
    ...extraItems.filter(item => !seenFirst.has(item.id)),
  ];

  return {
    items,
    total: query.data?.total ?? items.length,
    hasMore,
    isLoadingMore,
    loadMore,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: refresh,
    createItem,
    isCreating: createState.isLoading,
    updateItem,
    deleteItem,
  };
}
