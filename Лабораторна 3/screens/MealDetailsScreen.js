import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import FavoriteButton from '../components/FavoriteButton';
import StateView from '../components/StateView';
import { fetchMealDetails } from '../store/mealsSlice';
import { addIngredients } from '../store/shoppingSlice';
import { getIngredients } from '../utils/ingredients';
import { colors } from '../theme';

export default function MealDetailsScreen({ navigation, route }) {
  const { id } = route.params;
  const dispatch = useDispatch();
  const meal = useSelector((state) => state.meals.byId[id]);
  const status = useSelector((state) => state.meals.detailsStatus[id]);
  const error = useSelector((state) => state.meals.detailsError[id]);
  const [added, setAdded] = useState(false);

  // Якщо рецепта ще немає в кеші — завантажуємо (thunk сам пропустить запит, якщо він уже є)
  useEffect(() => {
    dispatch(fetchMealDetails(id));
  }, [id, dispatch]);

  // Кнопка "в обране" у заголовку екрана
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: meal ? () => <FavoriteButton meal={meal} size={26} /> : undefined,
    });
  }, [navigation, meal]);

  const ingredients = useMemo(() => (meal ? getIngredients(meal) : []), [meal]);

  if (!meal) {
    if (status === 'failed') {
      return (
        <StateView
          icon="cloud-offline-outline"
          message={error}
          onRetry={() => dispatch(fetchMealDetails(id))}
        />
      );
    }
    return <StateView loading />;
  }

  const addToShoppingList = () => {
    dispatch(addIngredients(meal, ingredients));
    setAdded(true);
  };

  const tags = [meal.strCategory, meal.strArea, ...(meal.strTags?.split(',') ?? [])]
    .map((t) => t?.trim())
    .filter(Boolean);

  // Інструкції в API розділені переносами рядків; розбиваємо на кроки
  const steps = meal.strInstructions
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !/^step\s*\d+$/i.test(s));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={{ uri: meal.strMealThumb }} style={styles.image} />

      <View style={styles.body}>
        <Text style={styles.title}>{meal.strMeal}</Text>
        <View style={styles.tags}>
          {tags.map((t) => (
            <Text key={t} style={styles.tag}>
              {t}
            </Text>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.section}>Інгредієнти ({ingredients.length})</Text>
        </View>
        {ingredients.map((ing, index) => (
          <View key={`${ing.name}-${index}`} style={styles.ingredient}>
            <Ionicons name="ellipse" size={8} color={colors.primary} />
            <Text style={styles.ingredientName}>{ing.name}</Text>
            <Text style={styles.measure}>{ing.measure}</Text>
          </View>
        ))}

        <Pressable
          style={[styles.button, added && styles.buttonDone]}
          onPress={addToShoppingList}
          disabled={added}
        >
          <Ionicons name={added ? 'checkmark' : 'cart-outline'} size={20} color="#fff" />
          <Text style={styles.buttonText}>
            {added ? 'Додано до списку покупок' : 'Додати до списку покупок'}
          </Text>
        </Pressable>

        <Text style={styles.section}>Приготування</Text>
        {steps.map((step, index) => (
          <View key={`${index}-${step.slice(0, 10)}`} style={styles.step}>
            <Text style={styles.stepNumber}>{index + 1}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}

        {meal.strYoutube ? (
          <Pressable style={styles.video} onPress={() => Linking.openURL(meal.strYoutube)}>
            <Ionicons name="logo-youtube" size={22} color="#ff0000" />
            <Text style={styles.videoText}>Дивитись відео-рецепт</Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

MealDetailsScreen.propTypes = {
  navigation: PropTypes.shape({ setOptions: PropTypes.func.isRequired }).isRequired,
  route: PropTypes.shape({
    params: PropTypes.shape({ id: PropTypes.string.isRequired }).isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 40 },
  image: { width: '100%', aspectRatio: 1.4, backgroundColor: colors.border },
  body: { padding: 16 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  tag: {
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center' },
  section: { color: colors.text, fontSize: 19, fontWeight: '700', marginTop: 24, marginBottom: 10 },
  ingredient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  ingredientName: { flex: 1, color: colors.text, fontSize: 15, marginLeft: 10 },
  measure: { color: colors.muted, fontSize: 14, maxWidth: '45%', textAlign: 'right' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  buttonDone: { backgroundColor: '#2f9e44' },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  step: { flexDirection: 'row', marginBottom: 12 },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    color: colors.primary,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 26,
    marginRight: 10,
    overflow: 'hidden',
  },
  stepText: { flex: 1, color: colors.text, fontSize: 15, lineHeight: 22 },
  video: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  videoText: { color: colors.text, fontSize: 15, fontWeight: '600' },
});
