import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

/* =========================
   TYPES
========================= */
export interface User {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
}

export interface Specialty {
  id: string;
  name: string;
}

export interface Service {
  id: string;
  name: string;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
}

export interface ServiceProvider {
  id: string;
  cost: number;
  user: User;
  specialty: Specialty;
}

export interface ServiceRequest {
  id: string;
  service_provider_id: string;
  service_id: string;
  status: string;
  date: string;
  service_provider?: ServiceProvider;
  service?: Service;
  review?: Review;
}

export interface ApiResponse<T> {
  status: boolean;
  message?: string;
  data: T;
}

export interface ServiceRequestDTO {
  service_provider_id: string;
  service_id: string;
  date: string;
}

export interface ServiceRequestRatingDTO {
  service_request_id: string;
  rating: string;
  comment?: string;
}

/* =========================
   NORMALIZER
========================= */
const normalizeRequest = (payload: any): ServiceRequest | null => {
  if (!payload) return null;
  if (payload.data?.request) return payload.data.request;
  if (payload.request) return payload.request;
  if (payload.data) return payload.data;
  return payload;
};

/* =========================
   ASYNC THUNKS
========================= */

// Fetch all requests for the authenticated patient
export const getRequests = createAsyncThunk<
  ApiResponse<{requests: ServiceRequest[]}>,
  void,
  {rejectValue: string}
>('serviceRequest/getRequests', async (_, {rejectWithValue}) => {
  try {
    const headers = {
      ...(await authHeader()),
      Accept: 'application/json',
    };

    const res = await fetch(`${API_URL}/service-requests`, {headers});
    const text = await res.text();

    if (!res.ok) {
      console.error('API Error:', res.status, text);
      return rejectWithValue(`Failed to fetch requests: ${res.status}`);
    }

    const data = JSON.parse(text);
    console.log('Fetched requests:', data);
    return data;
  } catch (err: any) {
    console.error('Fetch exception:', err);
    return rejectWithValue('Failed to fetch requests');
  }
});

// Fetch a single request by ID
export const getRequest = createAsyncThunk<
  ApiResponse<{request: ServiceRequest}>,
  string,
  {rejectValue: string}
>('serviceRequest/getRequest', async (id, {rejectWithValue}) => {
  try {
    const headers = {
      ...(await authHeader()),
      Accept: 'application/json',
    };

    const res = await fetch(`${API_URL}/service-requests/${id}`, {headers});
    const text = await res.text();

    if (!res.ok) {
      console.error('API Error:', res.status, text);
      return rejectWithValue(
        res.status === 404
          ? 'Consultation not found'
          : 'Failed to fetch consultation',
      );
    }

    return JSON.parse(text);
  } catch (err: any) {
    console.error('Fetch exception:', err);
    return rejectWithValue('Failed to fetch consultation');
  }
});

// Create a new service request
export const postRequest = createAsyncThunk<
  ApiResponse<{request: ServiceRequest}>,
  ServiceRequestDTO,
  {rejectValue: string}
>('serviceRequest/postRequest', async (payload, {rejectWithValue}) => {
  try {
    const headers = {
      ...(await authHeader()),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    const res = await fetch(`${API_URL}/service-requests`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    if (!res.ok) {
      console.error('API Error:', res.status, text);
      return rejectWithValue(`Failed to create request: ${res.status}`);
    }

    return JSON.parse(text);
  } catch (err: any) {
    console.error('Fetch exception:', err);
    return rejectWithValue('Failed to create request');
  }
});

// Post a rating for a request
export const postRating = createAsyncThunk<
  ApiResponse<{request: ServiceRequest}>,
  ServiceRequestRatingDTO,
  {rejectValue: string}
>('serviceRequest/postRating', async (payload, {rejectWithValue}) => {
  try {
    const headers = {
      ...(await authHeader()),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    const res = await fetch(
      `${API_URL}/service-requests/review/${payload.service_request_id}`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      },
    );

    const text = await res.text();
    if (!res.ok) {
      console.error('API Error:', res.status, text);
      return rejectWithValue(`Failed to post rating: ${res.status}`);
    }

    return JSON.parse(text);
  } catch (err: any) {
    console.error('Fetch exception:', err);
    return rejectWithValue('Failed to post rating');
  }
});

/* =========================
   SLICE
========================= */
interface ServiceRequestState {
  requests: ServiceRequest[];
  request: ServiceRequest | null;
  loadingList: boolean;
  loadingSingle: boolean;
  error: string | null;
}

const initialState: ServiceRequestState = {
  requests: [],
  request: null,
  loadingList: false,
  loadingSingle: false,
  error: null,
};

const serviceRequestSlice = createSlice({
  name: 'serviceRequest',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearRequest(state) {
      state.request = null;
    },
  },
  extraReducers: builder => {
    builder
      // GET LIST
      .addCase(getRequests.pending, state => {
        state.loadingList = true;
        state.error = null;
      })
      .addCase(getRequests.fulfilled, (state, action) => {
        state.loadingList = false;
        state.requests = action.payload.data.requests || [];
      })
      .addCase(getRequests.rejected, (state, action) => {
        state.loadingList = false;
        state.error = action.payload || 'Failed to fetch requests';
        state.requests = [];
      })

      // GET SINGLE
      .addCase(getRequest.pending, state => {
        state.loadingSingle = true;
        state.error = null;
      })
      .addCase(getRequest.fulfilled, (state, action) => {
        state.loadingSingle = false;
        state.request = normalizeRequest(action.payload);
      })
      .addCase(getRequest.rejected, (state, action) => {
        state.loadingSingle = false;
        state.error = action.payload || 'Failed to fetch consultation';
      })

      // POST REQUEST
      .addCase(postRequest.pending, state => {
        state.loadingSingle = true;
        state.error = null;
      })
      .addCase(postRequest.fulfilled, (state, action) => {
        state.loadingSingle = false;
        const req = normalizeRequest(action.payload);
        if (req) {
          state.request = req;
          const exists = state.requests.find(r => r.id === req.id);
          if (!exists) state.requests.unshift(req);
        }
      })
      .addCase(postRequest.rejected, (state, action) => {
        state.loadingSingle = false;
        state.error = action.payload || 'Failed to create request';
      })

      // POST RATING
      .addCase(postRating.pending, state => {
        state.loadingSingle = true;
        state.error = null;
      })
      .addCase(postRating.fulfilled, (state, action) => {
        state.loadingSingle = false;
        state.request = normalizeRequest(action.payload);
      })
      .addCase(postRating.rejected, (state, action) => {
        state.loadingSingle = false;
        state.error = action.payload || 'Failed to post rating';
      });
  },
});

export const {clearError, clearRequest} = serviceRequestSlice.actions;
export default serviceRequestSlice.reducer;
