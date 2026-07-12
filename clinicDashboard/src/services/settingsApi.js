import { api } from './api';

export const settingsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getClinicSettings: builder.query({
      query: () => '/clinic/settings',
      providesTags: ['ClinicSettings'],
    }),
    updateClinicSettings: builder.mutation({
      query: (data) => ({
        url: '/clinic/settings',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['ClinicSettings'],
    }),
  }),
});

export const { useGetClinicSettingsQuery, useUpdateClinicSettingsMutation } = settingsApi;
