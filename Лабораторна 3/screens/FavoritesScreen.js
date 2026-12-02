import { FlatList, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import MealCard from '../components/MealCard';
import StateView from '../components/StateView';
import { selectFavorites } from '../store/favoritesSlice';
import { colors } from '../theme';

export default function FavoritesScreen({ navigation }) {
  const favorites = useSelector(selectFavorites);

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={favorites}
      keyExtractor={(item) => item.idMeal}
      renderItem={({ item }) => (
        <MealCard
          meal={item}
          onPress={(meal) => navigation.navigate('MealDetails', { id: meal.idMeal, title: meal.strMeal })}
        />
      )}
      ListEmptyComponent={
        <StateView
          icon="heart-outline"
          message="Тут з'являться рецепти, які ви позначите сердечком"
        />
      }
    />
  );
}

FavoritesScreen.propTypes = {
  navigation: PropTypes.shape({ navigate: PropTypes.func.isRequired }).isRequired,
};

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background },
  list: { paddingVertical: 10, flexGrow: 1 },
});
