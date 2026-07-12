import { api } from './api';

export const queueApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getQueue: builder.query({
      query: () => '/clinic/queue',
      providesTags: ['Queue'],
    }),
    getReceptionVitals: builder.query({
      query: () => '/clinic/queue/vitals/reception',
    }),
    walkIn: builder.mutation({
      query: (data) => ({
        url: '/clinic/queue/walkin',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Queue', 'Appointments', 'Patients'],
    }),
    checkIn: builder.mutation({
      query: ({ appointmentId, data }) => ({
        url: `/clinic/queue/checkin/${appointmentId}`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Queue', 'Appointments'],
    }),
    updateQueueStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/clinic/queue/${id}/status`,
        method: 'PUT',
        body: { status }
      }),
      invalidatesTags: ['Queue', 'Appointments'],
    })
  }),
});

export const { 
  useGetQueueQuery,
  useGetReceptionVitalsQuery,
  useWalkInMutation,
  useCheckInMutation,
  useUpdateQueueStatusMutation
} = queueApi;
