import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from '../api/notificationsApi';

export function useNotifications(page = 1, limit = 20) {
  const query = useGetNotificationsQuery({page, limit});
  const [markRead] = useMarkNotificationReadMutation();

  return {
    items: query.data?.items ?? [],
    unreadCount: query.data?.unreadCount ?? 0,
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
    markRead,
  };
}
