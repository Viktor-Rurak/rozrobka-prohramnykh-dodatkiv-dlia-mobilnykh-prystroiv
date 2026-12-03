// Дані: місто, погода і запити до Open-Meteo (безкоштовне API, ключ не потрібен).
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

class City {
  final String name;
  final String region;
  final double lat;
  final double lon;

  City(this.name, this.region, this.lat, this.lon);

  // З відповіді пошуку Open-Meteo
  City.fromApi(Map<String, dynamic> j)
      : name = j['name'],
        region = [j['admin1'], j['country']].whereType<String>().join(', '),
        lat = (j['latitude'] as num).toDouble(),
        lon = (j['longitude'] as num).toDouble();

  // Для збереження в пам'яті телефону
  Map<String, dynamic> toJson() => {'name': name, 'region': region, 'lat': lat, 'lon': lon};
  City.fromJson(Map<String, dynamic> j)
      : name = j['name'],
        region = j['region'],
        lat = j['lat'],
        lon = j['lon'];
}

class Hour {
  final DateTime time;
  final double temp;
  final int code;
  Hour(this.time, this.temp, this.code);
}

class Day {
  final DateTime date;
  final double min;
  final double max;
  final int code;
  Day(this.date, this.min, this.max, this.code);
}

class Weather {
  final double temp;
  final double feelsLike;
  final int humidity;
  final double wind;
  final int code;
  final List<Hour> hours; // наступні 24 години
  final List<Day> days; // 7 днів

  Weather(this.temp, this.feelsLike, this.humidity, this.wind, this.code, this.hours, this.days);
}

// Пошук міст за назвою
Future<List<City>> searchCities(String query) async {
  final url = Uri.parse(
      'https://geocoding-api.open-meteo.com/v1/search?name=${Uri.encodeComponent(query)}&count=10&language=uk');
  final data = await _get(url);
  final results = data['results'] as List? ?? []; // якщо нічого не знайдено, поля results немає
  return results.map((j) => City.fromApi(j)).toList();
}

// Погода для міста: зараз, погодинно і на 7 днів
Future<Weather> loadWeather(City city) async {
  final url = Uri.parse('https://api.open-meteo.com/v1/forecast'
      '?latitude=${city.lat}&longitude=${city.lon}&timezone=auto&wind_speed_unit=ms'
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code'
      '&hourly=temperature_2m,weather_code'
      '&daily=weather_code,temperature_2m_min,temperature_2m_max');
  final d = await _get(url);
  final c = d['current'], h = d['hourly'], day = d['daily'];

  // API віддає масиви "стовпцями": time[i], temperature_2m[i]... Збираємо їх у рядки.
  final now = DateTime.parse(c['time']);
  final hours = <Hour>[
    for (var i = 0; i < h['time'].length; i++)
      Hour(DateTime.parse(h['time'][i]), (h['temperature_2m'][i] as num).toDouble(), h['weather_code'][i]),
  ].where((x) => x.time.isAfter(now.subtract(const Duration(hours: 1)))).take(24).toList();

  final days = <Day>[
    for (var i = 0; i < day['time'].length; i++)
      Day(DateTime.parse(day['time'][i]), (day['temperature_2m_min'][i] as num).toDouble(),
          (day['temperature_2m_max'][i] as num).toDouble(), day['weather_code'][i]),
  ];

  return Weather((c['temperature_2m'] as num).toDouble(), (c['apparent_temperature'] as num).toDouble(),
      c['relative_humidity_2m'], (c['wind_speed_10m'] as num).toDouble(), c['weather_code'], hours, days);
}

Future<Map<String, dynamic>> _get(Uri url) async {
  final response = await http.get(url);
  if (response.statusCode != 200) throw Exception('Помилка сервера ${response.statusCode}');
  return jsonDecode(utf8.decode(response.bodyBytes)); // utf8 — щоб кирилиця читалась правильно
}

// Код погоди (стандарт WMO) -> опис українською
String describe(int code) {
  if (code == 0) return 'Ясно';
  if (code <= 2) return 'Мінлива хмарність';
  if (code == 3) return 'Хмарно';
  if (code <= 48) return 'Туман';
  if (code <= 57) return 'Мряка';
  if (code <= 67) return 'Дощ';
  if (code <= 77) return 'Сніг';
  if (code <= 82) return 'Злива';
  if (code <= 86) return 'Снігопад';
  return 'Гроза';
}

// Код погоди -> іконка
IconData iconFor(int code) {
  if (code == 0) return Icons.wb_sunny_outlined;
  if (code <= 3) return Icons.cloud_outlined;
  if (code <= 48) return Icons.foggy;
  if (code <= 67 || (code >= 80 && code <= 82)) return Icons.water_drop_outlined;
  if (code <= 86) return Icons.ac_unit;
  return Icons.thunderstorm_outlined;
}

// 21.6 -> "22°"
String deg(double t) => '${t.round()}°';
