import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User, Pet } from '../types';

const initialState: AuthState = {
  user: null,
  pet: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User | null>) {
      state.user = action.payload;
      state.isAuthenticated = action.payload !== null;
      state.error = null;
    },
    setPet(state, action: PayloadAction<Pet | null>) {
      state.pet = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.isLoading = false;
    },
    logout(state) {
      state.user = null;
      state.pet = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
    },
    updateUserProfile(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    updatePetProfile(state, action: PayloadAction<Partial<Pet>>) {
      if (state.pet) {
        state.pet = { ...state.pet, ...action.payload };
      }
    },
  },
});

export const {
  setUser,
  setPet,
  setLoading,
  setError,
  logout,
  updateUserProfile,
  updatePetProfile,
} = authSlice.actions;

export default authSlice.reducer;
