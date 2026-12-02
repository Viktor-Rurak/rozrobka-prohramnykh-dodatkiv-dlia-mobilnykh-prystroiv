import { Alert, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import StateView from '../components/StateView';
import { clearAll, clearChecked, removeItem, toggleItem } from '../store/shoppingSlice';
import { colors } from '../theme';

// Групує інгредієнти за стравою для SectionList: [{ title, data: [...] }]
const groupByMeal = (items) => {
  const groups = {};
  items.forEach((item) => {
    if (!groups[item.mealId]) groups[item.mealId] = { title: item.mealName, data: [] };
    groups[item.mealId].data.push(item);
  });
  return Object.values(groups);
};

export default function ShoppingListScreen() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.shopping.items);
  const checkedCount = items.filter((i) => i.checked).length;

  const confirmClearAll = () =>
    Alert.alert('Очистити список?', 'Усі продукти буде видалено.', [
      { text: 'Скасувати', style: 'cancel' },
      { text: 'Очистити', style: 'destructive', onPress: () => dispatch(clearAll()) },
    ]);

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <StateView
          icon="cart-outline"
          message="Список порожній. Відкрийте рецепт і натисніть «Додати до списку покупок»"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Text style={styles.summary}>
          Куплено {checkedCount} з {items.length}
        </Text>
        <Pressable onPress={() => dispatch(clearChecked())} disabled={checkedCount === 0}>
          <Text style={[styles.action, checkedCount === 0 && styles.disabled]}>Прибрати куплене</Text>
        </Pressable>
        <Pressable onPress={confirmClearAll}>
          <Text style={styles.action}>Очистити</Text>
        </Pressable>
      </View>

      <SectionList
        sections={groupByMeal(items)}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => dispatch(toggleItem(item.id))}>
            <Ionicons
              name={item.checked ? 'checkbox' : 'square-outline'}
              size={24}
              color={item.checked ? colors.primary : colors.muted}
            />
            <View style={styles.rowText}>
              <Text style={[styles.name, item.checked && styles.checked]}>{item.name}</Text>
              {item.measure ? <Text style={styles.measure}>{item.measure}</Text> : null}
            </View>
            <Pressable onPress={() => dispatch(removeItem(item.id))} hitSlop={10}>
              <Ionicons name="trash-outline" size={20} color={colors.muted} />
            </Pressable>
          </Pressable>
        )}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summary: { flex: 1, color: colors.text, fontWeight: '600' },
  action: { color: colors.primary, fontWeight: '600' },
  disabled: { opacity: 0.4 },
  list: { paddingBottom: 24 },
  sectionTitle: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 18,
    marginBottom: 6,
    marginHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 16,
    marginVertical: 3,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowText: { flex: 1, marginHorizontal: 12 },
  name: { color: colors.text, fontSize: 15 },
  checked: { color: colors.muted, textDecorationLine: 'line-through' },
  measure: { color: colors.muted, fontSize: 13, marginTop: 2 },
});
