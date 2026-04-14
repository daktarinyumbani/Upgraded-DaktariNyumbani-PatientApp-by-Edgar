import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';
import type {RootState} from '../../app/store';

/* =======================
   TYPES
======================= */

export interface AmbulanceRequestDTO {
  ambulance_id: number;
}

export interface AmbulanceRatingDTO {
  comment: string;
  rating: number;
  service_request_id: number;
}

export interface SearchAmbulanceNearbyDTO {
  latitude: number;
  longitude: number;
  type: string;
}

export interface AmbulanceUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  phone?: string;
}

export interface Ambulance {
  id: number;
  company_name: string;
  type: string;
  available: boolean;
  address: string;
  cost: number;
  rating?: number | null;
  bio?: string | null;
  user?: AmbulanceUser | null;
}

export interface AmbulanceReview {
  id?: number;
  comment?: string | null;
  rating?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface AmbulanceRequest {
  id: number;
  ambulance_id: number;
  status?: string;
  date?: string;
  created_at?: string;
  updated_at?: string;
  ambulance?: Ambulance | null;
  review?: AmbulanceReview | null;
}

export interface ApiResponse<T = unknown> {
  status?: boolean;
  message?: string;
  error?: string;
  data?: T;
  ambulance?: Ambulance;
  ambulances?: Ambulance[];
  request?: AmbulanceRequest;
  requests?: AmbulanceRequest[];
}

interface AmbulanceState {
  ambulances: Ambulance[];
  ambulance: Ambulance | null;
  requests: AmbulanceRequest[];
  request: AmbulanceRequest | null;
  loading: boolean;
  error: string | null;
}

/* =======================
   INITIAL STATE
======================= */

const initialState: AmbulanceState = {
  ambulances: [],
  ambulance: null,
  requests: [],
  request: null,
  loading: false,
  error: null,
};

/* =======================
   HELPERS
======================= */

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'string') {
    return error;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as {message?: unknown}).message === 'string'
  ) {
    return (error as {message: string}).message;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'error' in error &&
    typeof (error as {error?: unknown}).error === 'string'
  ) {
    return (error as {error: string}).error;
  }

  return fallback;
};

const extractAmbulance = (
  payload: ApiResponse<{ambulance?: Ambulance} | Ambulance>,
): Ambulance | null => {
  if (
    payload?.data &&
    !Array.isArray(payload.data) &&
    typeof payload.data === 'object' &&
    'ambulance' in payload.data
  ) {
    return payload.data.ambulance ?? null;
  }

  return (payload?.data as Ambulance) ?? payload?.ambulance ?? null;
};

const extractAmbulances = (
  payload: ApiResponse<{ambulances?: Ambulance[]} | Ambulance[]>,
): Ambulance[] => {
  if (
    payload?.data &&
    !Array.isArray(payload.data) &&
    typeof payload.data === 'object' &&
    'ambulances' in payload.data
  ) {
    return payload.data.ambulances ?? [];
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  return payload?.ambulances ?? [];
};

const extractRequest = (
  payload: ApiResponse<{request?: AmbulanceRequest} | AmbulanceRequest>,
): AmbulanceRequest | null => {
  if (
    payload?.data &&
    !Array.isArray(payload.data) &&
    typeof payload.data === 'object' &&
    'request' in payload.data
  ) {
    return payload.data.request ?? null;
  }

  return (payload?.data as AmbulanceRequest) ?? payload?.request ?? null;
};

const extractRequests = (
  payload: ApiResponse<{requests?: AmbulanceRequest[]} | AmbulanceRequest[]>,
): AmbulanceRequest[] => {
  if (
    payload?.data &&
    !Array.isArray(payload.data) &&
    typeof payload.data === 'object' &&
    'requests' in payload.data
  ) {
    return payload.data.requests ?? [];
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  return payload?.requests ?? [];
};

/* =======================
   THUNKS
======================= */

export const getAmbulance = createAsyncThunk<
  ApiResponse<{ambulance?: Ambulance} | Ambulance>,
  {id: number},
  {rejectValue: string}
>('ambulance/getAmbulance', async ({id}, {rejectWithValue}) => {
  try {
    const header = await authHeader();

    const res = await fetch(`${API_URL}/ambulances/${id}`, {
      method: 'GET',
      headers: header,
    });

    const json = await res.json();

    if (!res.ok) {
      return rejectWithValue(
        getErrorMessage(json, 'Failed to fetch ambulance'),
      );
    }

    return json;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to fetch ambulance'));
  }
});

export const searchAmbulanceNearby = createAsyncThunk<
  ApiResponse<{ambulances?: Ambulance[]} | Ambulance[]>,
  SearchAmbulanceNearbyDTO,
  {rejectValue: string}
>('ambulance/searchNearby', async (data, {rejectWithValue}) => {
  try {
    const header = await authHeader();

    const res = await fetch(`${API_URL}/ambulances/search-nearby`, {
      method: 'POST',
      headers: {
        ...header,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      return rejectWithValue(
        getErrorMessage(json, 'Failed to search nearby ambulances'),
      );
    }

    return json;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to search nearby ambulances'),
    );
  }
});

export const getAmbulanceRequests = createAsyncThunk<
  ApiResponse<{requests?: AmbulanceRequest[]} | AmbulanceRequest[]>,
  void,
  {rejectValue: string}
>('ambulance/getAmbulanceRequests', async (_, {rejectWithValue}) => {
  try {
    const header = await authHeader();

    const res = await fetch(`${API_URL}/ambulance-requests`, {
      method: 'GET',
      headers: header,
    });

    const json = await res.json();

    if (!res.ok) {
      return rejectWithValue(
        getErrorMessage(json, 'Failed to fetch ambulance requests'),
      );
    }

    return json;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to fetch ambulance requests'),
    );
  }
});

export const getAmbulanceRequest = createAsyncThunk<
  ApiResponse<{request?: AmbulanceRequest} | AmbulanceRequest>,
  {id: number},
  {rejectValue: string}
>('ambulance/getAmbulanceRequest', async ({id}, {rejectWithValue}) => {
  try {
    const header = await authHeader();

    const res = await fetch(`${API_URL}/ambulance-requests/${id}`, {
      method: 'GET',
      headers: header,
    });

    const json = await res.json();

    if (!res.ok) {
      return rejectWithValue(
        getErrorMessage(json, 'Failed to fetch ambulance request'),
      );
    }

    return json;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to fetch ambulance request'),
    );
  }
});

export const postAmbulanceRequest = createAsyncThunk<
  ApiResponse,
  AmbulanceRequestDTO,
  {rejectValue: string}
>('ambulance/postAmbulanceRequest', async (data, {rejectWithValue}) => {
  try {
    const header = await authHeader();

    const res = await fetch(`${API_URL}/ambulance-requests`, {
      method: 'POST',
      headers: {
        ...header,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      return rejectWithValue(
        getErrorMessage(json, 'Failed to send ambulance request'),
      );
    }

    return json;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to send ambulance request'),
    );
  }
});

export const postAmbulanceRating = createAsyncThunk<
  ApiResponse,
  AmbulanceRatingDTO,
  {rejectValue: string}
>('ambulance/postAmbulanceRating', async (data, {rejectWithValue}) => {
  try {
    const header = await authHeader();

    const res = await fetch(`${API_URL}/ambulance-ratings`, {
      method: 'POST',
      headers: {
        ...header,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      return rejectWithValue(
        getErrorMessage(json, 'Failed to submit ambulance rating'),
      );
    }

    return json;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to submit ambulance rating'),
    );
  }
});

/* =======================
   SLICE
======================= */

const ambulanceSlice = createSlice({
  name: 'ambulance',
  initialState,
  reducers: {
    clearAmbulance(state) {
      state.ambulance = null;
      state.error = null;
    },
    clearAmbulanceRequest(state) {
      state.request = null;
      state.error = null;
    },
    clearAmbulanceError(state) {
      state.error = null;
    },
    clearAmbulanceMessageState(state) {
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getAmbulance.pending, state => {
        state.loading = true;
        state.error = null;
        state.ambulance = null;
      })
      .addCase(getAmbulance.fulfilled, (state, action) => {
        state.ambulance = extractAmbulance(action.payload);
        state.loading = false;
      })
      .addCase(getAmbulance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch ambulance';
      })

      .addCase(searchAmbulanceNearby.pending, state => {
        state.loading = true;
        state.error = null;
        state.ambulances = [];
      })
      .addCase(searchAmbulanceNearby.fulfilled, (state, action) => {
        state.ambulances = extractAmbulances(action.payload);
        state.loading = false;
      })
      .addCase(searchAmbulanceNearby.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to search nearby ambulances';
      })

      .addCase(getAmbulanceRequests.pending, state => {
        state.loading = true;
        state.error = null;
        state.requests = [];
      })
      .addCase(getAmbulanceRequests.fulfilled, (state, action) => {
        state.requests = extractRequests(action.payload);
        state.loading = false;
      })
      .addCase(getAmbulanceRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch ambulance requests';
      })

      .addCase(getAmbulanceRequest.pending, state => {
        state.loading = true;
        state.error = null;
        state.request = null;
      })
      .addCase(getAmbulanceRequest.fulfilled, (state, action) => {
        state.request = extractRequest(action.payload);
        state.loading = false;
      })
      .addCase(getAmbulanceRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch ambulance request';
      })

      .addCase(postAmbulanceRequest.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postAmbulanceRequest.fulfilled, state => {
        state.loading = false;
      })
      .addCase(postAmbulanceRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to send ambulance request';
      })

      .addCase(postAmbulanceRating.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postAmbulanceRating.fulfilled, state => {
        state.loading = false;
      })
      .addCase(postAmbulanceRating.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to submit ambulance rating';
      });
  },
});

/* =======================
   EXPORTS
======================= */

export const {
  clearAmbulance,
  clearAmbulanceRequest,
  clearAmbulanceError,
  clearAmbulanceMessageState,
} = ambulanceSlice.actions;

export const selectAmbulances = (state: RootState) => state.ambulance.ambulances;
export const selectAmbulance = (state: RootState) => state.ambulance.ambulance;
export const selectAmbulanceRequests = (state: RootState) => state.ambulance.requests;
export const selectAmbulanceRequest = (state: RootState) => state.ambulance.request;
export const selectAmbulanceLoading = (state: RootState) => state.ambulance.loading;
export const selectAmbulanceError = (state: RootState) => state.ambulance.error;

export default ambulanceSlice.reducer;