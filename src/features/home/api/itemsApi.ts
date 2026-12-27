import {baseApi} from '@core/api/baseApi';
import type {
  CreateItemRequest,
  ItemsListResponse,
  ItemsQueryParams,
  UpdateItemRequest,
  WorkspaceItem,
} from '../model/itemTypes';

export const itemsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getItems: builder.query<ItemsListResponse, ItemsQueryParams | void>({
      query: params => ({
        url: 'items',
        method: 'GET',
        params: params
          ? {
              ...(params.cursor ? {cursor: params.cursor} : {}),
              ...(params.limit ? {limit: params.limit} : {}),
              ...(params.q ? {q: params.q} : {}),
              ...(params.status && params.status !== 'all'
                ? {status: params.status}
                : {}),
            }
          : undefined,
      }),
      providesTags: ['Items'],
    }),
    createItem: builder.mutation<WorkspaceItem, CreateItemRequest>({
      query: ({idempotencyKey, ...body}) => ({
        url: 'items',
        method: 'POST',
        data: body,
        ...(idempotencyKey
          ? {headers: {'Idempotency-Key': idempotencyKey}}
          : {}),
      }),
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
  useLazyGetItemsQuery,
  useCreateItemMutation,
  useUpdateItemMutation,
  useDeleteItemMutation,
} = itemsApi;
