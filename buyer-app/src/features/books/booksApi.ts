import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api';

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    getBooks: builder.query<unknown[], void>({
      query: () => '/books',
    }),
  }),
});

export const { useGetBooksQuery } = booksApi;
