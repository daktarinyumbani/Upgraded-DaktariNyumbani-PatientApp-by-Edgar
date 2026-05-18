import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

interface createProduct {
  qty: number;
  selling_price: number;
  buying_price: number;
  product_id: number;
  business_id: number;
}

interface deleteProduct {
  stockId: number;
}

export const createProduct = createAsyncThunk<
  any,
  createProduct,
  {rejectValue: string}
>('products/createProduct', async (data, {rejectWithValue}) => {
  try {
    const header: any = await authHeader();

    const url = `${API_URL}/products/shop_products/${data.business_id}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...header,
      },
      body: JSON.stringify({
        product_id: Number(data.product_id),
        business_id: Number(data.business_id),
        qty: Number(data.qty),
        buying_price: Number(data.buying_price),
        selling_price: Number(data.selling_price),
      }),
    });

    const text = await response.text();

    let result: any;

    try {
      result = text ? JSON.parse(text) : {};
    } catch {
      result = {
        status: false,
        message: text || 'Invalid server response',
      };
    }

    if (!response.ok || result?.status === false) {
      return rejectWithValue(
        result?.error ||
          result?.message ||
          `Request failed with status ${response.status}`,
      );
    }

    return result;
  } catch (error: any) {
    console.log('createProduct network error:', {
      url: `${API_URL}/products/shop_products/${data.business_id}`,
      error,
    });

    return rejectWithValue(
      'Network request failed. Please check internet connection, API_URL, SSL, or server availability.',
    );
  }
});

export const getAllProducts = createAsyncThunk(
  'products/getAllProducts',
  async () => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/admin/products`, {
      method: 'GET',
      headers: header,
    });
    return (await response.json()) as any;
  },
);

export const getProducts = createAsyncThunk(
  'products/getProducts',
  async ({businessId}: any) => {
    let header: any = await authHeader();
    const response = await fetch(
      `${API_URL}/products/shop_products/${businessId}`,
      {
        method: 'GET',
        headers: header,
      },
    );
    return (await response.json()) as any;
  },
);

export const deleteProductStock = createAsyncThunk(
  'products/deleteStockProduct',
  async (stockId: deleteProduct) => {
    let header: any = await authHeader();
    const response = await fetch(`${API_URL}/products/delete_stock`, {
      method: 'POST',
      headers: header,
      body: JSON.stringify(stockId),
    });
    return (await response.json()) as any;
  },
);

export const getProductStocks = createAsyncThunk(
  'products/getStocks',
  async ({productId, businessId}: any) => {
    let header: any = await authHeader();
    const response = await fetch(
      `${API_URL}/products/get_product_stocks/${businessId}/${productId}`,
      {
        method: 'GET',
        headers: header,
      },
    );
    return (await response.json()) as any;
  },
);

export const getMostRequested = createAsyncThunk(
  'products/getMostRequested',
  async ({businessId}: any) => {
    let header: any = await authHeader();
    const response = await fetch(
      `${API_URL}/products/business_most_requested_products/${businessId}`,
      {
        method: 'GET',
        headers: header,
      },
    );
    return (await response.json()) as any;
  },
);

export const getOutOfStocks = createAsyncThunk(
  'products/getOutOfStocks',
  async ({businessId}: any) => {
    let header: any = await authHeader();
    const response = await fetch(
      `${API_URL}/products/business_out_of_stock_products/${businessId}`,
      {
        method: 'GET',
        headers: header,
      },
    );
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

interface Product {
  product_id: number;
  available_qty?: number;
  [key: string]: any;
}

const ProductsSlice = createSlice({
  name: 'products',
  initialState: {
    products: [] as Product[],
    allProducts: [],
    mostRequestedProducts: [],
    productStocks: [] as {id: number; [key: string]: any}[],
    outOfStocks: [],
    loading: false,
  },
  reducers: {
    clearMessage(state: any) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    //Add product

    builder.addCase(createProduct.pending, state => {
      console.log('Pending');
      state.loading = true;
      //  updateStatus(state, '');
    });
    builder.addCase(createProduct.fulfilled, (state, action) => {
      // console.log('Fulfilled case');
      const product = state.products.find(
        product => product.product_id === action.payload.data.product_id,
      );
      if (action.payload.status) {
        // console.log('status with data')
        if (product) {
          product.available_qty = action.payload.data.available_qty;
        } else {
          state.products.push(action.payload.data);
          ///   updateStatus(state.products, action.payload.data);
        }
      } else {
        //updateStatus(state, action.payload.data);
      }
      state.loading = false;
    });
    builder.addCase(createProduct.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      state.loading = false;
      updateStatus(state, '');
    });

    builder.addCase(getAllProducts.pending, state => {
      console.log('Pending');
      state.loading = true;
    });

    builder.addCase(getAllProducts.fulfilled, (state, action) => {
      console.log('Fulfilled case');

      if (action.payload.data) {
        state.allProducts = action.payload.data.products;
      }
      state.loading = false;
    });
    builder.addCase(getAllProducts.rejected, (state, action) => {
      console.log('Rejected1111');
      console.log(action.error);
      state.loading = false;
    });

    builder.addCase(getProducts.pending, state => {
      console.log('Pending');
      state.loading = true;
    });

    builder.addCase(getProducts.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.products = action.payload.data;
      }
      state.loading = false;
    });
    builder.addCase(getProducts.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      state.loading = false;
    });

    builder.addCase(getMostRequested.pending, state => {
      console.log('Pending');
      state.loading = true;
    });

    builder.addCase(getMostRequested.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.mostRequestedProducts = action.payload.data;
      }
      state.loading = false;
    });
    builder.addCase(getMostRequested.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      state.loading = false;
    });

    builder.addCase(getOutOfStocks.pending, state => {
      console.log('Pending');
      state.loading = true;
    });

    builder.addCase(getOutOfStocks.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.outOfStocks = action.payload.data;
      }
      state.loading = false;
    });
    builder.addCase(getOutOfStocks.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      state.loading = false;
    });

    //product stocks

    builder.addCase(getProductStocks.pending, state => {
      console.log('Pending');
      state.loading = true;
    });

    builder.addCase(getProductStocks.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        state.productStocks = action.payload.data;
      }
      state.loading = false;
    });
    builder.addCase(getProductStocks.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      state.loading = false;
    });

    builder.addCase(deleteProductStock.pending, state => {
      console.log('Pending');
      state.loading = true;
    });

    builder.addCase(deleteProductStock.fulfilled, (state, action) => {
      console.log('Fulfilled case');
      console.log(action.payload);

      if (action.payload.status) {
        console.log('datttaa', action.payload);
        const {id} = action.payload.data;
        console.log('idddd', id);
        state.productStocks = state.productStocks.filter(
          item => item.id !== id,
        );

        // const product = state.products.find(product => product.product_id === action.payload.data.product_id)

        // console.log('products111', product);
        // if (product) {
        //     product.available_qty = product.available_qty - action.payload.data.qty;
        // } else {
        //     console.log('no product')
        // }
      }
      state.loading = false;
    });
    builder.addCase(deleteProductStock.rejected, (state, action) => {
      console.log('Rejected');
      console.log(action.error);
      state.loading = false;
    });
  },
});

export const {clearMessage} = ProductsSlice.actions;

export default ProductsSlice.reducer;
