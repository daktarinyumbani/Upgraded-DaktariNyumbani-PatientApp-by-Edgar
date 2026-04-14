import AsyncStorage from '@react-native-async-storage/async-storage';
import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {API_URL} from '../../utils/config';
import {RootState} from '../../app/store'; // make sure this path is correct

/* =======================
   Types
======================= */
export interface UserLocation {
  address?: string;
  lat?: number;
  lng?: number;
}

export interface Business {
  id: number;
  name?: string;
}

export interface User {
  id: number;
  phone: string;
  first_name: string;
  last_name: string;
  email?: string;
  business: Business | null;
  location?: UserLocation | null;
  token?: string;
}

export interface ApiResponse<T = any> {
  status: boolean;
  message?: string;
  user?: User;
  token?: string;
  config?: Record<string, any>;
  data?: T;
  error?: string;
}

export interface UserLoginDTO {
  phone: string;
  password: string;
}

export interface UserRegisterDTO {
  first_name: string;
  last_name: string;
  phone: string;
  password: string;
  business_name?: string;
  doc_url?: string;
  account: string;
}

export interface PhoneVerificationDTO {
  user_id: string | number;
  code: string;
}

export interface ForgotPasswordDTO {
  phone: string;
}

export interface ResetPasswordDTO {
  phone: string;
  code: string;
  password: string;
}

export interface UserState {
  token: string | null;
  user: User | null;
  config: Record<string, any>;
  loading: boolean;
  message: string | null;
}

/* =======================
   Helpers
======================= */
const normalizePhone = (phone: string): string | null => {
  let p = phone.replace(/\D/g, '');
  if (p.startsWith('0')) p = p.slice(1);
  if (p.length === 9) p = '255' + p;
  if (!/^(255|254)\d{9}$/.test(p)) return null;
  return p;
};

const saveSession = async (token: string, user: User) => {
  await Promise.all([
    AsyncStorage.setItem('token', token),
    AsyncStorage.setItem('user', JSON.stringify(user)),
  ]);
};

const clearSession = async () => {
  await Promise.all([
    AsyncStorage.removeItem('token'),
    AsyncStorage.removeItem('user'),
  ]);
};

/* =======================
   Thunks
======================= */
export const userLogin = createAsyncThunk<
  {token: string; user: User; config?: Record<string, any>},
  UserLoginDTO,
  {rejectValue: string; state: RootState}
>('user/login', async (data, {rejectWithValue, getState}) => {
  const state = getState();
  if (state.user.token) {
    return rejectWithValue('Already logged in'); // ✅ prevents duplicate login
  }

  try {
    const phone = normalizePhone(data.phone);
    if (!phone) return rejectWithValue('Invalid phone number');

    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({phone, password: data.password}),
    });

    const result: ApiResponse = await res.json();

    if (!result.status || !result.token || !result.user) {
      return rejectWithValue(result.error || result.message || 'Login failed');
    }

    await saveSession(result.token, result.user);

    return {
      token: result.token,
      user: result.user,
      config: result.config,
    };
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Network error');
  }
});

export const userRegister = createAsyncThunk<
  {token: string; user: User; config?: Record<string, any>},
  UserRegisterDTO,
  {rejectValue: string}
>('user/register', async (data, {rejectWithValue}) => {
  try {
    const phone = normalizePhone(data.phone);
    if (!phone) return rejectWithValue('Invalid phone number');

    const payload: any = {
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      phone,
      password: data.password,
      account: data.account,
    };

    if (data.account !== 'patient') {
      if (!data.business_name)
        return rejectWithValue('Business name is required');
      payload.business_name = data.business_name.trim();
      if (data.doc_url) payload.doc_url = data.doc_url;
    }

    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
    });

    const result: ApiResponse = await res.json();

    if (!result.status || !result.token || !result.user) {
      return rejectWithValue(result.message || 'Registration failed');
    }

    await saveSession(result.token, result.user);

    return {
      token: result.token,
      user: result.user,
      config: result.config,
    };
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Network error');
  }
});

export const userVerify = createAsyncThunk<
  {token: string; user: User},
  PhoneVerificationDTO,
  {rejectValue: string}
>('user/verify', async (data, {rejectWithValue}) => {
  try {
    const res = await fetch(`${API_URL}/auth/verify-phone`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
    });

    const result: ApiResponse = await res.json();

    if (!result.status || !result.token || !result.user) {
      return rejectWithValue(result.message || 'Verification failed');
    }

    await saveSession(result.token, result.user);

    return {token: result.token, user: result.user};
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Network error');
  }
});

export const forgotPassword = createAsyncThunk<
  ApiResponse,
  ForgotPasswordDTO,
  {rejectValue: string}
>('user/forgotPassword', async (data, {rejectWithValue}) => {
  try {
    const res = await fetch(`${API_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
    });

    const result: ApiResponse = await res.json();
    if (!result.status)
      return rejectWithValue(result.message || 'Request failed');

    return result;
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Network error');
  }
});

export const resetPassword = createAsyncThunk<
  ApiResponse,
  ResetPasswordDTO,
  {rejectValue: string}
>('user/resetPassword', async (data, {rejectWithValue}) => {
  try {
    const res = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
    });

    const result: ApiResponse = await res.json();
    if (!result.status)
      return rejectWithValue(result.message || 'Reset failed');

    return result;
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Network error');
  }
});

/* =======================
   Slice
======================= */
const initialState: UserState = {
  token: null,
  user: null,
  config: {},
  loading: false,
  message: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    restoreSession(state, action: PayloadAction<{token: string; user: User}>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    userLogout(state) {
      state.token = null;
      state.user = null;
      state.config = {};
      state.message = null;
      clearSession();
    },
    clearMessage(state) {
      state.message = null;
    },
  },
  extraReducers: builder => {
    const pending = (state: UserState) => {
      state.loading = true;
      state.message = null;
    };

    const rejected = (state: UserState, action: any) => {
      state.loading = false;
      // ✅ Ignore 'Already logged in' to prevent spam logs
      if (action.payload === 'Already logged in') return;
      state.message = action.payload || 'Request failed';
      console.log('this is a reject block');
    };

    builder
      .addCase(userLogin.pending, pending)
      .addCase(userLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = {...action.payload.user, token: action.payload.token};
        state.config = action.payload.config || {};
      })
      .addCase(userLogin.rejected, rejected)

      .addCase(userRegister.pending, pending)
      .addCase(userRegister.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = {...action.payload.user, token: action.payload.token};
        state.config = action.payload.config || {};
      })
      .addCase(userRegister.rejected, rejected)

      .addCase(userVerify.pending, pending)
      .addCase(userVerify.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = {...action.payload.user, token: action.payload.token};
      })
      .addCase(userVerify.rejected, rejected)

      .addCase(forgotPassword.pending, pending)
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message || null;
      })
      .addCase(forgotPassword.rejected, rejected)

      .addCase(resetPassword.pending, pending)
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message || null;
      })
      .addCase(resetPassword.rejected, rejected);
  },
});

export const {userLogout, clearMessage, restoreSession} = userSlice.actions;
export default userSlice.reducer;

/* =======================
   Restore session at app start
======================= */
export const restoreUserSession = createAsyncThunk<void>(
  'user/restoreSession',
  async (_, {dispatch}) => {
    const token = await AsyncStorage.getItem('token');
    const user = await AsyncStorage.getItem('user');
    if (token && user) {
      dispatch(restoreSession({token, user: JSON.parse(user)}));
    }
    // ⚠️ DO NOT dispatch userLogin here
  },
);
