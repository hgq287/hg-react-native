import {baseApi} from '@core/api/baseApi';
import type {
  CreateItemRequest,
  ItemsListResponse,
  UpdateItemRequest,
  WorkspaceItem,
} from '../model/itemTypes';

export const itemsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getItems: builder.query<ItemsListResponse, void>({
      query: () => ({url: 'items', method: 'GET'}),
      providesTags: ['Items'],
    }),
    createItem: builder.mutation<WorkspaceItem, CreateItemRequest>({
      query: body => ({url: 'items', method: 'POST', data: body}),
      invalidatesTags: ['Items'],
    }),
    updateItem: builder.mutation<WorkspaceItem, UpdateItemRequest>({
      query: ({id, ...data}) => ({
        url: `items/${id}`,
        method: 'PATCH',
        data,
      }),
      invalidatesTags: ['Items'],
    }),
    deleteItem: builder.mutation<{deleted: boolean; id: string}, string>({
      query: id => ({url: `items/${id}`, method: 'DELETE'}),
      invalidatesTags: ['Items'],
    }),
  }),
});

export const {
  useGetItemsQuery,
  useCreateItemMutation,
  useUpdateItemMutation,
  useDeleteItemMutation,
} = itemsApi;
