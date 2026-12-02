import 'package:material_ui/material_ui.dart';

import '../models/forecast.dart';
import '../utils/format.dart';
import '../utils/weather_codes.dart';

/// Горизонтальна стрічка погодинного прогнозу.
class HourlyStrip extends StatelessWidget {
  final List<HourlyForecast> hours;

  const HourlyStrip({super.key, required this.hours});

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return SizedBox(
      height: 124,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        itemCount: hours.length,
        separatorBuilder: (_, _) => const SizedBox(width: 8),
        itemBuilder: (context, i) {
          final h = hours[i];
          final isNight = h.time.hour < 6 || h.time.hour >= 21;
          final info = weatherInfo(h.weatherCode, isDay: !isNight);
          final rain = h.precipitationProbability ?? 0;
          return Container(
            width: 64,
            padding: const EdgeInsets.symmetric(vertical: 10),
            decoration: BoxDecoration(
              color: i == 0 ? scheme.primaryContainer : scheme.surfaceContainerHighest,
              borderRadius: BorderRadius.circular(16),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(i == 0 ? 'Зараз' : formatTime(h.time), style: const TextStyle(fontSize: 12)),
                Icon(info.icon, size: 26, color: scheme.primary),
                Text(
                  formatTemp(h.temperature),
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
                Text(
                  rain >= 10 ? '💧$rain%' : ' ',
                  style: TextStyle(fontSize: 11, color: scheme.primary),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
