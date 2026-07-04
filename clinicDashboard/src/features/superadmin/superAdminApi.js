import { api } from '../../services/api';

export const superAdminApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getClinics: builder.query({
      query: () => '/superadmin/clinics',
      providesTags: ['Clinics'],
    }),
    registerClinic: builder.mutation({
      query: (clinicData) => ({
        url: '/superadmin/register-clinic',
        method: 'POST',
        body: clinicData,
      }),
      invalidatesTags: ['Clinics'],
    }),
    updateClinic: builder.mutation({
      query: ({ id, ...clinicData }) => ({
        url: `/superadmin/clinics/${id}`,
        method: 'PUT',
        body: clinicData,
      }),
      invalidatesTags: ['Clinics'],
    }),
    toggleClinicStatus: builder.mutation({
      query: (id) => ({
        url: `/superadmin/clinics/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Clinics'],
    }),
  }),
});

export const { 
  useGetClinicsQuery, 
  useRegisterClinicMutation,
  useUpdateClinicMutation,
  useToggleClinicStatusMutation
} = superAdminApi;
