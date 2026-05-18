import AsyncStorage from '@react-native-async-storage/async-storage';
import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {API_URL} from '../../utils/config';
import {RootState} from '../../app/store';

/* =======================
   Types
======================= */

export type AccountType =
  | 'patient'
  | 'wholesaler'
  | 'retailer'
  | 'dialysis'
  | 'insurance';

const ACCOUNT_TYPES: AccountType[] = [
  'patient',
  'wholesaler',
  'retailer',
  'dialysis',
  'insurance',
];

export interface UserLocation {
  address?: string;
  lat?: number;
  lng?: number;
}

export interface Business {
  id: number;
  name?: string;
  type?: string;
  business_type?: string;
  phone?: string;
  bio?: string;
  doc_url?: string | null;
  active?: number | boolean;
  address?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  [key: string]: any;
}

export interface User {
  id: number;
  phone: string;
  first_name: string;
  last_name: string;
  account?: AccountType | string;
  email?: string;
  business?: Business | null;
  location?: UserLocation | null;
  token?: string;
  [key: string]: any;
}

export interface ApiResponse<T = any> {
  status?: boolean;
  message?: string;
  user?: User;
  token?: string;
  config?: Record<string, any>;
  data?: T;
  error?: string;
  errors?: Record<string, any>;
  exists?: boolean;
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
  doc_type?: string;
  account: string;
}

export interface UserUpdateProfileDTO {
  user_id?: string | number;
  business_id?: string | number;
  first_name: string;
  last_name: string;
  phone: string;
  business_name?: string;
  business_phone?: string;
  bio?: string;
  doc_url?: string | null;
  account?: string;
}

export interface PhoneCheckDTO {
  phone: string;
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
  let p = String(phone || '').replace(/\D/g, '');

  if (p.startsWith('0')) {
    p = p.slice(1);
  }

  if (p.length === 9) {
    p = `255${p}`;
  }

  if (!/^(255|254)\d{9}$/.test(p)) {
    return null;
  }

  return p;
};

const normalizeAccount = (account?: string): AccountType | null => {
  const value = account?.trim().toLowerCase();

  if (!value) {
    return null;
  }

  if (!ACCOUNT_TYPES.includes(value as AccountType)) {
    return null;
  }

  return value as AccountType;
};

const getValidationMessage = (result: ApiResponse | any): string => {
  if (result?.error) {
    return result.error;
  }

  if (result?.message) {
    return result.message;
  }

  if (result?.errors) {
    const firstError = Object.values(result.errors).flat()[0];

    if (typeof firstError === 'string') {
      return firstError;
    }
  }

  return 'Request failed';
};

const parseApiResponse = async (res: Response): Promise<any> => {
  const text = await res.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {
      status: false,
      message: text || 'Invalid server response',
    };
  }
};

const getAuthHeader = async (stateToken?: string | null) => {
  const storedToken = await AsyncStorage.getItem('token');
  const token = stateToken || storedToken;

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
};

const saveSession = async (token: string, user: User) => {
  const userWithToken = {...user, token};

  await Promise.all([
    AsyncStorage.setItem('token', token),
    AsyncStorage.setItem('user', JSON.stringify(userWithToken)),
  ]);
};

const saveUserOnly = async (user: User, token?: string | null) => {
  const userWithToken = token ? {...user, token} : user;

  await AsyncStorage.setItem('user', JSON.stringify(userWithToken));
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
    return rejectWithValue('Already logged in');
  }

  try {
    const phone = normalizePhone(data.phone);

    if (!phone) {
      return rejectWithValue('Invalid phone number');
    }

    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone,
        password: data.password,
      }),
    });

    const result: ApiResponse = await parseApiResponse(res);

    if (!res.ok || !result.status || !result.token || !result.user) {
      return rejectWithValue(
        result.error || result.message || 'Login failed',
      );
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
  {token: string; user: User; config?: Record<string, any>; message?: string},
  UserRegisterDTO,
  {rejectValue: string}
>('user/register', async (data, {rejectWithValue}) => {
  try {
    const phone = normalizePhone(data.phone);

    if (!phone) {
      return rejectWithValue('Invalid phone number');
    }

    const account = normalizeAccount(data.account);

    if (!account) {
      return rejectWithValue('Please select a valid account type');
    }

    const payload: any = {
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      phone,
      password: data.password,
      account,
    };

    if (account !== 'patient') {
      if (!data.business_name?.trim()) {
        return rejectWithValue('Business name is required');
      }

      payload.business_name = data.business_name.trim();

      if (data.doc_url) {
        payload.doc_url = data.doc_url;
      }

      if (data.doc_type) {
        payload.doc_type = data.doc_type;
      }
    }

    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const result: ApiResponse = await parseApiResponse(res);

    if (!res.ok || !result.status || !result.token || !result.user) {
      return rejectWithValue(
        getValidationMessage(result) || 'Registration failed',
      );
    }

    return {
      token: result.token,
      user: result.user,
      config: result.config,
      message: result.message,
    };
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Network error');
  }
});

export const userUpdateProfile = createAsyncThunk<
  {user: User; message?: string; config?: Record<string, any>},
  UserUpdateProfileDTO,
  {rejectValue: string; state: RootState}
>('user/updateProfile', async (data, {rejectWithValue, getState}) => {
  try {
    const state = getState();
    const currentUser = state.user.user;
    const token = state.user.token;

    const phone = normalizePhone(data.phone);

    if (!phone) {
      return rejectWithValue('Invalid phone number');
    }

    const businessPhone = data.business_phone
      ? normalizePhone(data.business_phone)
      : null;

    if (data.business_phone && !businessPhone) {
      return rejectWithValue('Invalid business phone number');
    }

    const authHeader = await getAuthHeader(token);

    if (!authHeader.Authorization) {
      return rejectWithValue('You are not logged in. Please login again.');
    }

    const payload = {
      user_id: data.user_id,
      business_id: data.business_id,
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      phone,
      business_name: data.business_name?.trim() || null,
      business_phone: businessPhone,
      bio: data.bio?.trim() || null,
      doc_url: data.doc_url || null,
      account: data.account,
    };

    const res = await fetch(`${API_URL}/patient/update-profile`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...authHeader,
      },
      body: JSON.stringify(payload),
    });

    const result: ApiResponse | any = await parseApiResponse(res);

    if (!res.ok || result?.status === false) {
      return rejectWithValue(
        result?.error ||
          result?.message ||
          `Profile update failed with status ${res.status}`,
      );
    }

    const fallbackUser: User = {
      ...(currentUser as User),
      first_name: payload.first_name,
      last_name: payload.last_name,
      phone: payload.phone,
      account: payload.account || currentUser?.account,
      business: {
        ...(currentUser?.business || ({} as Business)),
        id: Number(payload.business_id || currentUser?.business?.id || 0),
        name: payload.business_name || currentUser?.business?.name,
        phone: payload.business_phone || currentUser?.business?.phone,
        bio: payload.bio || currentUser?.business?.bio,
        doc_url: payload.doc_url || currentUser?.business?.doc_url || null,
      },
    };

    const updatedUser: User =
      result?.user ||
      result?.data?.user ||
      (result?.data?.id ? result.data : null) ||
      fallbackUser;

    await saveUserOnly(updatedUser, token);

    return {
      user: updatedUser,
      message: result?.message || 'Profile updated successfully',
      config: result?.config,
    };
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Network error');
  }
});

export const checkNumber = createAsyncThunk<
  {exists: boolean},
  PhoneCheckDTO,
  {rejectValue: string}
>('user/checkNumber', async (data, {rejectWithValue}) => {
  try {
    const phone = normalizePhone(data.phone);

    if (!phone) {
      return rejectWithValue('Invalid phone number');
    }

    const account = normalizeAccount(data.account);

    if (!account) {
      return rejectWithValue('Please select a valid account type');
    }

    const res = await fetch(`${API_URL}/auth/check-number`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone,
        account,
      }),
    });

    const result: ApiResponse = await parseApiResponse(res);

    if (!res.ok || !result.status) {
      return rejectWithValue(
        getValidationMessage(result) || 'Phone check failed',
      );
    }

    return {
      exists: !!result.exists,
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
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result: ApiResponse = await parseApiResponse(res);

    if (!res.ok || !result.status || !result.token || !result.user) {
      return rejectWithValue(
        getValidationMessage(result) || 'Verification failed',
      );
    }

    await saveSession(result.token, result.user);

    return {
      token: result.token,
      user: result.user,
    };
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
    const phone = normalizePhone(data.phone);

    if (!phone) {
      return rejectWithValue('Invalid phone number');
    }

    const res = await fetch(`${API_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({phone}),
    });

    const result: ApiResponse = await parseApiResponse(res);

    if (!res.ok || !result.status) {
      return rejectWithValue(getValidationMessage(result) || 'Request failed');
    }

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
    const phone = normalizePhone(data.phone);

    if (!phone) {
      return rejectWithValue('Invalid phone number');
    }

    const res = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone,
        code: data.code,
        password: data.password,
      }),
    });

    const result: ApiResponse = await parseApiResponse(res);

    if (!res.ok || !result.status) {
      return rejectWithValue(getValidationMessage(result) || 'Reset failed');
    }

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
      state.user = {...action.payload.user, token: action.payload.token};
    },

    userLogout(state) {
      state.token = null;
      state.user = null;
      state.config = {};
      state.message = null;

      void clearSession();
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

      if (action.payload === 'Already logged in') {
        return;
      }

      state.message = action.payload || 'Request failed';
    };

    builder
      .addCase(userLogin.pending, pending)
      .addCase(userLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = {...action.payload.user, token: action.payload.token};
        state.config = action.payload.config || {};
        state.message = null;
      })
      .addCase(userLogin.rejected, rejected)

      .addCase(userRegister.pending, pending)
      .addCase(userRegister.fulfilled, (state, action) => {
        state.loading = false;
        state.message =
          action.payload.message || 'User Account created successfully';
        state.config = action.payload.config || state.config || {};
      })
      .addCase(userRegister.rejected, rejected)

      .addCase(userUpdateProfile.pending, pending)
      .addCase(userUpdateProfile.fulfilled, (state, action) => {
        state.loading = false;

        state.user = {
          ...(state.user || {}),
          ...action.payload.user,
          token: state.token || action.payload.user.token,
        } as User;

        state.message = action.payload.message || 'Profile updated successfully';
        state.config = action.payload.config || state.config || {};
      })
      .addCase(userUpdateProfile.rejected, rejected)

      .addCase(checkNumber.pending, pending)
      .addCase(checkNumber.fulfilled, state => {
        state.loading = false;
        state.message = null;
      })
      .addCase(checkNumber.rejected, rejected)

      .addCase(userVerify.pending, pending)
      .addCase(userVerify.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = {...action.payload.user, token: action.payload.token};
        state.message = null;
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
      dispatch(
        restoreSession({
          token,
          user: JSON.parse(user),
        }),
      );
    }
  },
);