import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/city.dart';
import '../models/forecast.dart';

/// Помилка з повідомленням, яке можна показати користувачу.
class WeatherApiException implements Exception {
  final String message;
  const WeatherApiException(this.message);

  @override
  String toString() => message;
}

/// Мережевий шар: відкрите API Open-Meteo (https://open-meteo.com), ключ не потрібен.
class WeatherApi {
  static const _geocodingHost = 'geocoding-api.open-meteo.com';
  static const _forecastHost = 'api.open-meteo.com';
  static const _timeout = Duration(seconds: 12);

  final http.Client _client;

  WeatherApi({http.Client? client}) : _client = client ?? http.Client();

  /// Пошук міст за назвою (українською чи англійською).
  Future<List<City>> searchCities(String query) async {
    final uri = Uri.https(_geocodingHost, '/v1/search', {
      'name': query,
      'count': '15',
      'language': 'uk',
      'format': 'json',
    });
    final json = await _getJson(uri);
    final results = json['results'] as List<dynamic>?; // немає збігів -> поля results немає
    return (results ?? [])
        .map((e) => City.fromApi(e as Map<String, dynamic>))
        .toList();
  }

  /// Прогноз для міста: поточна погода, погодинний і на 7 днів.
  Future<Forecast> getForecast(City city, {required bool fahrenheit}) async {
    final uri = Uri.https(_forecastHost, '/v1/forecast', {
      'latitude': city.latitude.toString(),
      'longitude': city.longitude.toString(),
      'current':
          'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
      'hourly': 'temperature_2m,weather_code,precipitation_probability',
      'daily':
          'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
      'timezone': 'auto', // час повертається місцевий для міста
      'forecast_days': '7',
      'wind_speed_unit': 'ms',
      if (fahrenheit) 'temperature_unit': 'fahrenheit',
    });
    return Forecast.fromJson(await _getJson(uri), fahrenheit: fahrenheit);
  }

  Future<Map<String, dynamic>> _getJson(Uri uri) async {
    final http.Response response;
    try {
      response = await _client.get(uri).timeout(_timeout);
    } on TimeoutException {
      throw const WeatherApiException('Сервер не відповідає. Спробуйте ще раз.');
    } on http.ClientException {
      throw const WeatherApiException('Немає з\'єднання з інтернетом.');
    }
    if (response.statusCode != 200) {
      throw WeatherApiException('Помилка сервера (${response.statusCode}).');
    }
    // utf8.decode — щоб кирилиця в назвах міст не перетворилась на "кракозябри"
    return jsonDecode(utf8.decode(response.bodyBytes)) as Map<String, dynamic>;
  }
}
