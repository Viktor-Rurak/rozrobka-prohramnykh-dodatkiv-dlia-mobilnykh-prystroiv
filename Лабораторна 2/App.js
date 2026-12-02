import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';
import SearchScreen from './screens/SearchScreen';
import MovieDetailsScreen from './screens/MovieDetailsScreen';
import { colors } from './theme';

const Stack = createNativeStackNavigator();

// Тема навігації: темний фон і жовтий акцент
const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.card,
    text: colors.text,
    border: colors.border,
  },
};

export default function App() {
  return (
    <NavigationContainer theme={theme}>
      <StatusBar barStyle="light-content" />
      <Stack.Navigator initialRouteName="Search">
        <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Пошук фільмів' }} />
        <Stack.Screen
          name="Details"
          component={MovieDetailsScreen}
          options={({ route }) => ({ title: route.params.title, headerBackTitle: 'Назад' })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
