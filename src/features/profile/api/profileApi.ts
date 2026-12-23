import {baseApi} from '@core/api/baseApi';
import type {UpdateProfileRequest, UserProfile} from '../model/profileTypes';

export const profileApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getMe: builder.query<UserProfile, void>({
      query: () => ({url: 'me', method: 'GET'}),
      providesTags: ['Me'],
    }),
    updateProfile: builder.mutation<UserProfile, UpdateProfileRequest>({
      query: body => ({url: 'profile', method: 'PATCH', data: body}),
      invalidatesTags: ['Me'],
    }),
  }),
});

export const {useGetMeQuery, useUpdateProfileMutation} = profileApi;
