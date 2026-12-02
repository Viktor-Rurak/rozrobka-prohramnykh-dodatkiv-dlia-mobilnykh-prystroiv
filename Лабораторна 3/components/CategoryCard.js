import { Image, Pressable, StyleSheet, Text } from 'react-native';
import PropTypes from 'prop-types';
import { colors } from '../theme';

// Плитка категорії в сітці на головному екрані
export default function CategoryCard({ category, onPress }) {
  return (
    <Pressable
      onPress={() => onPress(category)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image source={{ uri: category.strCategoryThumb }} style={styles.image} resizeMode="contain" />
      <Text style={styles.title}>{category.strCategory}</Text>
    </Pressable>
  );
}

CategoryCard.propTypes = {
  category: PropTypes.shape({
    idCategory: PropTypes.string.isRequired,
    strCategory: PropTypes.string.isRequired,
    strCategoryThumb: PropTypes.string,
  }).isRequired,
  onPress: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    padding: 12,
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
  image: { width: '100%', height: 80 },
  title: { color: colors.text, fontSize: 15, fontWeight: '600', marginTop: 8 },
});
