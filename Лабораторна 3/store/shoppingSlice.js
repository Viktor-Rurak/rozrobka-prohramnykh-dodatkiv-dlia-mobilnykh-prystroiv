import { createSlice, nanoid } from '@reduxjs/toolkit';

const shoppingSlice = createSlice({
  name: 'shopping',
  initialState: { items: [] }, // [{ id, name, measure, mealId, mealName, checked }]
  reducers: {
    // Додає інгредієнти рецепта; ті, що вже є в списку для цієї страви, не дублюються
    addIngredients: {
      reducer: (state, action) => {
        const { mealId, mealName, ingredients } = action.payload;
        ingredients.forEach(({ id, name, measure }) => {
          const exists = state.items.some((item) => item.mealId === mealId && item.name === name);
          if (!exists) state.items.push({ id, name, measure, mealId, mealName, checked: false });
        });
      },
      // prepare генерує id заздалегідь, щоб редюсер залишався чистою функцією
      prepare: (meal, ingredients) => ({
        payload: {
          mealId: meal.idMeal,
          mealName: meal.strMeal,
          ingredients: ingredients.map((ing) => ({ ...ing, id: nanoid() })),
        },
      }),
    },
    toggleItem: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item) item.checked = !item.checked;
    },
    removeItem: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearChecked: (state) => {
      state.items = state.items.filter((i) => !i.checked);
    },
    clearAll: (state) => {
      state.items = [];
    },
  },
});

export const { addIngredients, toggleItem, removeItem, clearChecked, clearAll } =
  shoppingSlice.actions;

export const selectUncheckedCount = (state) =>
  state.shopping.items.filter((i) => !i.checked).length;

export default shoppingSlice.reducer;
