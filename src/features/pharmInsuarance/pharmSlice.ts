import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

export interface Business {
  id: number;
  name: string;
  business_type: string;
  [key: string]: any;
}

export interface SearchNearbyDTO {
  latitude: string;
  longitude: string;
  business_type: string;
}

export interface PharmState {
  businesses: Business[];
  loading: boolean;
  error: string | null;
}

const initialState: PharmState = {
  businesses: [],
  loading: false,
  error: null,
};

/* --------------------------------------------------------------------------
   SEARCH NEARBY BUSINESSES
   -------------------------------------------------------------------------- */
export const searchNearby = createAsyncThunk<
  Business[],
  SearchNearbyDTO,
  {rejectValue: string}
>('pharmInsurance/searchNearby', async (data, {rejectWithValue}) => {
  try {
    const header = await authHeader();
    const response = await fetch(`${API_URL}/businesses/search-nearby`, {
      method: 'POST',
      headers: {
        ...header,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    console.log('[PharmSlice] Nearby API response:', result);

    if (!response.ok) {
      return rejectWithValue(result.message || 'Failed to fetch businesses');
    }

    // Ensure we always return an array
    return Array.isArray(result?.data?.businesses)
      ? result.data.businesses
      : [];
  } catch (error: any) {
    console.error('[PharmSlice] searchNearby error:', error);
    return rejectWithValue(error?.message || 'Network error');
  }
});

/* --------------------------------------------------------------------------
   SLICE
   -------------------------------------------------------------------------- */
const pharmSlice = createSlice({
  name: 'pharmInsurance',
  initialState,
  reducers: {
    clearBusinesses(state) {
      state.businesses = [];
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      // PENDING
      .addCase(searchNearby.pending, state => {
        state.loading = true;
        state.error = null;
      })

      // FULFILLED
      .addCase(
        searchNearby.fulfilled,
        (state, action: PayloadAction<Business[]>) => {
          state.loading = false;
          state.businesses = action.payload ?? [];
        },
      )

      // REJECTED
      .addCase(searchNearby.rejected, (state, action) => {
        state.loading = false;
        state.businesses = [];
        state.error =
          action.payload || 'Something went wrong while fetching businesses';
      });
  },
});

export const {clearBusinesses, clearError} = pharmSlice.actions;

export default pharmSlice.reducer;
