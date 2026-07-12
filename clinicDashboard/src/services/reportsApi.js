import { api } from './api';

export const reportsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getReportsDashboard: builder.query({
      query: (params) => ({
        url: '/clinic/reports/dashboard',
        params,
      }),
      providesTags: ['Report'],
    }),
  }),
});

export const {
  useGetReportsDashboardQuery,
} = reportsApi;
