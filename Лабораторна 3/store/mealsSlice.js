import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getMealById, getMealsByCategory, getRandomMeal } from '../api/mealdb';

// Страви категорії. condition: не робити запит повторно, якщо дані вже є або вантажаться
export const fetchMealsByCategory = createAsyncThunk(
  'meals/fetchByCategory',
  (category) => getMealsByCategory(category),
  {
    condition: (category, { getState }) => {
      const status = getState().meals.byCategory[category]?.status;
      return status !== 'loading' && status !== 'succeeded';
    },
  }
);

// Повний рецепт за id (кешується в byId)
export const fetchMealDetails = createAsyncThunk('meals/fetchDetails', (id) => getMealById(id), {
  condition: (id, { getState }) => {
    const { byId, detailsStatus } = getState().meals;
    return !byId[id] && detailsStatus[id] !== 'loading';
  },
});

// Випадковий рецепт: зберігаємо його в кеш, екран потім відкриває його за id
export const fetchRandomMeal = createAsyncThunk('meals/fetchRandom', getRandomMeal);

const mealsSlice = createSlice({
  name: 'meals',
  initialState: {
    byId: {}, // кеш повних рецептів: { [idMeal]: meal }
    detailsStatus: {}, // { [idMeal]: 'loading' | 'failed' }
    detailsError: {},
    byCategory: {}, // { [category]: { items, status, error } }
  },
  reducers: {
    // Зберегти вже отримані повні рецепти (наприклад, з результатів пошуку)
    cacheMeals: (state, action) => {
      action.payload.forEach((meal) => {
        state.byId[meal.idMeal] = meal;
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMealsByCategory.pending, (state, action) => {
        state.byCategory[action.meta.arg] = { items: [], status: 'loading', error: null };
      })
      .addCase(fetchMealsByCategory.fulfilled, (state, action) => {
        state.byCategory[action.meta.arg] = { items: action.payload, status: 'succeeded', error: null };
      })
      .addCase(fetchMealsByCategory.rejected, (state, action) => {
        state.byCategory[action.meta.arg] = { items: [], status: 'failed', error: action.error.message };
      })
      .addCase(fetchMealDetails.pending, (state, action) => {
        state.detailsStatus[action.meta.arg] = 'loading';
      })
      .addCase(fetchMealDetails.fulfilled, (state, action) => {
        state.byId[action.meta.arg] = action.payload;
        delete state.detailsStatus[action.meta.arg];
      })
      .addCase(fetchMealDetails.rejected, (state, action) => {
        state.detailsStatus[action.meta.arg] = 'failed';
        state.detailsError[action.meta.arg] = action.error.message;
      })
      .addCase(fetchRandomMeal.fulfilled, (state, action) => {
        state.byId[action.payload.idMeal] = action.payload;
      });
  },
});

export const { cacheMeals } = mealsSlice.actions;
export default mealsSlice.reducer;
