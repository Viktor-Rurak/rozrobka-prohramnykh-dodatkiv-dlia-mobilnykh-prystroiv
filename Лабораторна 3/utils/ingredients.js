// TheMealDB зберігає інгредієнти в полях strIngredient1..20 і strMeasure1..20.
// Перетворюємо їх у зручний масив [{ name, measure }], пропускаючи порожні.
export const getIngredients = (meal) => {
  const result = [];
  for (let i = 1; i <= 20; i += 1) {
    const name = meal[`strIngredient${i}`]?.trim();
    if (name) result.push({ name, measure: meal[`strMeasure${i}`]?.trim() || '' });
  }
  return result;
};

// Коротка версія страви для списків і "Обраного"
export const toSummary = (meal) => ({
  idMeal: meal.idMeal,
  strMeal: meal.strMeal,
  strMealThumb: meal.strMealThumb,
  strCategory: meal.strCategory || null,
});
