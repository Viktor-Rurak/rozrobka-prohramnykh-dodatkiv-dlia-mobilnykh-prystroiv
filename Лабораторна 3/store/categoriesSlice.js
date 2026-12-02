import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getCategories } from '../api/mealdb';

// Асинхронна дія: мережевий запит категорій.
// Redux Toolkit сам відправляє pending / fulfilled / rejected.
export const fetchCategories = createAsyncThunk('categories/fetch', getCategories);

const categoriesSlice = createSlice({
  name: 'categories',
  initialState: { items: [], status: 'idle', error: null }, // status: idle | loading | succeeded | failed
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export default categoriesSlice.reducer;
