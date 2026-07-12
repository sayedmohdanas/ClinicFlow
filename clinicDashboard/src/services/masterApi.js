import { api } from './api';

export const masterApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMasterData: builder.query({
      query: ({ entity, active, search }) => {
        let url = `/clinic/master/${entity}?`;
        if (active !== null && active !== undefined) url += `active=${active}&`;
        if (search) url += `search=${encodeURIComponent(search)}`;
        return url;
      },
      providesTags: ['MasterData'],
    }),
    createMasterData: builder.mutation({
      query: ({ entity, data }) => ({
        url: `/clinic/master/${entity}`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['MasterData'],
    }),
    updateMasterData: builder.mutation({
      query: ({ entity, id, data }) => ({
        url: `/clinic/master/${entity}/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['MasterData'],
    }),
    updateMasterDataStatus: builder.mutation({
      query: ({ entity, id, active }) => ({
        url: `/clinic/master/${entity}/${id}/status`,
        method: 'PATCH',
        body: { active },
      }),
      invalidatesTags: ['MasterData'],
    }),
    reorderMasterData: builder.mutation({
      query: ({ entity, items }) => ({
        url: `/clinic/master/${entity}/reorder`,
        method: 'PUT',
        body: { items },
      }),
      invalidatesTags: ['MasterData'],
    }),
  }),
});

export const {
  useGetMasterDataQuery,
  useCreateMasterDataMutation,
  useUpdateMasterDataMutation,
  useUpdateMasterDataStatusMutation,
  useReorderMasterDataMutation
} = masterApi;

