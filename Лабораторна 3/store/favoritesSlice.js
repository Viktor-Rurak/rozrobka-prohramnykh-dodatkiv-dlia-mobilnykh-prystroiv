import { createSelector, createSlice } from '@reduxjs/toolkit';

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: { byId: {} }, // { [idMeal]: { idMeal, strMeal, strMealThumb, strCategory } }
  reducers: {
    // Додає страву в обране, а якщо вона там уже є — прибирає
    toggleFavorite: (state, action) => {
      const meal = action.payload;
      if (state.byId[meal.idMeal]) delete state.byId[meal.idMeal];
      else state.byId[meal.idMeal] = meal;
    },
  },
});

export const { toggleFavorite } = favoritesSlice.actions;

// Мемоізований селектор: новий масив створюється лише тоді, коли змінилось обране
export const selectFavorites = createSelector(
  (state) => state.favorites.byId,
  (byId) => Object.values(byId).sort((a, b) => a.strMeal.localeCompare(b.strMeal))
);
export const selectIsFavorite = (state, id) => Boolean(state.favorites.byId[id]);

export default favoritesSlice.reducer;
