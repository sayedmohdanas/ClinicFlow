import { api } from '../../services/api';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    verifyClinic: builder.query({
      queryFn: async (clinicCode, _api, _extraOptions, baseQuery) => {
        const normalized = clinicCode.toLowerCase().trim();

        // Super admin 'root' — no API call needed
        if (normalized === 'root') {
          return { data: { name: 'System Root', clinic_code: 'root', logo: 'R' } };
        }

        // Fetch only this specific clinic by code
        const result = await baseQuery({ url: `/superadmin/clinics/verify/${normalized}` });

        if (result.error) {
          return { error: { status: result.error.status, data: { message: result.error.data?.message || `Clinic code "${clinicCode}" not found.` } } };
        }

        const d = result.data?.data;
        if (!d) {
          return { error: { status: 404, data: { message: `Clinic code "${clinicCode}" does not exist.` } } };
        }

        return {
          data: {
            name: d.name,
            clinic_code: d.clinic_code,
            short_name: d.short_name,
            logo: d.logo || d.name[0].toUpperCase(),
            login_logo: d.login_logo,
            city: d.city,
            state: d.state,
            allowed_modules: d.allowed_modules,
          }
        };
      },
    }),
    login: builder.mutation({
      query: ({ email, password, clinicCode }) => ({
        url: '/auth/login',
        method: 'POST',
        headers: {
          'x-clinic-code': clinicCode
        },
        body: { email, password },
      }),
    }),
    forgotPassword: builder.mutation({
      query: ({ email, clinicCode }) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        headers: {
          'x-clinic-code': clinicCode
        },
        body: { email },
      }),
    }),
    changePassword: builder.mutation({
      query: (data) => ({
        url: '/auth/change-password',
        method: 'PUT',
        body: data,
      }),
    }),
  }),
});

export const { useLazyVerifyClinicQuery, useLoginMutation, useForgotPasswordMutation, useChangePasswordMutation } = authApi;
