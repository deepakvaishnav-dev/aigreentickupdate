import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { LoginRequest, LoginResponse, AuthState, User } from '../types/auth';
import { AiGreenTickApi } from '@/services/api'; // Import our API service

// Async thunk for login using our API service
export const loginUser = createAsyncThunk<
  LoginResponse,
  LoginRequest,
  { rejectValue: string }
>('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const data = await AiGreenTickApi.auth.login(credentials);

    if (data.success) {
      localStorage.setItem('auth_token', data.success.api_token);
      localStorage.setItem('user', JSON.stringify(data.success));
    }
    return data;
  } catch (error: any) {
    if (error.response) {
      const errorMessage =
        error.response.data?.error ||
        error.response.data?.message ||
        'Login failed';
      return rejectWithValue(errorMessage);
    } else if (error.request) {
      // Network error
      return rejectWithValue('Network error. Please check your connection.');
    } else {
      // Other error
      return rejectWithValue(error.message || 'An unexpected error occurred.');
    }
  }
});

// Async thunk for logout using our API service
export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    // Use the API service logout method
    await AiGreenTickApi.auth.logout();
  } catch (error) {
    // Even if logout request fails, we still want to clear local data
    console.warn('Logout request failed, but clearing local data anyway');
  }

  // Clear our custom keys as well
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
});

// Async thunk for user registration
export const registerUser = createAsyncThunk<
  LoginResponse,
  { name: string; email: string; password: string; mobile: string },
  { rejectValue: string }
>('auth/registerUser', async (userData, { rejectWithValue }) => {
  try {
    const data = await AiGreenTickApi.auth.register(userData);

    // Check if registration was successful
    if ('success' in data) {
      // Store token and user data if registration returns login data
      localStorage.setItem('auth_token', data.success.api_token);
      localStorage.setItem('user', JSON.stringify(data.success));
      return data;
    } else {
      // Registration failed with error message
      return rejectWithValue(data.error);
    }
  } catch (error: any) {
    if (error.response) {
      const errorMessage =
        error.response.data?.error ||
        error.response.data?.message ||
        'Registration failed';
      return rejectWithValue(errorMessage);
    } else if (error.request) {
      return rejectWithValue('Network error. Please check your connection.');
    } else {
      return rejectWithValue(error.message || 'An unexpected error occurred.');
    }
  }
});

// Async thunk to initialize auth state from stored data
export const initializeAuth = createAsyncThunk(
  'auth/initializeAuth',
  async () => {
    const token = localStorage.getItem('auth_token');
    const userString = localStorage.getItem('user');

    if (token && userString) {
      try {
        const user = JSON.parse(userString);
        // Set the token in our API service for future requests
        AiGreenTickApi.utils.setAuthToken(token);
        return { user, token };
      } catch (error) {
        // If stored data is corrupted, clear it
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        throw new Error('Stored user data is corrupted');
      }
    }

    throw new Error('No stored authentication data');
  }
);

// Initial state
const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('ai_green_tick_token') || null,
  isLoading: false,
  error: null,
  isAuthenticated: localStorage.getItem('isAuthenticated') || null,
};

// Auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;

      // Also set token in API service
      AiGreenTickApi.utils.setAuthToken(action.payload.token);
    },
    clearCredentials: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;

      // Clear token from API service as well
      localStorage.removeItem('ai_green_tick_token');
      localStorage.removeItem('ai_green_tick_user');
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login cases
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        localStorage.setItem('isAuthenticated' , 'true')
        state.user = action.payload.success;
        state.token = action.payload.success.api_token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Login failed';
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
      })

      // Registration cases
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.success;
        state.token = action.payload.success.api_token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Registration failed';
        state.isAuthenticated = false;
      })

      // Logout cases
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        // Even if logout fails, clear the state
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })

      // Initialize auth cases
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearError, setCredentials, clearCredentials, setLoading } =
  authSlice.actions;

// Selectors
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectToken = (state: { auth: AuthState }) => state.auth.token;
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  state.auth.isAuthenticated;
export const selectIsLoading = (state: { auth: AuthState }) =>
  state.auth.isLoading;
export const selectError = (state: { auth: AuthState }) => state.auth.error;

export default authSlice.reducer;
