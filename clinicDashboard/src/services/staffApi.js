import { api } from './api';

export const staffApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getStaff: builder.query({
      query: () => '/clinic/staff',
      providesTags: ['Staff'],
    }),
    createStaff: builder.mutation({
      query: (data) => ({
        url: '/clinic/staff',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Staff'],
    }),
    updateStaffStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/clinic/staff/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Staff'],
    }),
    getStaffById: builder.query({
      query: (id) => `/clinic/staff/${id}`,
      providesTags: (result, error, id) => [{ type: 'Staff', id }],
    }),
    updateStaff: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/clinic/staff/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Staff', id }, 'Staff'],
    }),
    deleteStaff: builder.mutation({
      query: (id) => ({
        url: `/clinic/staff/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Staff'],
    }),
    resetStaffPassword: builder.mutation({
      query: ({ id, newPassword }) => ({
        url: `/clinic/staff/${id}/reset-password`,
        method: 'PATCH',
        body: { newPassword },
      }),
      invalidatesTags: ['Staff'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffStatusMutation,
  useGetStaffByIdQuery,
  useUpdateStaffMutation,
  useDeleteStaffMutation,
  useResetStaffPasswordMutation,
} = staffApi;
