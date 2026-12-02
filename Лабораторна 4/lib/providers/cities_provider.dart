import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/city.dart';
import '../models/forecast.dart';
import '../services/weather_api.dart';

/// Збережені міста та їхні прогнози.
/// ChangeNotifier: коли дані змінюються, викликаємо notifyListeners(),
/// і всі віджети, що слухають провайдер, перебудовуються.
class CitiesProvider extends ChangeNotifier {
  static const _storageKey = 'savedCities';
  static const _cacheTtl = Duration(minutes: 10);

  /// Місто за замовчуванням при першому запуску.
  static const defaultCity = City(
    id: 710719,
    name: 'Чернівці',
    region: 'Чернівецька область',
    country: 'Україна',
    countryCode: 'UA',
    latitude: 48.29045,
    longitude: 25.93241,
  );

  final WeatherApi _api;
  CitiesProvider(this._api);

  final List<City> _cities = [];
  final Map<int, Forecast> _forecasts = {};
  final Map<int, String> _errors = {};
  final Set<int> _loading = {};
  bool _useFahrenheit = false;
  bool _loaded = false;

  List<City> get cities => List.unmodifiable(_cities);
  bool get isLoaded => _loaded;
  Forecast? forecastFor(City city) => _forecasts[city.id];
  String? errorFor(City city) => _errors[city.id];
  bool isLoading(City city) => _loading.contains(city.id);
  bool contains(City city) => _cities.contains(city);

  /// Читає список міст із пам'яті телефону.
  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getString(_storageKey);
    _cities.clear();
    if (saved == null) {
      _cities.add(defaultCity); // перший запуск
    } else {
      final list = jsonDecode(saved) as List<dynamic>;
      _cities.addAll(list.map((e) => City.fromJson(e as Map<String, dynamic>)));
    }
    _loaded = true;
    notifyListeners();
    await refreshAll();
  }

  /// Викликається, коли змінилось налаштування °C/°F (див. ChangeNotifierProxyProvider у main.dart).
  void updateUnit(bool useFahrenheit) {
    if (useFahrenheit == _useFahrenheit) return;
    _useFahrenheit = useFahrenheit;
    _forecasts.clear(); // старі прогнози в інших одиницях
    if (_loaded) refreshAll();
  }

  /// Завантажує прогноз; якщо свіжий (до 10 хв) уже є — нового запиту не робить.
  Future<void> loadForecast(City city, {bool force = false}) async {
    final cached = _forecasts[city.id];
    final isFresh = cached != null &&
        cached.fahrenheit == _useFahrenheit &&
        DateTime.now().difference(cached.fetchedAt) < _cacheTtl;
    if ((!force && isFresh) || _loading.contains(city.id)) return;

    _loading.add(city.id);
    _errors.remove(city.id);
    notifyListeners();
    try {
      final unit = _useFahrenheit;
      final forecast = await _api.getForecast(city, fahrenheit: unit);
      if (unit == _useFahrenheit) _forecasts[city.id] = forecast;
    } on WeatherApiException catch (e) {
      _errors[city.id] = e.message;
    } catch (_) {
      _errors[city.id] = 'Не вдалося отримати прогноз.';
    } finally {
      _loading.remove(city.id);
      notifyListeners();
    }
  }

  Future<void> refreshAll({bool force = false}) =>
      Future.wait(_cities.map((c) => loadForecast(c, force: force)));

  Future<void> addCity(City city) async {
    if (_cities.contains(city)) return;
    _cities.add(city);
    notifyListeners();
    await _save();
    await loadForecast(city);
  }

  /// Повертає позицію видаленого міста — щоб кнопка "Скасувати" повернула його на місце.
  Future<int> removeCity(City city) async {
    final index = _cities.indexOf(city);
    if (index == -1) return -1;
    _cities.removeAt(index);
    notifyListeners();
    await _save();
    return index;
  }

  Future<void> insertCity(int index, City city) async {
    if (_cities.contains(city)) return;
    _cities.insert(index.clamp(0, _cities.length), city);
    notifyListeners();
    await _save();
    await loadForecast(city);
  }

  Future<void> reorder(int oldIndex, int newIndex) async {
    // onReorderItem уже передає newIndex з урахуванням вилученого елемента
    final city = _cities.removeAt(oldIndex);
    _cities.insert(newIndex, city);
    notifyListeners();
    await _save();
  }

  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_storageKey, jsonEncode(_cities.map((c) => c.toJson()).toList()));
  }
}
