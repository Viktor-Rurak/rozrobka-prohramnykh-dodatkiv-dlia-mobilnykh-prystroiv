import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import MealCard from '../components/MealCard';
import StateView from '../components/StateView';
import { clearSearch, searchMeals } from '../store/searchSlice';
import { colors } from '../theme';

const DEBOUNCE_MS = 500;

export default function SearchScreen({ navigation }) {
  const dispatch = useDispatch();
  const { results, status, error } = useSelector((state) => state.search);
  // Текст поля — локальний стан: він потрібен лише цьому екрану
  const [query, setQuery] = useState('');

  // Пошук запускається через 0.5 с після останнього натискання клавіші
  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) {
      dispatch(clearSearch());
      return undefined;
    }
    const timer = setTimeout(() => dispatch(searchMeals(text)), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, dispatch]);

  const renderEmpty = () => {
    if (status === 'loading') return <StateView loading />;
    if (status === 'failed') {
      return (
        <StateView
          icon="cloud-offline-outline"
          message={error}
          onRetry={() => dispatch(searchMeals(query.trim()))}
        />
      );
    }
    if (status === 'succeeded') return <StateView icon="sad-outline" message="Нічого не знайдено" />;
    return (
      <StateView icon="search" message="Введіть назву страви англійською, наприклад «pasta» або «cake»" />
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
          placeholder="Пошук рецептів…"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      <FlatList
        data={status === 'loading' ? [] : results}
        keyExtractor={(item) => item.idMeal}
        renderItem={({ item }) => (
          <MealCard
            meal={item}
            onPress={(meal) => navigation.navigate('MealDetails', { id: meal.idMeal, title: meal.strMeal })}
          />
        )}
        ListEmptyComponent={renderEmpty}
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
    marginBottom: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: 12, marginLeft: 8 },
  list: { paddingBottom: 24, flexGrow: 1 },
});
