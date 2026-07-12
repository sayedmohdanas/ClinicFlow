import { api } from './api';

export const pharmacyApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPendingPrescriptions: builder.query({
      query: () => '/clinic/pharmacy/pending-prescriptions',
      providesTags: ['Pharmacy'],
    }),
    getPrescriptionById: builder.query({
      query: (id) => `/clinic/pharmacy/prescriptions/${id}`,
      providesTags: (result, error, id) => [{ type: 'Pharmacy', id }],
    }),
    dispenseMedicines: builder.mutation({
      query: (body) => ({
        url: '/clinic/pharmacy/dispense',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Pharmacy'],
    }),
  }),
});

export const {
  useGetPendingPrescriptionsQuery,
  useGetPrescriptionByIdQuery,
  useDispenseMedicinesMutation,
} = pharmacyApi;
