import 'dart:math';

import 'package:material_ui/material_ui.dart';

import '../models/forecast.dart';
import '../utils/format.dart';
import '../utils/weather_codes.dart';

/// Прогноз на 7 днів зі смужкою діапазону температур
/// (смужка показує, де мінімум і максимум дня на тижневій шкалі).
class DailyList extends StatelessWidget {
  final List<DailyForecast> days;
  final DateTime today;

  const DailyList({super.key, required this.days, required this.today});

  @override
  Widget build(BuildContext context) {
    if (days.isEmpty) return const SizedBox.shrink();
    final weekMin = days.map((d) => d.minTemperature).reduce(min);
    final weekMax = days.map((d) => d.maxTemperature).reduce(max);
    final scheme = Theme.of(context).colorScheme;

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      elevation: 0,
      color: scheme.surfaceContainerHighest,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Column(
        children: [
          for (final day in days)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              child: Row(
                children: [
                  SizedBox(
                    width: 82,
                    child: Text(
                      formatDay(day.date, today),
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                  ),
                  Icon(weatherInfo(day.weatherCode).icon, color: scheme.primary, size: 22),
                  SizedBox(
                    width: 44,
                    child: Text(
                      (day.precipitationProbability ?? 0) >= 10
                          ? '${day.precipitationProbability}%'
                          : '',
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 12, color: scheme.primary),
                    ),
                  ),
                  SizedBox(
                    width: 36,
                    child: Text(
                      formatTemp(day.minTemperature),
                      textAlign: TextAlign.right,
                      style: TextStyle(color: scheme.outline),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: TemperatureBar(
                      min: day.minTemperature,
                      max: day.maxTemperature,
                      scaleMin: weekMin,
                      scaleMax: weekMax,
                    ),
                  ),
                  const SizedBox(width: 8),
                  SizedBox(
                    width: 36,
                    child: Text(
                      formatTemp(day.maxTemperature),
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

/// Смужка: сіра доріжка = діапазон тижня, кольорова частина = діапазон дня.
class TemperatureBar extends StatelessWidget {
  final double min;
  final double max;
  final double scaleMin;
  final double scaleMax;

  const TemperatureBar({
    super.key,
    required this.min,
    required this.max,
    required this.scaleMin,
    required this.scaleMax,
  });

  @override
  Widget build(BuildContext context) {
    final span = (scaleMax - scaleMin).abs() < 0.1 ? 1.0 : scaleMax - scaleMin;
    final start = ((min - scaleMin) / span).clamp(0.0, 1.0);
    final end = ((max - scaleMin) / span).clamp(0.0, 1.0);

    return LayoutBuilder(
      builder: (context, constraints) {
        final width = constraints.maxWidth;
        return Container(
          height: 6,
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.outlineVariant,
            borderRadius: BorderRadius.circular(3),
          ),
          child: Stack(
            children: [
              Positioned(
                left: width * start,
                width: (width * (end - start)).clamp(6.0, width),
                top: 0,
                bottom: 0,
                child: Container(
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [Color(0xFF4FACFE), Color(0xFFFFB347)],
                    ),
                    borderRadius: BorderRadius.circular(3),
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
