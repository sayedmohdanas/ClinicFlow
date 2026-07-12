import { api } from './api';

export const roleApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getRoles: builder.query({
      query: () => '/clinic/roles',
      providesTags: ['Roles'],
    }),
    getModules: builder.query({
      query: () => '/clinic/modules',
      providesTags: ['Roles'],
    }),
    createRole: builder.mutation({
      query: (newRole) => ({
        url: '/clinic/roles',
        method: 'POST',
        body: newRole,
      }),
      invalidatesTags: ['Roles'],
    }),
    updateRole: builder.mutation({
      query: ({ id, ...updatedRole }) => ({
        url: `/clinic/roles/${id}`,
        method: 'PUT',
        body: updatedRole,
      }),
      invalidatesTags: ['Roles'],
    }),
    deleteRole: builder.mutation({
      query: (id) => ({
        url: `/clinic/roles/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Roles'],
    }),
  }),
});

export const {
  useGetRolesQuery,
  useGetModulesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} = roleApi;
