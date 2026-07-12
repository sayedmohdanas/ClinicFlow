import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1',
  prepareHeaders: (headers, { getState }) => {
    // 1. Get token from auth state
    const token = getState().auth.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    // 2. Get active clinic code from state
    const clinic = getState().auth.clinic;
    if (clinic && clinic.clinic_code && !headers.has('x-clinic-code')) {
      headers.set('x-clinic-code', clinic.clinic_code);
    }

    return headers;
  },
});

// Create base API service
export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Clinics', 'Patients', 'Medicines', 'Prescriptions', 'User', 'Appointments', 'Queue', 'Staff'],
  endpoints: () => ({}), // Endpoints will be injected by features using injectEndpoints
});
