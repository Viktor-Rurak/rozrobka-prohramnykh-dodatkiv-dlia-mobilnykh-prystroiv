// Екрани: список міст, пошук міста, прогноз для міста.
import 'dart:convert';

import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'weather.dart';

void main() => runApp(MaterialApp(
      title: 'Погода',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: const Color(0xFF3D6A92)),
      darkTheme: ThemeData(colorSchemeSeed: const Color(0xFF3D6A92), brightness: Brightness.dark),
      home: const CitiesScreen(),
    ));

// ───────────── Екран 1: збережені міста ─────────────

class CitiesScreen extends StatefulWidget {
  const CitiesScreen({super.key});

  @override
  State<CitiesScreen> createState() => _CitiesScreenState();
}

class _CitiesScreenState extends State<CitiesScreen> {
  List<City> cities = [];
  Map<String, Weather> weather = {}; // погода за назвою міста

  @override
  void initState() {
    super.initState();
    loadCities();
  }

  // Читаємо міста з пам'яті телефону (перший запуск — Чернівці)
  Future<void> loadCities() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getString('cities');
    setState(() {
      cities = saved == null
          ? [City('Чернівці', 'Чернівецька область, Україна', 48.29, 25.93)]
          : (jsonDecode(saved) as List).map((j) => City.fromJson(j)).toList();
    });
    await refresh();
  }

  Future<void> saveCities() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('cities', jsonEncode(cities.map((c) => c.toJson()).toList()));
  }

  // Завантажуємо погоду для всіх міст одночасно
  Future<void> refresh() async {
    await Future.wait(cities.map((city) async {
      try {
        final w = await loadWeather(city);
        setState(() => weather[city.name] = w);
      } catch (_) {
        // немає інтернету — місто просто залишиться без температури
      }
    }));
  }

  Future<void> addCity() async {
    // Екран пошуку повертає вибране місто через Navigator.pop(city)
    final city = await Navigator.push<City>(
        context, MaterialPageRoute(builder: (_) => const SearchScreen()));
    if (city == null || cities.any((c) => c.name == city.name)) return;
    setState(() => cities.add(city));
    saveCities();
    refresh();
  }

  void removeCity(City city) {
    setState(() => cities.remove(city));
    saveCities();
  }

  @override
  Widget build(BuildContext context) {
    final muted = Theme.of(context).colorScheme.onSurfaceVariant;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Погода'),
        actions: [IconButton(icon: const Icon(Icons.add), tooltip: 'Додати місто', onPressed: addCity)],
      ),
      body: RefreshIndicator(
        onRefresh: refresh, // потягнути вниз — оновити
        child: ListView(
          children: [
            for (final city in cities)
              Dismissible(
                key: ValueKey(city.name),
                direction: DismissDirection.endToStart, // свайп вліво — видалити
                onDismissed: (_) => removeCity(city),
                background: Container(
                  color: Theme.of(context).colorScheme.errorContainer,
                  alignment: Alignment.centerRight,
                  padding: const EdgeInsets.only(right: 24),
                  child: const Icon(Icons.delete_outline),
                ),
                child: ListTile(
                  contentPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
                  title: Text(city.name, style: const TextStyle(fontSize: 18)),
                  subtitle: Text(weather[city.name] == null
                      ? city.region
                      : describe(weather[city.name]!.code)),
                  trailing: Text(
                    weather[city.name] == null ? '…' : deg(weather[city.name]!.temp),
                    style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w300),
                  ),
                  onTap: weather[city.name] == null
                      ? null
                      : () => Navigator.push(
                          context,
                          MaterialPageRoute(
                              builder: (_) => ForecastScreen(city: city, weather: weather[city.name]!))),
                ),
              ),
            if (cities.isEmpty)
              Padding(
                padding: const EdgeInsets.all(48),
                child: Text('Додайте місто кнопкою + угорі',
                    textAlign: TextAlign.center, style: TextStyle(color: muted)),
              ),
          ],
        ),
      ),
    );
  }
}

// ───────────── Екран 2: пошук міста ─────────────

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  List<City> results = [];
  String message = 'Введіть назву міста';

  String query = '';

  Future<void> search(String text) async {
    query = text.trim();
    if (query.length < 2) return;
    try {
      final found = await searchCities(text.trim());
      if (text.trim() != query) return; // поки чекали, користувач надрукував інше — відповідь застаріла
      setState(() {
        results = found;
        message = found.isEmpty ? 'Нічого не знайдено' : '';
      });
    } catch (_) {
      setState(() => message = 'Немає з\'єднання з інтернетом');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: TextField(
          autofocus: true,
          decoration: const InputDecoration(hintText: 'Київ, Львів, London…', border: InputBorder.none),
          onSubmitted: search, // пошук по Enter
          onChanged: search, // і під час введення
        ),
      ),
      body: results.isEmpty
          ? Center(child: Text(message))
          : ListView(
              children: [
                for (final city in results)
                  ListTile(
                    title: Text(city.name),
                    subtitle: Text(city.region),
                    onTap: () => Navigator.pop(context, city), // повертаємо місто на екран 1
                  ),
              ],
            ),
    );
  }
}

// ───────────── Екран 3: прогноз для міста ─────────────

class ForecastScreen extends StatelessWidget {
  final City city;
  final Weather weather;

  const ForecastScreen({super.key, required this.city, required this.weather});

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final muted = TextStyle(color: colors.onSurfaceVariant);
    const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

    // Найнижча і найвища температура тижня — для смужок діапазону
    final weekMin = weather.days.map((d) => d.min).reduce((a, b) => a < b ? a : b);
    final weekMax = weather.days.map((d) => d.max).reduce((a, b) => a > b ? a : b);

    return Scaffold(
      appBar: AppBar(title: Text(city.name)),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          // Зараз
          Text(deg(weather.temp), style: const TextStyle(fontSize: 96, fontWeight: FontWeight.w200, height: 1)),
          const SizedBox(height: 8),
          Text(describe(weather.code), style: const TextStyle(fontSize: 20)),
          const SizedBox(height: 4),
          Text(
            'Відчувається як ${deg(weather.feelsLike)}\n'
            'Вологість ${weather.humidity}% · вітер ${weather.wind.toStringAsFixed(1)} м/с',
            style: muted,
          ),
          const SizedBox(height: 32),

          // Погодинно: горизонтальна стрічка
          SizedBox(
            height: 88,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                for (final h in weather.hours)
                  SizedBox(
                    width: 56,
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('${h.time.hour}:00', style: muted),
                        Icon(iconFor(h.code), size: 20),
                        Text(deg(h.temp)),
                      ],
                    ),
                  ),
              ],
            ),
          ),
          const Divider(height: 48),

          // 7 днів: день, іконка, мінімум, смужка діапазону, максимум
          for (final d in weather.days)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(
                children: [
                  SizedBox(width: 40, child: Text(weekdays[d.date.weekday - 1])),
                  Icon(iconFor(d.code), size: 20),
                  SizedBox(width: 48, child: Text(deg(d.min), textAlign: TextAlign.right, style: muted)),
                  const SizedBox(width: 12),
                  Expanded(child: rangeBar(d, weekMin, weekMax, colors)),
                  const SizedBox(width: 12),
                  SizedBox(width: 36, child: Text(deg(d.max))),
                ],
              ),
            ),
        ],
      ),
    );
  }

  // Смужка: сіра доріжка — діапазон тижня, кольорова частина — діапазон цього дня
  Widget rangeBar(Day d, double weekMin, double weekMax, ColorScheme colors) {
    final span = (weekMax - weekMin) == 0 ? 1 : weekMax - weekMin;
    final start = ((d.min - weekMin) / span * 100).round();
    final width = ((d.max - d.min) / span * 100).round().clamp(4, 100);
    return Container(
      height: 4,
      decoration: BoxDecoration(color: colors.surfaceContainerHighest, borderRadius: BorderRadius.circular(2)),
      child: Row(children: [
        Spacer(flex: start == 0 ? 1 : start),
        Expanded(
            flex: width,
            child: Container(
                decoration: BoxDecoration(color: colors.primary, borderRadius: BorderRadius.circular(2)))),
        Spacer(flex: (100 - start - width).clamp(1, 100)),
      ]),
    );
  }
}
