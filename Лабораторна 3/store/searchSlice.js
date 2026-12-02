import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { searchMeals as searchMealsApi } from '../api/mealdb';
import { cacheMeals } from './mealsSlice';

// Пошук повертає повні рецепти — одразу кладемо їх у кеш, щоб екран деталей не робив зайвий запит
export const searchMeals = createAsyncThunk('search/run', async (query, { dispatch }) => {
  const meals = await searchMealsApi(query);
  dispatch(cacheMeals(meals));
  return meals;
});

const searchSlice = createSlice({
  name: 'search',
  initialState: { results: [], status: 'idle', error: null, lastRequestId: null },
  reducers: {
    clearSearch: (state) => {
      state.results = [];
      state.status = 'idle';
      state.error = null;
      state.lastRequestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchMeals.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.lastRequestId = action.meta.requestId;
      })
      // Відповіді на застарілі запити (користувач уже надрукував інше) ігноруються
      .addCase(searchMeals.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.lastRequestId) return;
        state.status = 'succeeded';
        state.results = action.payload;
      })
      .addCase(searchMeals.rejected, (state, action) => {
        if (action.meta.requestId !== state.lastRequestId) return;
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { clearSearch } = searchSlice.actions;
export default searchSlice.reducer;
