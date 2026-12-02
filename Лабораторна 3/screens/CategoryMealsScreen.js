import { useEffect } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import MealCard from '../components/MealCard';
import StateView from '../components/StateView';
import { fetchMealsByCategory } from '../store/mealsSlice';
import { colors } from '../theme';

export default function CategoryMealsScreen({ navigation, route }) {
  const { category } = route.params;
  const dispatch = useDispatch();
  const entry = useSelector((state) => state.meals.byCategory[category]);

  useEffect(() => {
    dispatch(fetchMealsByCategory(category));
  }, [category, dispatch]);

  if (!entry || entry.status === 'loading') return <StateView loading />;
  if (entry.status === 'failed') {
    return (
      <StateView
        icon="cloud-offline-outline"
        message={entry.error}
        onRetry={() => dispatch(fetchMealsByCategory(category))}
      />
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={entry.items}
      keyExtractor={(item) => item.idMeal}
      renderItem={({ item }) => (
        <MealCard
          meal={{ ...item, strCategory: category }}
          onPress={(meal) => navigation.navigate('MealDetails', { id: meal.idMeal, title: meal.strMeal })}
        />
      )}
      ListEmptyComponent={<StateView icon="restaurant-outline" message="У цій категорії немає страв" />}
    />
  );
}

CategoryMealsScreen.propTypes = {
  navigation: PropTypes.shape({ navigate: PropTypes.func.isRequired }).isRequired,
  route: PropTypes.shape({
    params: PropTypes.shape({ category: PropTypes.string.isRequired }).isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background },
  list: { paddingVertical: 10 },
});
