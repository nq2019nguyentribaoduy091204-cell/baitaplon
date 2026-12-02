import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

export const API_URL = 'https://6ad74c7895e98f36aef23e74.mockapi.io/books';

export const fetchBooks = createAsyncThunk('books/fetchBooks', async () => {
  const res = await axios.get(API_URL);
  return res.data;
});

export const addBook = createAsyncThunk('books/addBook', async (newBook) => {
  const res = await axios.post(API_URL, newBook);
  return res.data;
});

export const updateBook = createAsyncThunk('books/updateBook', async (book) => {
  const res = await axios.put(`${API_URL}/${book.id}`, book);
  return res.data;
});

export const deleteBook = createAsyncThunk('books/deleteBook', async (id) => {
  await axios.delete(`${API_URL}/${id}`);
  return id; // Trả về id để reducer biết cuốn nào cần xóa
});

const booksSlice = createSlice({
  name: 'books',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    deletingId: null,
    searchQuery: '',
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(addBook.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateBook.fulfilled, (state, action) => {
        const idx = state.items.findIndex((b) => b.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteBook.pending, (state, action) => {
        state.deletingId = action.meta.arg;
      })
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.deletingId = null;
        state.items = state.items.filter((b) => b.id !== action.payload);
      })
      .addCase(deleteBook.rejected, (state) => {
        state.deletingId = null;
      });
  },
});

export const { setSearchQuery } = booksSlice.actions;

// Memoized Selector lọc sách theo từ khóa (Bài 1)
export const selectFilteredBooks = createSelector(
  [(state) => state.books.items, (state) => state.books.searchQuery],
  (items, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (b) =>
        (b.title || '').toLowerCase().includes(q) ||
        (b.author || '').toLowerCase().includes(q)
    );
  }
);

export default booksSlice.reducer;