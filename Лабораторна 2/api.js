import { OMDB_API_KEY } from './config';
import { MOCK_MOVIES } from './mockData';

const BASE_URL = 'https://www.omdbapi.com/';
const PAGE_SIZE = 10; // OMDb завжди віддає по 10 результатів на сторінку

export const isDemoMode = !OMDB_API_KEY;

const request = async (params) => {
  const query = Object.entries({ ...params, apikey: OMDB_API_KEY })
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  const response = await fetch(`${BASE_URL}?${query}`);
  if (!response.ok) throw new Error(`Помилка мережі (${response.status})`);
  return response.json();
};

// Повертає { movies, total } для однієї сторінки результатів
export const searchMovies = async (text, page = 1) => {
  if (isDemoMode) {
    const found = MOCK_MOVIES.filter((m) => m.Title.toLowerCase().includes(text.toLowerCase()));
    const start = (page - 1) * PAGE_SIZE;
    return { movies: found.slice(start, start + PAGE_SIZE), total: found.length };
  }

  const data = await request({ s: text, page });
  if (data.Response === 'False') {
    // "Movie not found!" — це не помилка, просто порожній результат
    if (data.Error === 'Movie not found!') return { movies: [], total: 0 };
    throw new Error(data.Error);
  }
  return { movies: data.Search, total: Number(data.totalResults) };
};

// Повна інформація про один фільм
export const getMovieDetails = async (imdbID) => {
  if (isDemoMode) {
    const movie = MOCK_MOVIES.find((m) => m.imdbID === imdbID);
    return {
      ...movie,
      Plot: 'Це демо-режим. Додайте ключ OMDb у config.js, щоб побачити опис, акторів і рейтинги.',
      Ratings: [],
    };
  }

  const data = await request({ i: imdbID, plot: 'full' });
  if (data.Response === 'False') throw new Error(data.Error);
  return data;
};
