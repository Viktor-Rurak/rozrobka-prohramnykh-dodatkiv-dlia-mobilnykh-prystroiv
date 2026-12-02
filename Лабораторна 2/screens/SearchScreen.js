import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PropTypes from 'prop-types';
import MovieRow from '../components/MovieRow';
import { isDemoMode, searchMovies } from '../api';
import { colors } from '../theme';

const DEBOUNCE_MS = 500;

// Додає нову сторінку, прибираючи дублікати (OMDb інколи повторює фільми між сторінками)
const mergeUnique = (oldList, newList) => {
  const seen = new Set(oldList.map((m) => m.imdbID));
  return [...oldList, ...newList.filter((m) => !seen.has(m.imdbID))];
};

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState(isDemoMode ? 'Star Wars' : '');
  const [movies, setMovies] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  // Номер актуального запиту: відповіді на старі запити ігноруються
  const requestId = useRef(0);

  // Новий пошук через 0.5 с після того, як користувач перестав друкувати
  useEffect(() => {
    const text = query.trim();
    const id = ++requestId.current;

    if (text.length < 2) {
      setMovies([]);
      setTotal(0);
      setError(null);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const result = await searchMovies(text, 1);
        if (id !== requestId.current) return;
        setMovies(result.movies);
        setTotal(result.total);
        setPage(1);
        setError(null);
      } catch (e) {
        if (id !== requestId.current) return;
        setMovies([]);
        setTotal(0);
        setError(e.message);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  // Підвантаження наступної сторінки, коли список прокручено донизу
  const loadMore = async () => {
    if (loading || loadingMore || movies.length >= total) return;
    const id = requestId.current;
    setLoadingMore(true);
    try {
      const result = await searchMovies(query.trim(), page + 1);
      if (id !== requestId.current) return;
      setMovies((prev) => mergeUnique(prev, result.movies));
      setPage(page + 1);
      // якщо сторінка порожня — далі нічого немає, зупиняємо підвантаження
      if (result.movies.length === 0) setTotal(movies.length);
    } catch (e) {
      if (id === requestId.current) setError(e.message);
    } finally {
      setLoadingMore(false);
    }
  };

  const openMovie = (movie) =>
    navigation.navigate('Details', { imdbID: movie.imdbID, title: movie.Title });

  const renderEmpty = () => {
    if (loading) return <ActivityIndicator style={styles.spinner} color={colors.accent} size="large" />;
    let message = 'Введіть назву фільму англійською, наприклад «Batman»';
    let icon = 'search';
    if (error) {
      message = error === 'Too many results.' ? 'Забагато збігів — уточніть назву' : error;
      icon = 'alert-circle-outline';
    } else if (query.trim().length >= 2) {
      message = 'Нічого не знайдено';
      icon = 'sad-outline';
    }
    return (
      <View style={styles.empty}>
        <Ionicons name={icon} size={48} color={colors.muted} />
        <Text style={styles.emptyText}>{message}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={colors.muted} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Пошук фільмів…"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {isDemoMode && (
        <Text style={styles.demo}>Демо-режим: додайте ключ OMDb у config.js</Text>
      )}
      {total > 0 && (
        <Text style={styles.count}>
          Знайдено: {total} · показано {movies.length}
        </Text>
      )}

      <FlatList
        data={movies}
        keyExtractor={(item) => item.imdbID}
        renderItem={({ item }) => <MovieRow movie={item} onPress={openMovie} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={
          loadingMore ? <ActivityIndicator style={styles.footer} color={colors.accent} /> : null
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

SearchScreen.propTypes = {
  navigation: PropTypes.shape({ navigate: PropTypes.func.isRequired }).isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: 12, marginLeft: 8 },
  demo: { color: colors.accent, fontSize: 12, marginHorizontal: 16, marginBottom: 6 },
  count: { color: colors.muted, fontSize: 13, marginHorizontal: 16, marginBottom: 6 },
  list: { paddingBottom: 24, flexGrow: 1 },
  spinner: { marginTop: 60 },
  footer: { marginVertical: 16 },
  empty: { alignItems: 'center', marginTop: 60, paddingHorizontal: 32 },
  emptyText: { color: colors.muted, fontSize: 15, textAlign: 'center', marginTop: 12 },
});
