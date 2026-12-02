import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import FavoriteButton from './FavoriteButton';
import { colors } from '../theme';

// Картка страви у списку: фото, назва, категорія і кнопка "в обране"
export default function MealCard({ meal, onPress }) {
  return (
    <Pressable
      onPress={() => onPress(meal)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image source={{ uri: `${meal.strMealThumb}/small` }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {meal.strMeal}
        </Text>
        {meal.strCategory ? <Text style={styles.meta}>{meal.strCategory}</Text> : null}
      </View>
      <FavoriteButton meal={meal} />
    </Pressable>
  );
}

MealCard.propTypes = {
  meal: PropTypes.shape({
    idMeal: PropTypes.string.isRequired,
    strMeal: PropTypes.string.isRequired,
    strMealThumb: PropTypes.string,
    strCategory: PropTypes.string,
  }).isRequired,
  onPress: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 10,
    paddingRight: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
  image: { width: 72, height: 72, borderRadius: 10, backgroundColor: colors.border },
  info: { flex: 1, marginHorizontal: 12 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.muted, fontSize: 13, marginTop: 4 },
});
