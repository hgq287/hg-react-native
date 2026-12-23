import {BaseQueryFn, createApi} from '@reduxjs/toolkit/query/react';

import {AppError, toAppError} from '@core/errors/appError';
import type {HttpClient, HttpRequestConfig} from '@core/http/types';

export type HttpBaseQueryArgs = HttpRequestConfig;

export type ApiThunkExtra = {
  httpClient: HttpClient;
};

export const httpClientBaseQuery: BaseQueryFn<
  HttpBaseQueryArgs,
  unknown,
  AppError
> = async (args, api) => {
  const extra = api.extra as ApiThunkExtra | undefined;
  if (!extra?.httpClient) {
    return {
      error: toAppError(
        new Error('HttpClient is missing from store thunk extraArgument.'),
      ),
    };
  }

  try {
    const response = await extra.httpClient.request<unknown>(args);
    return {data: response.data};
  } catch (error) {
    return {error: toAppError(error)};
  }
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: httpClientBaseQuery,
  tagTypes: ['Me', 'Notifications', 'Items'],
  endpoints: () => ({}),
});
