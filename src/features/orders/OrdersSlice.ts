import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

export interface OrderStatusItem {
  time?: string;
  status: string;
}

export interface OrderItem {
  qty?: string | number;
  price?: string | number;
  name?: string;
  [key: string]: any;
}

export interface Order {
  id: string | number;
  order_id?: string | number;
  amount: string | number;
  order_created?: string;
  order_status: string;

  user?: string;
  phone?: string;
  instruction?: string;
  time?: string;
  day?: string;
  business?: string;

  items?: OrderItem[];
  order_statuses?: OrderStatusItem[];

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
  action_type: string;
}

export interface PlaceOrderItemDTO {
  product_id: number;
  business_id: string | number;
  selling_price: number;
  quantity: number;
}

export interface PlaceOrderDTO {
  user_id: string | number;
  orders: PlaceOrderItemDTO[];

  deliveryAddress: string;
  phoneNumber: string | number;
  deliveryMethod: string | number;

  /**
   * Correct backend/database field.
   */
  delivery_instruction?: string;

  /**
   * Old fallback keys.
   * These are allowed only so older screens do not break immediately.
   */
  deliveryInstruction?: string;
  delivery_instructions?: string;

  day: string;
}

export interface OrderRatingDTO {
  order_id: string;
  rating: string;
  comment: string;
}

interface ApiResponse<T> {
  status?: boolean;
  data: T;
  message?: string;
  error?: string;
  exception?: string;
  [key: string]: any;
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

const parseJsonResponse = async <T>(
  response: Response,
): Promise<ApiResponse<T> | null> => {
  try {
    return (await response.json()) as ApiResponse<T>;
  } catch {
    return null;
  }
};

const requestJson = async <T>(
  url: string,
  options: RequestInit,
): Promise<ApiResponse<T>> => {
  const response = await fetch(url, options);
  const payload = await parseJsonResponse<T>(response);

  if (!response.ok) {
    const message =
      payload?.message ||
      payload?.error ||
      payload?.exception ||
      `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  if (!payload) {
    throw new Error('Invalid server response.');
  }

  if (payload.status === false) {
    throw new Error(
      payload.message ||
        payload.error ||
        payload.exception ||
        'Request failed.',
    );
  }

  return payload;
};

export const getOrders = createAsyncThunk<ApiResponse<Order[]>, OrdersQueryParams>(
  'orders/getOrders',
  async ({businessId, userType, orderType, userId}) => {
    const header = await authHeader();

    const url = `${API_URL}/orders?${buildOrdersQuery({
      businessId,
      userType,
      orderType,
      userId,
    }).toString()}`;

    return await requestJson<Order[]>(url, {
      method: 'GET',
      headers: header,
    });
  },
);

export const getPastOrders = createAsyncThunk<
  ApiResponse<Order[]>,
  OrdersQueryParams
>('orders/getPastOrders', async ({businessId, userType, orderType, userId}) => {
  const header = await authHeader();

  const url = `${API_URL}/orders?${buildOrdersQuery({
    businessId,
    userType,
    orderType,
    userId,
  }).toString()}`;

  return await requestJson<Order[]>(url, {
    method: 'GET',
    headers: header,
  });
});

export const getNewOrders = createAsyncThunk<
  ApiResponse<Order[]>,
  OrdersQueryParams
>('orders/getNewOrders', async ({businessId, userType, orderType, userId}) => {
  const header = await authHeader();

  const url = `${API_URL}/orders?${buildOrdersQuery({
    businessId,
    userType,
    orderType,
    userId,
  }).toString()}`;

  return await requestJson<Order[]>(url, {
    method: 'GET',
    headers: header,
  });
});

export const orderAction = createAsyncThunk<ApiResponse<Order>, OrderActionDTO>(
  'orders/orderAction',
  async data => {
    const header = await authHeader();
    const url = `${API_URL}/orders/order_actions/${data.order_id}`;

    console.log('orderAction url =>', url);
    console.log('orderAction body =>', JSON.stringify(data, null, 2));

    return await requestJson<Order>(url, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    });
  },
);

export const placeOrder = createAsyncThunk<ApiResponse<Order>, PlaceOrderDTO>(
  'orders/placeOrder',
  async data => {
    const header = await authHeader();
    const url = `${API_URL}/orders/place_order/${data.user_id}`;

    const deliveryInstruction =
      data.delivery_instruction ??
      data.deliveryInstruction ??
      data.delivery_instructions ??
      '';

    const payload = {
      user_id: data.user_id,
      orders: data.orders,

      deliveryAddress: data.deliveryAddress,
      phoneNumber: data.phoneNumber,
      deliveryMethod: data.deliveryMethod,

      /**
       * Correct key sent to Laravel.
       */
      delivery_instruction: deliveryInstruction,

      day: data.day,
    };

    console.log('placeOrder url =>', url);
    console.log('placeOrder body =>', JSON.stringify(payload, null, 2));

    return await requestJson<Order>(url, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(payload),
    });
  },
);

export const postRating = createAsyncThunk<ApiResponse<Order>, OrderRatingDTO>(
  'orderRequest/postRating',
  async data => {
    const header = await authHeader();
    const url = `${API_URL}/orders/review/${data.order_id}`;

    console.log('postRating url =>', url);
    console.log('postRating body =>', JSON.stringify(data, null, 2));

    return await requestJson<Order>(url, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    });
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
        state.status = null;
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
      .addCase(getOrders.rejected, (state, action) => {
        state.loading = false;
        state.status = action.error.message ?? 'Unable to fetch orders.';
      })

      .addCase(getPastOrders.pending, state => {
        state.loading = true;
        state.status = null;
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
      .addCase(getPastOrders.rejected, (state, action) => {
        state.loading = false;
        state.status = action.error.message ?? 'Unable to fetch past orders.';
      })

      .addCase(getNewOrders.pending, state => {
        state.loading = true;
        state.status = null;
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
      .addCase(getNewOrders.rejected, (state, action) => {
        state.loading = false;
        state.status = action.error.message ?? 'Unable to fetch new orders.';
      })

      .addCase(postRating.pending, state => {
        state.loading = true;
        state.status = null;
      })
      .addCase(postRating.fulfilled, state => {
        state.loading = false;
      })
      .addCase(postRating.rejected, (state, action) => {
        state.loading = false;
        state.status = action.error.message ?? 'Unable to submit review.';
      })

      .addCase(orderAction.pending, state => {
        state.loading = true;
        state.status = null;
      })
      .addCase(
        orderAction.fulfilled,
        (state, action: PayloadAction<ApiResponse<Order>>) => {
          if (action.payload.status) {
            const updatedOrder = action.payload.data;

            state.orders = state.orders.filter(
              item => item.id !== updatedOrder.id,
            );

            if (updatedOrder.order_status === 'Accepted') {
              state.orders = [updatedOrder, ...state.orders];
            } else {
              state.pastOrders = [updatedOrder, ...state.pastOrders];
            }
          }

          state.loading = false;
        },
      )
      .addCase(orderAction.rejected, (state, action) => {
        state.loading = false;
        state.status = action.error.message ?? 'Unable to update order.';
      })

      .addCase(placeOrder.pending, state => {
        state.loading = true;
        state.status = null;
      })
      .addCase(
        placeOrder.fulfilled,
        (state, action: PayloadAction<ApiResponse<Order>>) => {
          if (action.payload.status) {
            state.orders = [action.payload.data, ...state.orders];
            state.newOrders = [action.payload.data, ...state.newOrders];
            state.status =
              action.payload.message ?? 'Order placed successfully.';
          }

          state.loading = false;
        },
      )
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.status = action.error.message ?? 'Unable to place order.';
      });
  },
});

export const {clearMessage} = OrdersSlice.actions;
export default OrdersSlice.reducer;