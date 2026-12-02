import 'package:material_ui/material_ui.dart';

import '../models/city.dart';
import '../models/forecast.dart';
import '../utils/format.dart';
import '../utils/weather_codes.dart';

/// Картка міста на головному екрані. Фон-градієнт залежить від погоди.
class CityCard extends StatelessWidget {
  final City city;
  final Forecast? forecast;
  final bool loading;
  final String? error;
  final VoidCallback onTap;

  const CityCard({
    super.key,
    required this.city,
    required this.forecast,
    required this.loading,
    required this.error,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final f = forecast;
    final info = f == null
        ? weatherInfo(-1)
        : weatherInfo(f.current.weatherCode, isDay: f.current.isDay);
    final textTheme = Theme.of(context).textTheme;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: Material(
        borderRadius: BorderRadius.circular(20),
        clipBehavior: Clip.antiAlias,
        child: Ink(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: info.gradient,
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
          ),
          child: InkWell(
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: DefaultTextStyle(
                style: const TextStyle(color: Colors.white),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${city.flag}  ${city.name}',
                            style: textTheme.titleLarge
                                ?.copyWith(color: Colors.white, fontWeight: FontWeight.w700),
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 2),
                          Text(
                            city.subtitle,
                            style: const TextStyle(color: Colors.white70, fontSize: 13),
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 14),
                          Text(_statusText(f, info), style: const TextStyle(fontSize: 15)),
                        ],
                      ),
                    ),
                    const SizedBox(width: 12),
                    _buildTrailing(f, info),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  String _statusText(Forecast? f, WeatherInfo info) {
    if (f != null) {
      final today = f.today;
      final range = today == null
          ? ''
          : '  ·  ${formatTemp(today.maxTemperature)} / ${formatTemp(today.minTemperature)}';
      return '${info.description}$range';
    }
    if (error != null) return error!;
    return 'Завантаження…';
  }

  Widget _buildTrailing(Forecast? f, WeatherInfo info) {
    if (f == null) {
      return loading
          ? const SizedBox(
              width: 28,
              height: 28,
              child: CircularProgressIndicator(strokeWidth: 3, color: Colors.white),
            )
          : const Icon(Icons.cloud_off, color: Colors.white, size: 32);
    }
    return Column(
      children: [
        Icon(info.icon, color: Colors.white, size: 34),
        const SizedBox(height: 4),
        Text(
          formatTemp(f.current.temperature),
          style: const TextStyle(fontSize: 34, fontWeight: FontWeight.w300, color: Colors.white),
        ),
      ],
    );
  }
}
