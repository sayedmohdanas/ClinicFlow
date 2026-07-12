import { api } from './api';

export const visitApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllConsultations: builder.query({
      query: () => ({
        url: '/clinic/visits',
        method: 'GET',
      }),
      providesTags: ['Visit'],
    }),
    getDiagnosesAnalytics: builder.query({
      query: (params) => ({
        url: '/clinic/visits/analytics/diagnoses',
        method: 'GET',
        params,
      }),
      providesTags: ['Visit'],
    }),
    getConsultationWorkspace: builder.query({
      query: (visitId) => ({
        url: `/clinic/visits/workspace/${visitId}`,
        method: 'GET',
      }),
      providesTags: (result, error, id) => [{ type: 'Visit', id }],
    }),
    saveConsultationDraft: builder.mutation({
      query: ({ visitId, data }) => ({
        url: `/clinic/visits/${visitId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { visitId }) => [{ type: 'Visit', id: visitId }],
    }),
    completeConsultation: builder.mutation({
      query: ({ visitId, data }) => ({
        url: `/clinic/visits/${visitId}/complete`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Visit', 'Queue', 'Appointment', 'Lab', 'Pharmacy', 'Prescription'],
    }),
  }),
});

export const {
  useGetAllConsultationsQuery,
  useGetDiagnosesAnalyticsQuery,
  useGetConsultationWorkspaceQuery,
  useSaveConsultationDraftMutation,
  useCompleteConsultationMutation,
} = visitApi;
