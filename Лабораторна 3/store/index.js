import { configureStore } from '@reduxjs/toolkit';
import categories from './categoriesSlice';
import meals from './mealsSlice';
import search from './searchSlice';
import favorites from './favoritesSlice';
import shopping from './shoppingSlice';

// Єдине сховище стану застосунку. Кожен "slice" відповідає за свою частину стану.
const store = configureStore({
  reducer: { categories, meals, search, favorites, shopping },
});

export default store;
