import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

export interface Order {
  id: string | number;
  order_id?: string | number;
  amount: string | number;
  order_created?: string;
  order_status: string;
  [key: string]: any;
}

interface OrdersQueryParams {
  businessId: string | number | null;
  userType: string;
  orderType: string;
  userId: string | number | null;
}

interface OrderActionDTO {
  order_id: number;
  user_type: string;
}

export interface PlaceOrderDTO {
  user_id: string | number;
  order: any;
  deliveryAddress: string;
  phoneNumber: string | number;
  deliveryMethod: string | number;
  deliveryInstruction: string;
  day: string | Date;
}

export interface OrderRatingDTO {
  order_id: string;
  rating: string;
  comment: string;
}

interface ApiResponse<T> {
  status: boolean;
  data: T;
  message?: string;
}

export interface OrdersState {
  orders: Order[];
  pastOrders: Order[];
  newOrders: Order[];
  loading: boolean;
  status: string | null;
}

const initialState: OrdersState = {
  orders: [],
  pastOrders: [],
  newOrders: [],
  loading: false,
  status: null,
};

const buildOrdersQuery = ({
  businessId,
  userType,
  orderType,
  userId,
}: OrdersQueryParams) =>
  new URLSearchParams({
    business_id: businessId == null ? '' : String(businessId),
    user_type: userType,
    order_type: orderType,
    user_id: userId == null ? '' : String(userId),
  });

export const getOrders = createAsyncThunk<ApiResponse<Order[]>, OrdersQueryParams>(
  'orders/getOrders',
  async ({businessId, userType, orderType, userId}) => {
    const header = await authHeader();
    const response = await fetch(
      `${API_URL}/orders?${buildOrdersQuery({
        businessId,
        userType,
        orderType,
        userId,
      }).toString()}`,
      {
        method: 'GET',
        headers: header,
      },
    );

    return (await response.json()) as ApiResponse<Order[]>;
  },
);

export const getPastOrders = createAsyncThunk<
  ApiResponse<Order[]>,
  OrdersQueryParams
>('orders/getPastOrders', async ({businessId, userType, orderType, userId}) => {
  const header = await authHeader();
  const response = await fetch(
    `${API_URL}/orders?${buildOrdersQuery({
      businessId,
      userType,
      orderType,
      userId,
    }).toString()}`,
    {
      method: 'GET',
      headers: header,
    },
  );

  return (await response.json()) as ApiResponse<Order[]>;
});

export const getNewOrders = createAsyncThunk<
  ApiResponse<Order[]>,
  OrdersQueryParams
>('orders/getNewOrders', async ({businessId, userType, orderType, userId}) => {
  const header = await authHeader();
  const response = await fetch(
    `${API_URL}/orders?${buildOrdersQuery({
      businessId,
      userType,
      orderType,
      userId,
    }).toString()}`,
    {
      method: 'GET',
      headers: header,
    },
  );

  return (await response.json()) as ApiResponse<Order[]>;
});

export const orderAction = createAsyncThunk<
  ApiResponse<Order>,
  OrderActionDTO
>('orders/orderAction', async data => {
  const header = await authHeader();
  const response = await fetch(`${API_URL}/orders/order_actions/${data.order_id}`, {
    method: 'POST',
    headers: header,
    body: JSON.stringify(data),
  });

  return (await response.json()) as ApiResponse<Order>;
});

export const placeOrder = createAsyncThunk<ApiResponse<Order>, PlaceOrderDTO>(
  'orders/placeOrder',
  async data => {
    const header = await authHeader();
    const response = await fetch(`${API_URL}/orders/place_order/${data.user_id}`, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    });

    return (await response.json()) as ApiResponse<Order>;
  },
);

export const postRating = createAsyncThunk<ApiResponse<Order>, OrderRatingDTO>(
  'orderRequest/postRating',
  async data => {
    const header = await authHeader();
    const response = await fetch(`${API_URL}/orders/review/${data.order_id}`, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    });

    return (await response.json()) as ApiResponse<Order>;
  },
);

const OrdersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearMessage(state) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getOrders.pending, state => {
        state.loading = true;
      })
      .addCase(
        getOrders.fulfilled,
        (state, action: PayloadAction<ApiResponse<Order[]>>) => {
          if (action.payload.status) {
            state.orders = action.payload.data;
          }
          state.loading = false;
        },
      )
      .addCase(getOrders.rejected, state => {
        state.loading = false;
      })

      .addCase(getPastOrders.pending, state => {
        state.loading = true;
      })
      .addCase(
        getPastOrders.fulfilled,
        (state, action: PayloadAction<ApiResponse<Order[]>>) => {
          if (action.payload.status) {
            state.pastOrders = action.payload.data;
          }
          state.loading = false;
        },
      )
      .addCase(getPastOrders.rejected, state => {
        state.loading = false;
      })

      .addCase(getNewOrders.pending, state => {
        state.loading = true;
      })
      .addCase(
        getNewOrders.fulfilled,
        (state, action: PayloadAction<ApiResponse<Order[]>>) => {
          if (action.payload.status) {
            state.newOrders = action.payload.data;
          }
          state.loading = false;
        },
      )
      .addCase(getNewOrders.rejected, state => {
        state.loading = false;
      })

      .addCase(postRating.pending, state => {
        state.loading = true;
      })
      .addCase(postRating.fulfilled, state => {
        state.loading = false;
      })
      .addCase(postRating.rejected, state => {
        state.loading = false;
      })

      .addCase(orderAction.pending, state => {
        state.loading = true;
      })
      .addCase(
        orderAction.fulfilled,
        (state, action: PayloadAction<ApiResponse<Order>>) => {
          if (action.payload.status) {
            const updatedOrder = action.payload.data;

            state.orders = state.orders.filter(item => item.id !== updatedOrder.id);

            if (updatedOrder.order_status === 'Accepted') {
              state.orders = [updatedOrder, ...state.orders];
            } else {
              state.pastOrders = [updatedOrder, ...state.pastOrders];
            }
          }
          state.loading = false;
        },
      )
      .addCase(orderAction.rejected, state => {
        state.loading = false;
      })

      .addCase(placeOrder.pending, state => {
        state.loading = true;
      })
      .addCase(
        placeOrder.fulfilled,
        (state, action: PayloadAction<ApiResponse<Order>>) => {
          if (action.payload.status) {
            state.orders = [action.payload.data, ...state.orders];
            state.newOrders = [action.payload.data, ...state.newOrders];
          }
          state.loading = false;
        },
      )
      .addCase(placeOrder.rejected, state => {
        state.loading = false;
      });
  },
});

export const {clearMessage} = OrdersSlice.actions;
export default OrdersSlice.reducer;