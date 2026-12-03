import { OMDB_API_KEY } from './config';

const BASE_URL = 'https://www.omdbapi.com/';

const request = async (params) => {
  const query = Object.entries({ ...params, apikey: OMDB_API_KEY })
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  const response = await fetch(`${BASE_URL}?${query}`);
  if (!response.ok) throw new Error(`Помилка мережі (${response.status})`);
  return response.json();
};

// Повертає { movies, total } для однієї сторінки результатів (OMDb віддає по 10 фільмів)
export const searchMovies = async (text, page = 1) => {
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
  const data = await request({ i: imdbID, plot: 'full' });
  if (data.Response === 'False') throw new Error(data.Error);
  return data;
};
