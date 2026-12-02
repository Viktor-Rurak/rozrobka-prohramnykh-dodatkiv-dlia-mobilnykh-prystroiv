import { useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import CategoryCard from '../components/CategoryCard';
import StateView from '../components/StateView';
import { fetchCategories } from '../store/categoriesSlice';
import { fetchRandomMeal } from '../store/mealsSlice';
import { colors } from '../theme';

export default function CategoriesScreen({ navigation }) {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.categories);
  const [randomLoading, setRandomLoading] = useState(false);

  // Категорії завантажуються один раз, коли екран відкривається вперше
  useEffect(() => {
    if (status === 'idle') dispatch(fetchCategories());
  }, [status, dispatch]);

  const openRandom = async () => {
    setRandomLoading(true);
    try {
      // unwrap() повертає результат запиту або кидає помилку
      const meal = await dispatch(fetchRandomMeal()).unwrap();
      navigation.navigate('MealDetails', { id: meal.idMeal, title: meal.strMeal });
    } catch {
      // помилку мережі показувати окремо не будемо: кнопку можна натиснути ще раз
    } finally {
      setRandomLoading(false);
    }
  };

  if (status === 'failed' && items.length === 0) {
    return (
      <StateView
        icon="cloud-offline-outline"
        message={error}
        onRetry={() => dispatch(fetchCategories())}
      />
    );
  }
  if (items.length === 0) return <StateView loading />;

  const header = (
    <View>
      <Text style={styles.heading}>Що приготуємо сьогодні?</Text>
      <Pressable
        style={({ pressed }) => [styles.random, pressed && { opacity: 0.8 }]}
        onPress={openRandom}
        disabled={randomLoading}
      >
        <Ionicons name="shuffle" size={22} color="#fff" />
        <Text style={styles.randomText}>
          {randomLoading ? 'Шукаю рецепт…' : 'Випадковий рецепт'}
        </Text>
      </Pressable>
      <Text style={styles.subheading}>Категорії</Text>
    </View>
  );

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.idCategory}
      numColumns={2}
      renderItem={({ item }) => (
        <CategoryCard
          category={item}
          onPress={(c) => navigation.navigate('CategoryMeals', { category: c.strCategory })}
        />
      )}
      ListHeaderComponent={header}
      contentContainerStyle={styles.list}
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={status === 'loading'}
          onRefresh={() => dispatch(fetchCategories())}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    />
  );
}

CategoriesScreen.propTypes = {
  navigation: PropTypes.shape({ navigate: PropTypes.func.isRequired }).isRequired,
};

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background },
  list: { padding: 10, paddingBottom: 24 },
  heading: { color: colors.text, fontSize: 24, fontWeight: '800', margin: 6, marginTop: 8 },
  subheading: { color: colors.text, fontSize: 18, fontWeight: '700', margin: 6, marginTop: 18 },
  random: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    margin: 6,
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  randomText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
