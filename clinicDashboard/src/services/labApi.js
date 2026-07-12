import { api } from './api';

export const labApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPendingOrders: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.search) queryParams.append('search', params.search);
        if (params.date) queryParams.append('date', params.date);
        return `/clinic/lab/pending-orders?${queryParams.toString()}`;
      },
      providesTags: ['Lab'],
    }),
    getAllReports: builder.query({
      query: () => '/clinic/lab/reports',
      providesTags: ['Lab'],
    }),
    getPatientLabOrders: builder.query({
      query: (patientId) => `/clinic/lab/patient-orders?patient_id=${patientId}`,
      providesTags: ['Lab'],
    }),
    getOrderById: builder.query({
      query: (id) => `/clinic/lab/orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Lab', id }],
    }),

    collectSample: builder.mutation({
      query: (id) => ({
        url: `/clinic/lab/orders/${id}/collect-sample`,
        method: 'POST',
      }),
      invalidatesTags: ['Lab'],
    }),
    processTest: builder.mutation({
      query: (id) => ({
        url: `/clinic/lab/orders/${id}/process`,
        method: 'POST',
      }),
      invalidatesTags: ['Lab'],
    }),
    uploadReport: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/clinic/lab/orders/${id}/upload-report`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Lab'],
    }),
    generateLabInvoice: builder.mutation({
      query: (body) => ({
        url: '/clinic/lab/generate-invoice',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Lab'],
    }),
  }),
});

export const {
  useGetPendingOrdersQuery,
  useGetAllReportsQuery,
  useGetPatientLabOrdersQuery,
  useGetOrderByIdQuery,
  useAcceptOrderMutation,
  useCollectSampleMutation,
  useProcessTestMutation,
  useUploadReportMutation,
  useGenerateLabInvoiceMutation,
} = labApi;
