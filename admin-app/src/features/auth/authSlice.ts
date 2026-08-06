import { createSlice } from '@reduxjs/toolkit';

export interface AuthState {
  accessToken: string | null;
  user: null;
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuth(state) {
      state.accessToken = null;
      state.user = null;
    },
  },
});

export const { clearAuth } = authSlice.actions;
export default authSlice.reducer;
