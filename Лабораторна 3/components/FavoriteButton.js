import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { selectIsFavorite, toggleFavorite } from '../store/favoritesSlice';
import { toSummary } from '../utils/ingredients';
import { colors } from '../theme';

// Сердечко: читає зі стору, чи страва в обраному, і перемикає це по натисканню
export default function FavoriteButton({ meal, size = 24 }) {
  const dispatch = useDispatch();
  const isFavorite = useSelector((state) => selectIsFavorite(state, meal.idMeal));

  return (
    <Pressable
      onPress={() => dispatch(toggleFavorite(toSummary(meal)))}
      hitSlop={10}
      accessibilityLabel={isFavorite ? 'Прибрати з обраного' : 'Додати в обране'}
    >
      <Ionicons
        name={isFavorite ? 'heart' : 'heart-outline'}
        size={size}
        color={isFavorite ? colors.danger : colors.muted}
      />
    </Pressable>
  );
}

FavoriteButton.propTypes = {
  meal: PropTypes.shape({
    idMeal: PropTypes.string.isRequired,
    strMeal: PropTypes.string.isRequired,
    strMealThumb: PropTypes.string,
  }).isRequired,
  size: PropTypes.number,
};
