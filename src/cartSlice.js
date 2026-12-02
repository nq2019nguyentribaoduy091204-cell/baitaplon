import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';

const CART_KEY = '@bookstore_cart';

export const loadCart = createAsyncThunk('cart/load', async () => {
  const raw = await AsyncStorage.getItem(CART_KEY);
  return raw ? JSON.parse(raw) : [];
});

const saveCart = (items) => {
  AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch(() => {});
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], discountCode: null, shippingCost: 30000 },
  reducers: {
    addToCart: (state, action) => {
      const found = state.items.find((i) => i.id === action.payload.id);
      if (found) found.quantity += 1;
      else state.items.push({ ...action.payload, quantity: 1 });
      saveCart(state.items);
    },
    increaseQty: (state, action) => {
      const found = state.items.find((i) => i.id === action.payload);
      if (found) found.quantity += 1;
      saveCart(state.items);
    },
    decreaseQty: (state, action) => {
      const found = state.items.find((i) => i.id === action.payload);
      if (found && found.quantity > 1) found.quantity -= 1;
      saveCart(state.items);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      saveCart(state.items);
    },
    applyDiscount: (state, action) => { state.discountCode = action.payload; },
    clearCart: (state) => {
      state.items = [];
      state.discountCode = null;
      AsyncStorage.removeItem(CART_KEY).catch(() => {});
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadCart.fulfilled, (state, action) => {
      state.items = action.payload;
    });
  },
});

export const { addToCart, increaseQty, decreaseQty, removeFromCart, applyDiscount, clearCart } = cartSlice.actions;

// Selector ghi nhớ kết quả tính tiền (Bài 1)
export const selectCartSummary = createSelector(
  [(state) => state.cart],
  (cart) => {
    const toVND = (p) => {
      const n = Number(p) || 0;
      return n > 0 && n < 1000 ? n * 1000 : n;
    };
    const subtotal = cart.items.reduce((sum, i) => sum + toVND(i.price) * i.quantity, 0);
    const discount = cart.discountCode === 'BOOK10' ? subtotal * 0.1 : 0;
    const shipping = cart.items.length === 0 ? 0 : cart.shippingCost;
    const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    return { subtotal, discount, shipping, total: subtotal - discount + shipping, itemCount };
  }
);

export default cartSlice.reducer;