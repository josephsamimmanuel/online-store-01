import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import { adminBooksApi } from '../features/books/adminBooksApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [adminBooksApi.reducerPath]: adminBooksApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(adminBooksApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
