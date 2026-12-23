import {baseApi} from '@core/api/baseApi';
import type {
  NotificationItem,
  NotificationsPageResponse,
} from '../model/notificationTypes';

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getNotifications: builder.query<
      NotificationsPageResponse,
      {page?: number; limit?: number} | void
    >({
      query: params => ({
        url: 'notifications',
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 20,
        },
      }),
      providesTags: ['Notifications'],
    }),
    markNotificationRead: builder.mutation<NotificationItem, string>({
      query: id => ({
        url: `notifications/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {useGetNotificationsQuery, useMarkNotificationReadMutation} =
  notificationsApi;
