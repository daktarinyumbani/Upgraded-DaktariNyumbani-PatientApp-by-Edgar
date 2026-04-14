import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authHeader } from '../../utils/auth-header';

import { API_URL } from '../../utils/config';

export const getBusiness = createAsyncThunk(
  'businesses/getBusiness',
  async ({ id }: any) => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/businesses/${id}`, {
      method: 'GET',
      headers: header,
    });
    return (await response.json()) as any;
  },
);

export const getBusinesses = createAsyncThunk(
  'businesses/getBusinesses',
  async () => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/businesses`, {
      method: 'GET',
      headers: header,
    });
    return (await response.json()) as any;
  },
);

const businessesSlice = createSlice({
  name: 'businesses',
  initialState: {
    businesses: [],
    business: null as any,
    loading: false,
  },
  reducers: {
    clearMessage(state: any) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    //FETCH SEARCH RESULTS
    builder.addCase(getBusiness.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(getBusiness.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.business = action.payload.data.business;
      }

      state.loading = false;
    });
    builder.addCase(getBusiness.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });

    //FETCH SEARCH RESULTS
    builder.addCase(getBusinesses.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(getBusinesses.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.businesses = action.payload.data.businesses;
      }

      state.loading = false;
    });
    builder.addCase(getBusinesses.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      //   updateStatus(state, 'Something went wrong, please try again later');
      state.loading = false;
    });
  },
});

export const { clearMessage } = businessesSlice.actions;

export default businessesSlice.reducer;
