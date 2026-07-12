import { api } from './api';

export const documentApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDocuments: builder.query({
      query: (params) => ({
        url: '/clinic/documents',
        method: 'GET',
        params,
      }),
      providesTags: ['Document'],
    }),
    uploadDocument: builder.mutation({
      query: (formData) => ({
        url: '/clinic/documents',
        method: 'POST',
        body: formData,
        // When using FormData with fetch/RTK query, do not set Content-Type manually.
        // The browser will automatically set it to multipart/form-data with the correct boundary.
      }),
      invalidatesTags: ['Document'],
    }),
    deleteDocument: builder.mutation({
      query: (id) => ({
        url: `/clinic/documents/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Document'],
    }),
  }),
});

export const {
  useGetDocumentsQuery,
  useUploadDocumentMutation,
  useDeleteDocumentMutation,
} = documentApi;
