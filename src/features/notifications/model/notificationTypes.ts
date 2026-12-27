export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type NotificationsPageResponse = {
  items: NotificationItem[];
  page: number;
  limit: number;
  total: number;
  unreadCount: number;
  nextCursor?: string | null;
  hasMore?: boolean;
};
