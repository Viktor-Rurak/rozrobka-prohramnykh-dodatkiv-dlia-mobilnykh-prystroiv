import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import CategoriesScreen from '../screens/CategoriesScreen';
import CategoryMealsScreen from '../screens/CategoryMealsScreen';
import MealDetailsScreen from '../screens/MealDetailsScreen';
import SearchScreen from '../screens/SearchScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import ShoppingListScreen from '../screens/ShoppingListScreen';
import { selectUncheckedCount } from '../store/shoppingSlice';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const SearchStack = createNativeStackNavigator();
const FavoritesStack = createNativeStackNavigator();
const ShoppingStack = createNativeStackNavigator();

const stackOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.primary,
  headerTitleStyle: { color: colors.text },
  headerShadowVisible: false,
  headerBackTitle: 'Назад',
};

// Екран рецепта є в кожному стеку, щоб відкриватись поверх поточної вкладки
const detailsScreen = (Stack) => (
  <Stack.Screen
    name="MealDetails"
    component={MealDetailsScreen}
    options={({ route }) => ({ title: route.params.title })}
  />
);

// Вкладка "Рецепти": категорії → страви категорії → рецепт
function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={stackOptions}>
      <HomeStack.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Книга рецептів' }} />
      <HomeStack.Screen
        name="CategoryMeals"
        component={CategoryMealsScreen}
        options={({ route }) => ({ title: route.params.category })}
      />
      {detailsScreen(HomeStack)}
    </HomeStack.Navigator>
  );
}

function SearchStackScreen() {
  return (
    <SearchStack.Navigator screenOptions={stackOptions}>
      <SearchStack.Screen name="Search" component={SearchScreen} options={{ title: 'Пошук' }} />
      {detailsScreen(SearchStack)}
    </SearchStack.Navigator>
  );
}

function FavoritesStackScreen() {
  return (
    <FavoritesStack.Navigator screenOptions={stackOptions}>
      <FavoritesStack.Screen name="Favorites" component={FavoritesScreen} options={{ title: 'Обране' }} />
      {detailsScreen(FavoritesStack)}
    </FavoritesStack.Navigator>
  );
}

function ShoppingStackScreen() {
  return (
    <ShoppingStack.Navigator screenOptions={stackOptions}>
      <ShoppingStack.Screen name="Shopping" component={ShoppingListScreen} options={{ title: 'Список покупок' }} />
    </ShoppingStack.Navigator>
  );
}

const TAB_ICONS = {
  HomeTab: 'restaurant',
  SearchTab: 'search',
  FavoritesTab: 'heart',
  ShoppingTab: 'cart',
};

// Нижні вкладки; у кожній вкладці — свій стек екранів
export default function AppNavigator() {
  const shoppingCount = useSelector(selectUncheckedCount);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, // заголовки показують стеки всередині вкладок
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons
            name={focused ? TAB_ICONS[route.name] : `${TAB_ICONS[route.name]}-outline`}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStackScreen} options={{ title: 'Рецепти' }} />
      <Tab.Screen name="SearchTab" component={SearchStackScreen} options={{ title: 'Пошук' }} />
      <Tab.Screen name="FavoritesTab" component={FavoritesStackScreen} options={{ title: 'Обране' }} />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingStackScreen}
        options={{
          title: 'Покупки',
          tabBarBadge: shoppingCount > 0 ? shoppingCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.primary },
        }}
      />
    </Tab.Navigator>
  );
}
