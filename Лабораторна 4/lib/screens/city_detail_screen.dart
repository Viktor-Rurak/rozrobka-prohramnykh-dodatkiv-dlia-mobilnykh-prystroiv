import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../models/city.dart';
import '../models/forecast.dart';
import '../providers/cities_provider.dart';
import '../providers/settings_provider.dart';
import '../utils/format.dart';
import '../utils/weather_codes.dart';
import '../widgets/daily_list.dart';
import '../widgets/detail_tile.dart';
import '../widgets/hourly_strip.dart';
import '../widgets/state_view.dart';

/// Детальний прогноз для одного міста.
class CityDetailScreen extends StatefulWidget {
  final City city;

  const CityDetailScreen({super.key, required this.city});

  @override
  State<CityDetailScreen> createState() => _CityDetailScreenState();
}

class _CityDetailScreenState extends State<CityDetailScreen> {
  @override
  void initState() {
    super.initState();
    // Після першого кадру: якщо прогнозу немає або він застарів — завантажити
    WidgetsBinding.instance.addPostFrameCallback(
      (_) => context.read<CitiesProvider>().loadForecast(widget.city),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<CitiesProvider>();
    final forecast = provider.forecastFor(widget.city);
    final error = provider.errorFor(widget.city);

    if (forecast == null) {
      return Scaffold(
        appBar: AppBar(title: Text(widget.city.name)),
        body: error != null
            ? StateView(
                icon: Icons.cloud_off,
                message: error,
                actionLabel: 'Повторити',
                onAction: () => provider.loadForecast(widget.city, force: true),
              )
            : const Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      body: RefreshIndicator(
        onRefresh: () => provider.loadForecast(widget.city, force: true),
        child: CustomScrollView(
          slivers: [
            _Header(city: widget.city, forecast: forecast),
            SliverToBoxAdapter(child: _Body(forecast: forecast)),
          ],
        ),
      ),
    );
  }
}

/// Верхня частина: градієнт за погодою, велика температура. Згортається при прокрутці.
class _Header extends StatelessWidget {
  final City city;
  final Forecast forecast;

  const _Header({required this.city, required this.forecast});

  @override
  Widget build(BuildContext context) {
    final current = forecast.current;
    final info = weatherInfo(current.weatherCode, isDay: current.isDay);
    final today = forecast.today;

    return SliverAppBar(
      expandedHeight: 300,
      pinned: true,
      foregroundColor: Colors.white,
      backgroundColor: info.gradient.first,
      title: Text(city.name),
      flexibleSpace: FlexibleSpaceBar(
        background: DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: info.gradient,
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
            ),
          ),
          child: SafeArea(
            child: Padding(
              padding: const EdgeInsets.only(top: 56, bottom: 20),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    city.subtitle,
                    style: const TextStyle(color: Colors.white70),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(info.icon, color: Colors.white, size: 56),
                      const SizedBox(width: 12),
                      Text(
                        formatTemp(current.temperature),
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 80,
                          fontWeight: FontWeight.w200,
                        ),
                      ),
                    ],
                  ),
                  Text(
                    info.description,
                    style: const TextStyle(color: Colors.white, fontSize: 20),
                  ),
                  if (today != null)
                    Text(
                      'Макс. ${formatTemp(today.maxTemperature)}  ·  Мін. ${formatTemp(today.minTemperature)}',
                      style: const TextStyle(color: Colors.white70, fontSize: 15),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _Body extends StatelessWidget {
  final Forecast forecast;

  const _Body({required this.forecast});

  @override
  Widget build(BuildContext context) {
    final current = forecast.current;
    final today = forecast.today;
    final unit = context.watch<SettingsProvider>().useFahrenheit ? '°F' : '°C';
    final textTheme = Theme.of(context).textTheme;

    Widget sectionTitle(String text) => Padding(
          padding: const EdgeInsets.fromLTRB(16, 24, 16, 10),
          child: Text(text, style: textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
        );

    return Padding(
      padding: const EdgeInsets.only(bottom: 32),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          sectionTitle('Погодинний прогноз'),
          HourlyStrip(hours: forecast.next24Hours),
          sectionTitle('Прогноз на 7 днів'),
          DailyList(days: forecast.daily, today: current.time),
          sectionTitle('Подробиці'),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 10,
              crossAxisSpacing: 10,
              childAspectRatio: 1.9,
              children: [
                DetailTile(
                  icon: Icons.thermostat,
                  label: 'Відчувається як',
                  value: formatTemp(current.apparentTemperature),
                ),
                DetailTile(
                  icon: Icons.water_drop_outlined,
                  label: 'Вологість',
                  value: '${current.humidity}%',
                ),
                DetailTile(
                  icon: Icons.air,
                  label: 'Вітер',
                  value: '${current.windSpeed.toStringAsFixed(1)} м/с',
                ),
                DetailTile(
                  icon: Icons.umbrella_outlined,
                  label: 'Ймовірність опадів',
                  value: '${today?.precipitationProbability ?? 0}%',
                ),
                if (today != null) ...[
                  DetailTile(
                    icon: Icons.wb_twilight,
                    label: 'Схід сонця',
                    value: formatTime(today.sunrise),
                  ),
                  DetailTile(
                    icon: Icons.nights_stay_outlined,
                    label: 'Захід сонця',
                    value: formatTime(today.sunset),
                  ),
                ],
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 20, 16, 0),
            child: Text(
              'Місцевий час: ${formatDate(current.time)}, ${formatTime(current.time)} · '
              'Температура в $unit · Дані: Open-Meteo',
              style: textTheme.bodySmall?.copyWith(color: Theme.of(context).colorScheme.outline),
            ),
          ),
        ],
      ),
    );
  }
}
