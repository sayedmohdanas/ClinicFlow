import { api } from './api';

export const appointmentApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAppointments: builder.query({
      query: ({ date, status } = {}) => {
        let url = '/clinic/appointments';
        const params = new URLSearchParams();
        if (date) params.append('date', date);
        if (status) params.append('status', status);
        if (params.toString()) url += `?${params.toString()}`;
        return url;
      },
      providesTags: ['Appointments'],
    }),
    createAppointment: builder.mutation({
      query: (appointmentData) => ({
        url: '/clinic/appointments',
        method: 'POST',
        body: appointmentData,
      }),
      invalidatesTags: ['Appointments'],
    }),
    updateAppointment: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/clinic/appointments/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Appointments'],
    }),
    cancelAppointment: builder.mutation({
      query: (id) => ({
        url: `/clinic/appointments/${id}/cancel`,
        method: 'PUT',
      }),
      invalidatesTags: ['Appointments'],
    }),
  }),
});

export const { 
  useGetAppointmentsQuery, 
  useCreateAppointmentMutation, 
  useUpdateAppointmentMutation,
  useCancelAppointmentMutation 
} = appointmentApi;
