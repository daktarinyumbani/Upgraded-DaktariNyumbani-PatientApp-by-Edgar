import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

export interface AmbulanceRequestDTO {
  ambulance_id: string | number;
}

export interface ServiceRequestRatingDTO {
  service_request_id: string;
  rating: string;
  comment: string;
}

interface SearchAmbulanceNearbyDTO {
  latitude: string;
  longitude: string;
  type: string;
}

export interface AmbulanceReview {
  id: string | number;
  rating: number;
  comment: string;
}

export interface Ambulance {
  id: string | number;
  company_name: string;
  type: string;
  available: boolean;
  address: string;
  cost: number;
  bio: string;
  reviews: AmbulanceReview[];
  [key: string]: any;
}

export interface AmbulanceRequest {
  id: string | number;
  [key: string]: any;
}

interface ApiResponse<T> {
  status: boolean;
  data: T;
  message?: string;
}

interface AmbulanceState {
  ambulances: Ambulance[];
  ambulance: Ambulance | null;
  requests: AmbulanceRequest[];
  request: AmbulanceRequest | null;
  loading: boolean;
  status: string | null;
}

export const getAmbulance = createAsyncThunk<
  ApiResponse<{ambulance: Ambulance}>,
  {id: string | number}
>('ambulance/getAmbulance', async ({id}) => {
  const header = await authHeader();
  const response = await fetch(`${API_URL}/ambulances/${id}`, {
    method: 'GET',
    headers: header,
  });

  return (await response.json()) as ApiResponse<{ambulance: Ambulance}>;
});

export const searchAmbulanceNearby = createAsyncThunk<
  ApiResponse<{ambulances: Ambulance[]}>,
  SearchAmbulanceNearbyDTO
>('ambulance/searchAmbulanceNearby', async data => {
  const header = await authHeader();
  const response = await fetch(`${API_URL}/ambulances/search-nearby`, {
    method: 'POST',
    headers: header,
    body: JSON.stringify(data),
  });
  return (await response.json()) as ApiResponse<{ambulances: Ambulance[]}>;
});

export const getAmbulanceRequests = createAsyncThunk<
  ApiResponse<{requests: AmbulanceRequest[]}>,
  void
>('ambulance/getAmbulanceRequests', async () => {
  const header = await authHeader();
  const response = await fetch(`${API_URL}/ambulance-requests`, {
    method: 'GET',
    headers: header,
  });
  return (await response.json()) as ApiResponse<{requests: AmbulanceRequest[]}>;
});

export const getAmbulanceRequest = createAsyncThunk<
  ApiResponse<{request: AmbulanceRequest}>,
  {id: string | number}
>('ambulance/getAmbulanceRequest', async ({id}) => {
  const header = await authHeader();
  const response = await fetch(`${API_URL}/ambulance-requests/${id}`, {
    method: 'GET',
    headers: header,
  });
  return (await response.json()) as ApiResponse<{request: AmbulanceRequest}>;
});

export const postAmbulanceRequest = createAsyncThunk<
  ApiResponse<{request: AmbulanceRequest}>,
  AmbulanceRequestDTO
>('ambulance/postAmbulanceRequest', async data => {
  const header = await authHeader();
  const response = await fetch(`${API_URL}/ambulance-requests`, {
    method: 'POST',
    headers: header,
    body: JSON.stringify(data),
  });
  return (await response.json()) as ApiResponse<{request: AmbulanceRequest}>;
});

export const postAmbulanceRating = createAsyncThunk<
  ApiResponse<{request: AmbulanceRequest}>,
  ServiceRequestRatingDTO
>('ambulance/postAmbulanceRating', async data => {
  const header = await authHeader();
  const response = await fetch(
    `${API_URL}/ambulance-requests/review/${data.service_request_id}`,
    {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    },
  );
  return (await response.json()) as ApiResponse<{request: AmbulanceRequest}>;
});

const initialState: AmbulanceState = {
  ambulances: [],
  ambulance: null,
  requests: [],
  request: null,
  loading: false,
  status: null,
};

const ambulanceSlice = createSlice({
  name: 'ambulance',
  initialState,
  reducers: {
    clearMessage(state) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getAmbulance.pending, state => {
        state.loading = true;
      })
      .addCase(
        getAmbulance.fulfilled,
        (state, action: PayloadAction<ApiResponse<{ambulance: Ambulance}>>) => {
          if (action.payload.status) {
            state.ambulance = action.payload.data.ambulance;
          }
          state.loading = false;
        },
      )
      .addCase(getAmbulance.rejected, state => {
        state.loading = false;
      })

      .addCase(searchAmbulanceNearby.pending, state => {
        state.loading = true;
      })
      .addCase(
        searchAmbulanceNearby.fulfilled,
        (state, action: PayloadAction<ApiResponse<{ambulances: Ambulance[]}>>) => {
          if (action.payload.status) {
            state.ambulances = action.payload.data.ambulances;
          }
          state.loading = false;
        },
      )
      .addCase(searchAmbulanceNearby.rejected, state => {
        state.loading = false;
      })

      .addCase(getAmbulanceRequests.pending, state => {
        state.loading = true;
      })
      .addCase(
        getAmbulanceRequests.fulfilled,
        (
          state,
          action: PayloadAction<ApiResponse<{requests: AmbulanceRequest[]}>>
        ) => {
          if (action.payload.status) {
            state.requests = action.payload.data.requests;
          }
          state.loading = false;
        },
      )
      .addCase(getAmbulanceRequests.rejected, state => {
        state.loading = false;
      })

      .addCase(getAmbulanceRequest.pending, state => {
        state.loading = true;
      })
      .addCase(
        getAmbulanceRequest.fulfilled,
        (state, action: PayloadAction<ApiResponse<{request: AmbulanceRequest}>>) => {
          if (action.payload.status) {
            state.request = action.payload.data.request;
          }
          state.loading = false;
        },
      )
      .addCase(getAmbulanceRequest.rejected, state => {
        state.loading = false;
      })

      .addCase(postAmbulanceRequest.pending, state => {
        state.loading = true;
      })
      .addCase(postAmbulanceRequest.fulfilled, state => {
        state.loading = false;
      })
      .addCase(postAmbulanceRequest.rejected, state => {
        state.loading = false;
      })

      .addCase(postAmbulanceRating.pending, state => {
        state.loading = true;
      })
      .addCase(postAmbulanceRating.fulfilled, state => {
        state.loading = false;
      })
      .addCase(postAmbulanceRating.rejected, state => {
        state.loading = false;
      });
  },
});

export const {clearMessage} = ambulanceSlice.actions;
export default ambulanceSlice.reducer;