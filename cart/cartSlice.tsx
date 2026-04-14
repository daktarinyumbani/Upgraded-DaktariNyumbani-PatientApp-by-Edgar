import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

type ProductId = number | string;

export interface CartItem {
  product_id: ProductId;
  quantity: number;
  [key: string]: unknown;
}

export interface AddToCartPayload {
  product_id: ProductId;
  [key: string]: unknown;
}

const initialState: CartItem[] = [];

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<AddToCartPayload>) {
      const payload = action.payload;
      const {product_id} = payload;

      const existingItem = state.find(item => item.product_id === product_id);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        const newItem: CartItem = {
          ...payload,
          product_id,
          quantity: 1,
        };

        state.push(newItem);
      }
    },

    increment(state, action: PayloadAction<ProductId>) {
      const item = state.find(cartItem => cartItem.product_id === action.payload);

      if (item) {
        item.quantity += 1;
      }
    },

    decrement(state, action: PayloadAction<ProductId>) {
      const item = state.find(cartItem => cartItem.product_id === action.payload);

      if (item && item.quantity > 1) {
        item.quantity -= 1;
      }
    },

    removeItem(state, action: PayloadAction<ProductId>) {
      return state.filter(item => item.product_id !== action.payload);
    },

    clear() {
      return [];
    },
  },
});

export const {addToCart, increment, decrement, removeItem, clear} =
  cartSlice.actions;

export default cartSlice.reducer;