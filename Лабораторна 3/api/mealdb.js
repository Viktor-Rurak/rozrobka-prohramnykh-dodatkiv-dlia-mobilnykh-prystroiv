// Робота з відкритим API TheMealDB (https://www.themealdb.com/api.php).
// Ключ "1" — публічний тестовий ключ, реєстрація не потрібна.
const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

const request = async (path) => {
  const response = await fetch(`${BASE_URL}/${path}`);
  if (!response.ok) throw new Error(`Помилка мережі (${response.status})`);
  return response.json();
};

// Список категорій страв
export const getCategories = async () => (await request('categories.php')).categories;

// Страви однієї категорії (лише назва, фото й id)
export const getMealsByCategory = async (category) =>
  (await request(`filter.php?c=${encodeURIComponent(category)}`)).meals || [];

// Пошук за назвою (повна інформація про кожну страву). Якщо нічого немає, API повертає meals: null
export const searchMeals = async (query) =>
  (await request(`search.php?s=${encodeURIComponent(query)}`)).meals || [];

// Повна інформація про одну страву
export const getMealById = async (id) => {
  const meal = (await request(`lookup.php?i=${encodeURIComponent(id)}`)).meals?.[0];
  if (!meal) throw new Error('Рецепт не знайдено');
  return meal;
};

// Випадкова страва
export const getRandomMeal = async () => (await request('random.php')).meals[0];
