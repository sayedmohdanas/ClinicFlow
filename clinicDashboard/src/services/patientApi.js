import { api } from './api';

export const patientApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPatients: builder.query({
      query: (searchQuery = '') => `/clinic/patients${searchQuery ? `?q=${searchQuery}` : ''}`,
      providesTags: ['Patients'],
    }),
    getPatientById: builder.query({
      query: (id) => `/clinic/patients/${id}`,
      providesTags: (result, error, id) => [{ type: 'Patient', id }],
    }),
    createPatient: builder.mutation({
      query: (patientData) => ({
        url: '/clinic/patients',
        method: 'POST',
        body: patientData,
      }),
      invalidatesTags: ['Patients'],
    }),
    updatePatient: builder.mutation({
      query: ({ id, ...patientUpdateData }) => ({
        url: `/clinic/patients/${id}`,
        method: 'PUT',
        body: patientUpdateData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Patient', id }, 'Patients'],
    }),
  }),
});

export const { 
  useGetPatientsQuery, 
  useGetPatientByIdQuery,
  useCreatePatientMutation,
  useUpdatePatientMutation
} = patientApi;
