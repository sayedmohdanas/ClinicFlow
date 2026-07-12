import { api } from './api';

export const profileApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMyProfile: builder.query({
      query: () => '/clinic/me',
      providesTags: ['Profile'],
    }),
    updateMyProfile: builder.mutation({
      query: (data) => ({
        url: '/clinic/me',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Profile'],
    }),
  }),
});

export const { useGetMyProfileQuery, useUpdateMyProfileMutation } = profileApi;
