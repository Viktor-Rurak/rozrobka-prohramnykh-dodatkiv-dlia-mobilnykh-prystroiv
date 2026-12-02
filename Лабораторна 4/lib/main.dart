import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'providers/cities_provider.dart';
import 'providers/settings_provider.dart';
import 'screens/home_shell.dart';
import 'services/weather_api.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final settings = SettingsProvider();
  await settings.load(); // щоб тема й одиниці були правильні вже на першому кадрі
  runApp(WeatherApp(settings: settings, api: WeatherApi()));
}

class WeatherApp extends StatelessWidget {
  final SettingsProvider settings;
  final WeatherApi api;

  const WeatherApp({super.key, required this.settings, required this.api});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        Provider<WeatherApi>.value(value: api),
        ChangeNotifierProvider<SettingsProvider>.value(value: settings),
        // CitiesProvider залежить від налаштувань: коли змінюється °C/°F,
        // викликається update і прогнози перезавантажуються в нових одиницях.
        ChangeNotifierProxyProvider<SettingsProvider, CitiesProvider>(
          create: (_) => CitiesProvider(api)
            ..updateUnit(settings.useFahrenheit)
            ..load(),
          update: (_, settings, cities) => cities!..updateUnit(settings.useFahrenheit),
        ),
      ],
      child: Consumer<SettingsProvider>(
        builder: (context, settings, _) => MaterialApp(
          title: 'Погода',
          debugShowCheckedModeBanner: false,
          themeMode: settings.themeMode,
          theme: ThemeData(
            colorSchemeSeed: const Color(0xFF2F80ED),
            brightness: Brightness.light,
          ),
          darkTheme: ThemeData(
            colorSchemeSeed: const Color(0xFF2F80ED),
            brightness: Brightness.dark,
          ),
          home: const HomeShell(),
        ),
      ),
    );
  }
}
