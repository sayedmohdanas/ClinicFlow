import { api } from './api';

export const medicineApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMedicines: builder.query({
      query: () => '/clinic/medicines',
      providesTags: ['Medicines'],
    }),
    createMedicine: builder.mutation({
      query: (data) => ({
        url: '/clinic/medicines',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Medicines'],
    }),
    updateMedicine: builder.mutation({
      query: ({ id, data }) => ({
        url: `/clinic/medicines/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Medicines'],
    }),
  }),
});

export const {
  useGetMedicinesQuery,
  useCreateMedicineMutation,
  useUpdateMedicineMutation,
} = medicineApi;
