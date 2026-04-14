import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {authHeader} from '../../utils/auth-header';
import {API_URL} from '../../utils/config';

export interface CreateProductDTO {
  qty: number;
  selling_price: number;
  buying_price: number;
  product_id: number;
  business_id: number;
}

export interface DeleteProductStockDTO {
  stockId: number;
}

interface BusinessIdDTO {
  businessId: number | string;
}

interface ProductStocksParams {
  productId: number | string;
  businessId: number | string;
}

export interface Product {
  id: number | string;
  product_id?: number | string;
  available_qty?: number;
  brand?: {
    name?: string;
  };
  generic?: {
    name?: string;
  };
  [key: string]: any;
}

export interface ProductStock {
  id: number | string;
  product_id?: number | string;
  qty?: number;
  [key: string]: any;
}

interface ApiResponse<T> {
  status: boolean;
  data: T;
  message?: string;
}

interface AllProductsPayload {
  products: Product[];
}

interface ProductsState {
  products: Product[];
  allProducts: Product[];
  mostRequestedProducts: Product[];
  productStocks: ProductStock[];
  outOfStocks: Product[];
  loading: boolean;
  status: string | null;
}

const initialState: ProductsState = {
  products: [],
  allProducts: [],
  mostRequestedProducts: [],
  productStocks: [],
  outOfStocks: [],
  loading: false,
  status: null,
};

const setErrorStatus = (state: ProductsState, message?: string) => {
  state.status = message || 'Request failed. Please try again.';
};

export const createProduct = createAsyncThunk<
  ApiResponse<Product>,
  CreateProductDTO
>('products/createProduct', async data => {
  const header = await authHeader();
  const response = await fetch(
    `${API_URL}/products/shop_products/${data.business_id}`,
    {
      method: 'POST',
      headers: header,
      body: JSON.stringify(data),
    },
  );

  return (await response.json()) as ApiResponse<Product>;
});

export const getAllProducts = createAsyncThunk<
  ApiResponse<AllProductsPayload>,
  void
>('products/getAllProducts', async () => {
  const header = await authHeader();
  const response = await fetch(`${API_URL}/admin/products`, {
    method: 'GET',
    headers: header,
  });

  return (await response.json()) as ApiResponse<AllProductsPayload>;
});

export const getProducts = createAsyncThunk<
  ApiResponse<Product[]>,
  BusinessIdDTO
>('products/getProducts', async ({businessId}) => {
  const header = await authHeader();
  const response = await fetch(
    `${API_URL}/products/shop_products/${businessId}`,
    {
      method: 'GET',
      headers: header,
    },
  );

  return (await response.json()) as ApiResponse<Product[]>;
});

export const deleteProductStock = createAsyncThunk<
  ApiResponse<ProductStock>,
  DeleteProductStockDTO
>('products/deleteStockProduct', async stockId => {
  const header = await authHeader();
  const response = await fetch(`${API_URL}/products/delete_stock`, {
    method: 'POST',
    headers: header,
    body: JSON.stringify(stockId),
  });

  return (await response.json()) as ApiResponse<ProductStock>;
});

export const getProductStocks = createAsyncThunk<
  ApiResponse<ProductStock[]>,
  ProductStocksParams
>('products/getStocks', async ({productId, businessId}) => {
  const header = await authHeader();
  const response = await fetch(
    `${API_URL}/products/get_product_stocks/${businessId}/${productId}`,
    {
      method: 'GET',
      headers: header,
    },
  );

  return (await response.json()) as ApiResponse<ProductStock[]>;
});

export const getMostRequested = createAsyncThunk<
  ApiResponse<Product[]>,
  BusinessIdDTO
>('products/getMostRequested', async ({businessId}) => {
  const header = await authHeader();
  const response = await fetch(
    `${API_URL}/products/business_most_requested_products/${businessId}`,
    {
      method: 'GET',
      headers: header,
    },
  );

  return (await response.json()) as ApiResponse<Product[]>;
});

export const getOutOfStocks = createAsyncThunk<
  ApiResponse<Product[]>,
  BusinessIdDTO
>('products/getOutOfStocks', async ({businessId}) => {
  const header = await authHeader();
  const response = await fetch(
    `${API_URL}/products/business_out_of_stock_products/${businessId}`,
    {
      method: 'GET',
      headers: header,
    },
  );

  return (await response.json()) as ApiResponse<Product[]>;
});

const ProductsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearMessage(state) {
      state.status = null;
    },
  },
  extraReducers: builder => {
    builder
      // create product
      .addCase(createProduct.pending, state => {
        state.loading = true;
        state.status = null;
      })
      .addCase(
        createProduct.fulfilled,
        (state, action: PayloadAction<ApiResponse<Product>>) => {
          if (action.payload.status && action.payload.data) {
            const incomingProduct = action.payload.data;

            const existingIndex = state.products.findIndex(
              product => product.product_id === incomingProduct.product_id,
            );

            if (existingIndex >= 0) {
              state.products[existingIndex] = {
                ...state.products[existingIndex],
                ...incomingProduct,
              };
            } else {
              state.products.unshift(incomingProduct);
            }

            state.status = action.payload.message ?? null;
          } else {
            setErrorStatus(
              state,
              action.payload.message || 'Unable to create product.',
            );
          }

          state.loading = false;
        },
      )
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        setErrorStatus(state, action.error.message);
      })

      // all products
      .addCase(getAllProducts.pending, state => {
        state.loading = true;
      })
      .addCase(
        getAllProducts.fulfilled,
        (state, action: PayloadAction<ApiResponse<AllProductsPayload>>) => {
          if (action.payload.status && action.payload.data?.products) {
            state.allProducts = action.payload.data.products;
          } else {
            state.allProducts = [];
          }
          state.loading = false;
        },
      )
      .addCase(getAllProducts.rejected, (state, action) => {
        state.loading = false;
        setErrorStatus(state, action.error.message);
      })

      // business products
      .addCase(getProducts.pending, state => {
        state.loading = true;
      })
      .addCase(
        getProducts.fulfilled,
        (state, action: PayloadAction<ApiResponse<Product[]>>) => {
          if (action.payload.status) {
            state.products = action.payload.data ?? [];
          } else {
            state.products = [];
          }
          state.loading = false;
        },
      )
      .addCase(getProducts.rejected, (state, action) => {
        state.loading = false;
        setErrorStatus(state, action.error.message);
      })

      // most requested
      .addCase(getMostRequested.pending, state => {
        state.loading = true;
      })
      .addCase(
        getMostRequested.fulfilled,
        (state, action: PayloadAction<ApiResponse<Product[]>>) => {
          if (action.payload.status) {
            state.mostRequestedProducts = action.payload.data ?? [];
          } else {
            state.mostRequestedProducts = [];
          }
          state.loading = false;
        },
      )
      .addCase(getMostRequested.rejected, (state, action) => {
        state.loading = false;
        setErrorStatus(state, action.error.message);
      })

      // out of stock
      .addCase(getOutOfStocks.pending, state => {
        state.loading = true;
      })
      .addCase(
        getOutOfStocks.fulfilled,
        (state, action: PayloadAction<ApiResponse<Product[]>>) => {
          if (action.payload.status) {
            state.outOfStocks = action.payload.data ?? [];
          } else {
            state.outOfStocks = [];
          }
          state.loading = false;
        },
      )
      .addCase(getOutOfStocks.rejected, (state, action) => {
        state.loading = false;
        setErrorStatus(state, action.error.message);
      })

      // product stocks
      .addCase(getProductStocks.pending, state => {
        state.loading = true;
      })
      .addCase(
        getProductStocks.fulfilled,
        (state, action: PayloadAction<ApiResponse<ProductStock[]>>) => {
          if (action.payload.status) {
            state.productStocks = action.payload.data ?? [];
          } else {
            state.productStocks = [];
          }
          state.loading = false;
        },
      )
      .addCase(getProductStocks.rejected, (state, action) => {
        state.loading = false;
        setErrorStatus(state, action.error.message);
      })

      // delete stock
      .addCase(deleteProductStock.pending, state => {
        state.loading = true;
      })
      .addCase(
        deleteProductStock.fulfilled,
        (state, action: PayloadAction<ApiResponse<ProductStock>>) => {
          if (action.payload.status && action.payload.data) {
            const deletedStock = action.payload.data;

            state.productStocks = state.productStocks.filter(
              item => item.id !== deletedStock.id,
            );

            if (
              deletedStock.product_id != null &&
              typeof deletedStock.qty === 'number'
            ) {
              const product = state.products.find(
                item => item.product_id === deletedStock.product_id,
              );

              if (product && typeof product.available_qty === 'number') {
                product.available_qty = Math.max(
                  0,
                  product.available_qty - deletedStock.qty,
                );
              }
            }
          } else {
            setErrorStatus(
              state,
              action.payload.message || 'Unable to delete stock.',
            );
          }

          state.loading = false;
        },
      )
      .addCase(deleteProductStock.rejected, (state, action) => {
        state.loading = false;
        setErrorStatus(state, action.error.message);
      });
  },
});

export const {clearMessage} = ProductsSlice.actions;
export default ProductsSlice.reducer;