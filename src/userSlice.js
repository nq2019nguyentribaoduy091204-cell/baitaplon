import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = '@bookstore_user_data';

const DEFAULT_USERS = [
  { id: '1', name: 'Admin BookStore', email: 'admin@book.vn', password: '123456', role: 'admin' },
];

export const loadUserData = createAsyncThunk('user/load', async () => {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : { user: null, users: DEFAULT_USERS, orders: [], favoriteIds: [] };
});

const saveUserData = (state) => {
  const data = {
    user: state.user,
    users: state.users,
    orders: state.orders,
    favoriteIds: state.favoriteIds,
  };
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
};

const userSlice = createSlice({
  name: 'user',
  initialState: { user: null, users: DEFAULT_USERS, orders: [], favoriteIds: [] },
  reducers: {
    login: (state, action) => {
      state.user = action.payload;
      saveUserData(state);
    },
    register: (state, action) => {
      state.users.push(action.payload);
      state.user = action.payload;
      saveUserData(state);
    },
    logout: (state) => {
      state.user = null;
      saveUserData(state);
    },
    toggleFavorite: (state, action) => {
      const id = String(action.payload);
      if (state.favoriteIds.includes(id)) {
        state.favoriteIds = state.favoriteIds.filter((i) => i !== id);
      } else {
        state.favoriteIds.push(id);
      }
      saveUserData(state);
    },
    addOrder: (state, action) => {
      state.orders.unshift({
        id: 'ORD-' + Date.now(),
        ...action.payload,
        status: 'Đã xác nhận',
        createdAt: new Date().toLocaleString(),
      });
      saveUserData(state);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadUserData.fulfilled, (state, action) => {
      state.user = action.payload.user;
      state.users = action.payload.users || DEFAULT_USERS;
      state.orders = action.payload.orders || [];
      state.favoriteIds = action.payload.favoriteIds || [];
    });
  },
});

export const { login, register, logout, toggleFavorite, addOrder } = userSlice.actions;

// Selector lấy danh sách sách yêu thích đầy đủ thông tin (Bài 1)
export const selectFavoriteBooks = createSelector(
  [(s) => s.books.items, (s) => s.user.favoriteIds],
  (books, ids) => books.filter((b) => ids.includes(String(b.id)))
);

export default userSlice.reducer;