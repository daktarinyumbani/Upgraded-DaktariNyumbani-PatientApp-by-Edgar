import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from './../../utils/config';

export const getProvider = createAsyncThunk(
  'serviceProvidersSlice/getProvider',
  async ({id}: {id: string | number}) => {
    const header = await authHeader();

    const response = await fetch(`${API_URL}/service-providers/${id}`, {
      method: 'GET',
      headers: header,
    });

    return (await response.json()) as any;
  },
);

export type ServiceProvidersState = {
  provider: any | null;
  loading: boolean;
  status: string | null;
};

const initialState: ServiceProvidersState = {
  provider: null,
  loading: false,
  status: null,
};

const serviceProvidersSlice = createSlice({
  name: 'serviceProviders',
  initialState,
  reducers: {
    clearMessage(state) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(getProvider.pending, state => {
      state.loading = true;
    });

    builder.addCase(getProvider.fulfilled, (state, action) => {
      if (action.payload?.status) {
        state.provider = action.payload.data.provider;
      }
      state.loading = false;
    });

    builder.addCase(getProvider.rejected, state => {
      state.loading = false;
      state.status = 'Something went wrong, please try again later';
    });
  },
});

export const {clearMessage} = serviceProvidersSlice.actions;
export default serviceProvidersSlice.reducer;