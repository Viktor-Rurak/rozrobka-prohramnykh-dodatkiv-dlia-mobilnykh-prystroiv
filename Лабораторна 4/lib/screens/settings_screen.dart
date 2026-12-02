import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../providers/cities_provider.dart';
import '../providers/settings_provider.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final settings = context.watch<SettingsProvider>();
    final citiesCount = context.watch<CitiesProvider>().cities.length;
    final textTheme = Theme.of(context).textTheme;

    Widget header(String text) => Padding(
          padding: const EdgeInsets.fromLTRB(16, 20, 16, 8),
          child: Text(
            text,
            style: textTheme.labelLarge?.copyWith(color: Theme.of(context).colorScheme.primary),
          ),
        );

    return Scaffold(
      appBar: AppBar(title: const Text('Налаштування')),
      body: ListView(
        children: [
          header('Одиниці температури'),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: SegmentedButton<bool>(
              segments: const [
                ButtonSegment(value: false, label: Text('Цельсій, °C')),
                ButtonSegment(value: true, label: Text('Фаренгейт, °F')),
              ],
              selected: {settings.useFahrenheit},
              onSelectionChanged: (s) => settings.setUseFahrenheit(s.first),
            ),
          ),
          header('Тема'),
          RadioGroup<ThemeMode>(
            groupValue: settings.themeMode,
            onChanged: (mode) {
              if (mode != null) settings.setThemeMode(mode);
            },
            child: const Column(
              children: [
                RadioListTile(value: ThemeMode.system, title: Text('Як у системі')),
                RadioListTile(value: ThemeMode.light, title: Text('Світла')),
                RadioListTile(value: ThemeMode.dark, title: Text('Темна')),
              ],
            ),
          ),
          header('Про застосунок'),
          ListTile(
            leading: const Icon(Icons.location_city),
            title: const Text('Збережено міст'),
            trailing: Text('$citiesCount', style: textTheme.titleMedium),
          ),
          const ListTile(
            leading: Icon(Icons.cloud_outlined),
            title: Text('Джерело даних'),
            subtitle: Text('Open-Meteo — відкритий API погоди, без ключа'),
          ),
          const ListTile(
            leading: Icon(Icons.info_outline),
            title: Text('Лабораторна робота 4'),
            subtitle: Text('Застосунок погоди на Flutter'),
          ),
        ],
      ),
    );
  }
}
