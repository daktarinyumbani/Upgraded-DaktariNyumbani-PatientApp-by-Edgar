import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

/* ---------------- TYPES ---------------- */

interface SearchNearbyDTO {
  latitude: number;
  longitude: number;
  service: string;
  specialty?: number;
}

interface ServicesState {
  categories: any[];
  providers: any[];
  loading: boolean;
  error: string | null;
}

/* ---------------- INITIAL STATE ---------------- */

const initialState: ServicesState = {
  categories: [],
  providers: [],
  loading: false,
  error: null,
};

/* ---------------- GET CATEGORIES ---------------- */

export const getCategories = createAsyncThunk(
  'services/getCategories',
  async (_, {rejectWithValue}) => {
    try {
      const headers = await authHeader();

      const response = await fetch(`${API_URL}/categories`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const res = await response.json();

      if (!res.status) {
        return rejectWithValue(res.message);
      }

      return res.data.categories;
    } catch (error: any) {
      console.log('getCategories error:', error);
      return rejectWithValue(error.message);
    }
  },
);

/* ---------------- SEARCH NEARBY ---------------- */

export const searchNearby = createAsyncThunk(
  'services/searchNearby',
  async (data: SearchNearbyDTO, {rejectWithValue}) => {
    try {
      const headers = await authHeader();

      const response = await fetch(
        `${API_URL}/provider/service-providers/search-nearby`,
        {
          method: 'POST',
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const res = await response.json();

      if (!res.status) {
        return rejectWithValue(res.message);
      }

      return res.data.providers;
    } catch (error: any) {
      console.log('searchNearby error:', error);
      return rejectWithValue(error.message);
    }
  },
);

/* ---------------- SLICE ---------------- */

const servicesSlice = createSlice({
  name: 'services',
  initialState,

  reducers: {
    clearError(state) {
      state.error = null;
    },
  },

  extraReducers: builder => {
    /* -------- GET CATEGORIES -------- */

    builder.addCase(getCategories.pending, state => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(getCategories.fulfilled, (state, action) => {
      state.loading = false;
      state.categories = action.payload;
    });

    builder.addCase(getCategories.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    /* -------- SEARCH NEARBY -------- */

    builder.addCase(searchNearby.pending, state => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(searchNearby.fulfilled, (state, action) => {
      state.loading = false;
      state.providers = action.payload;
    });

    builder.addCase(searchNearby.rejected, (state, action) => {
      state.loading = false;
      state.providers = [];
      state.error = action.payload as string;
    });
  },
});

export const {clearError} = servicesSlice.actions;

export default servicesSlice.reducer;
