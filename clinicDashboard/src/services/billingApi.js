import { api } from './api';

export const billingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getInvoices: builder.query({
      query: () => '/clinic/billing/invoices',
      providesTags: ['Invoice'],
    }),
    getInvoiceById: builder.query({
      query: (id) => `/clinic/billing/invoices/${id}`,
      providesTags: (result, error, id) => [{ type: 'Invoice', id }],
    }),
    generateInvoice: builder.mutation({
      query: (data) => ({
        url: '/clinic/billing/invoices/generate',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Invoice'],
    }),
    addInvoiceItem: builder.mutation({
      query: ({ invoiceId, data }) => ({
        url: `/clinic/billing/invoices/${invoiceId}/items`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { invoiceId }) => [{ type: 'Invoice', id: invoiceId }, 'Invoice'],
    }),
    removeInvoiceItem: builder.mutation({
      query: ({ invoiceId, itemId }) => ({
        url: `/clinic/billing/invoices/${invoiceId}/items/${itemId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { invoiceId }) => [{ type: 'Invoice', id: invoiceId }, 'Invoice'],
    }),
    addPayment: builder.mutation({
      query: ({ invoiceId, data }) => ({
        url: `/clinic/billing/invoices/${invoiceId}/payments`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, { invoiceId }) => [{ type: 'Invoice', id: invoiceId }, 'Invoice', 'Payment'],
    }),
    getPayments: builder.query({
      query: () => '/clinic/billing/payments',
      providesTags: ['Payment'],
    }),
  }),
});

export const {
  useGetInvoicesQuery,
  useGetInvoiceByIdQuery,
  useGenerateInvoiceMutation,
  useAddInvoiceItemMutation,
  useRemoveInvoiceItemMutation,
  useAddPaymentMutation,
  useGetPaymentsQuery,
} = billingApi;
