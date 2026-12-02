import 'package:material_ui/material_ui.dart';

/// Опис погоди для коду WMO, який повертає Open-Meteo.
class WeatherInfo {
  final String description;
  final IconData icon;
  final List<Color> gradient;

  const WeatherInfo(this.description, this.icon, this.gradient);
}

const _sunny = [Color(0xFF4FACFE), Color(0xFF00C6FB)];
const _night = [Color(0xFF141E30), Color(0xFF243B55)];
const _cloudy = [Color(0xFF757F9A), Color(0xFFA7B1C2)];
const _rain = [Color(0xFF3A6073), Color(0xFF5C8AA3)];
const _snow = [Color(0xFF83A4D4), Color(0xFFB6C9E8)];
const _storm = [Color(0xFF232526), Color(0xFF52575D)];
const _fog = [Color(0xFF8E9EAB), Color(0xFFBCC6CC)];

/// Таблиця кодів: https://open-meteo.com/en/docs (розділ "WMO Weather interpretation codes").
WeatherInfo weatherInfo(int code, {bool isDay = true}) {
  switch (code) {
    case 0:
      return isDay
          ? const WeatherInfo('Ясно', Icons.wb_sunny, _sunny)
          : const WeatherInfo('Ясно', Icons.nightlight_round, _night);
    case 1:
      return isDay
          ? const WeatherInfo('Переважно ясно', Icons.wb_sunny_outlined, _sunny)
          : const WeatherInfo('Переважно ясно', Icons.nightlight_outlined, _night);
    case 2:
      return isDay
          ? const WeatherInfo('Мінлива хмарність', Icons.wb_cloudy_outlined, _cloudy)
          : const WeatherInfo('Мінлива хмарність', Icons.wb_cloudy_outlined, _night);
    case 3:
      return const WeatherInfo('Хмарно', Icons.cloud, _cloudy);
    case 45:
    case 48:
      return const WeatherInfo('Туман', Icons.foggy, _fog);
    case 51:
    case 53:
    case 55:
      return const WeatherInfo('Мряка', Icons.grain, _rain);
    case 56:
    case 57:
      return const WeatherInfo('Крижана мряка', Icons.grain, _snow);
    case 61:
      return const WeatherInfo('Невеликий дощ', Icons.water_drop_outlined, _rain);
    case 63:
      return const WeatherInfo('Дощ', Icons.water_drop, _rain);
    case 65:
      return const WeatherInfo('Сильний дощ', Icons.umbrella, _rain);
    case 66:
    case 67:
      return const WeatherInfo('Крижаний дощ', Icons.ac_unit, _snow);
    case 71:
      return const WeatherInfo('Невеликий сніг', Icons.ac_unit, _snow);
    case 73:
      return const WeatherInfo('Сніг', Icons.ac_unit, _snow);
    case 75:
      return const WeatherInfo('Сильний сніг', Icons.ac_unit, _snow);
    case 77:
      return const WeatherInfo('Снігова крупа', Icons.grain, _snow);
    case 80:
    case 81:
      return const WeatherInfo('Злива', Icons.umbrella, _rain);
    case 82:
      return const WeatherInfo('Сильна злива', Icons.umbrella, _storm);
    case 85:
    case 86:
      return const WeatherInfo('Снігопад', Icons.ac_unit, _snow);
    case 95:
      return const WeatherInfo('Гроза', Icons.thunderstorm, _storm);
    case 96:
    case 99:
      return const WeatherInfo('Гроза з градом', Icons.thunderstorm, _storm);
    default:
      return const WeatherInfo('Невідомо', Icons.help_outline, _cloudy);
  }
}
