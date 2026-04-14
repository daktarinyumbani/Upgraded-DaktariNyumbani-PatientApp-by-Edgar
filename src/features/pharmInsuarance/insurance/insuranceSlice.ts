import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {authHeader} from '../../../utils/auth-header';
import {API_URL} from '../../../utils/config';
import {SITE_URL} from '../../../utils/config';

interface createApplication {
  nida: number;
  first_name: string;
  middle_name: string;
  last_name: string;
  user_id: number;
  business_id: number;
  application_type: string;
}
interface ApplicationData {
  id: string;
  firstname: string;
  middlename: string;
  sirname: string;
  phone: string;
  address: string;
  package: string;
  payment: boolean;
  verify: boolean;
}

export const createApplication = createAsyncThunk(
  'insurances/createApplication',
  async (data: createApplication) => {
    let header: any = await authHeader();
    const response = await fetch(
      `${API_URL}/insurances/apply/${data.user_id}/${data.business_id}`,
      {
        method: 'POST',
        headers: header,
        body: JSON.stringify(data),
      },
    );
    return (await response.json()) as createApplication;
  },
);

export const getUserApplications = createAsyncThunk(
  'insurances/getUserApplications',
  async ({userId}: any) => {
    let header: any = await authHeader();
    const response = await fetch(
      `${API_URL}/insurances/user_applications/${userId}`,
      {
        method: 'GET',
        headers: header,
      },
    );
    console.log('response-getApplications', response);
    return (await response.json()) as any;
  },
);

export const getProviderApplications = createAsyncThunk(
  'insurances/getProviderApplications',
  async ({businessId, applicationType}: any) => {
    let header: any = await authHeader();
    const response = await fetch(
      `${API_URL}/insurances/provider_applications/${applicationType}/${businessId}`,
      {
        method: 'GET',
        headers: header,
      },
    );
    console.log('response-getApplications', response);
    return (await response.json()) as any;
  },
);

function updateStatus(state: any, status: any) {
  if (status === '' || status === null) {
    state.status = '';
    return;
  }

  if (status.error) {
    state.status = status.error;
    return;
  }

  state.status = 'Request failed. Please try again.';
  return;
}

export const getPackages = async () => {
  const token = '2|PNQcZ6H3wMJilKdAQsM96T5UiHjh1Dz9mmHWzGhg';
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  try {
    const response = await fetch(`${SITE_URL}/package-info`, {
      method: 'GET',
      headers: headers,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.log(errorData);
      throw new Error(errorData.message);
    }

    // const responseData = await response.json();
    const res = await response.json();
    console.log(res);
    return response;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const postApplicationData = async (data: ApplicationData) => {
  const token = '2|PNQcZ6H3wMJilKdAQsM96T5UiHjh1Dz9mmHWzGhg';
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  try {
    const response = await fetch(`${SITE_URL}/applications`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.log(errorData);
      throw new Error(errorData.message);
    }

    return response;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

const InsuranceSlice = createSlice({
  name: 'insurances',
  initialState: {
    newApplications: [] as any,
    userApplications: [] as any,
    loading: false,
    status: null,
  },
  reducers: {
    clearMessage(state: any) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(createApplication.pending, state => {
      console.log('Pending');
      state.loading = true;
    });
    builder.addCase(createApplication.fulfilled, (state, action) => {
      // console.log('Fulfilled case');
      console.log('Action payload dataaa insuranceeee', action.payload);

      state.loading = false;
      updateStatus(state, '');
    });
    builder.addCase(createApplication.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      state.loading = false;
      updateStatus(state, '');
    });

    builder.addCase(getUserApplications.pending, state => {
      state.loading = true;
    });

    builder.addCase(getUserApplications.fulfilled, (state, action) => {
      if (action.payload.status) {
        state.userApplications = action.payload.data;
      }
      state.loading = false;
    });
    builder.addCase(getUserApplications.rejected, (state) => {
      state.loading = false;
    });
  },
});
export const {clearMessage} = InsuranceSlice.actions;

export default InsuranceSlice.reducer;
