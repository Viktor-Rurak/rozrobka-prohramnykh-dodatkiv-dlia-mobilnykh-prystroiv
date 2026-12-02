import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:weather_app/main.dart';
import 'package:weather_app/models/city.dart';
import 'package:weather_app/models/forecast.dart';
import 'package:weather_app/providers/cities_provider.dart';
import 'package:weather_app/providers/settings_provider.dart';
import 'package:weather_app/services/weather_api.dart';
import 'package:weather_app/utils/format.dart';
import 'package:weather_app/utils/weather_codes.dart';

/// Мінімальна відповідь Open-Meteo у тому ж форматі, що й справжня.
Map<String, dynamic> sampleForecastJson({double temp = -3.4}) => {
      'current': {
        'time': '2026-12-03T10:15',
        'temperature_2m': temp,
        'apparent_temperature': -7.0,
        'relative_humidity_2m': 85,
        'weather_code': 71,
        'wind_speed_10m': 3.2,
        'is_day': 1,
      },
      'hourly': {
        'time': [for (var h = 0; h < 48; h++) '2026-12-0${3 + h ~/ 24}T${(h % 24).toString().padLeft(2, '0')}:00'],
        'temperature_2m': [for (var h = 0; h < 48; h++) h.toDouble()],
        'weather_code': [for (var h = 0; h < 48; h++) 3],
        'precipitation_probability': [for (var h = 0; h < 48; h++) h % 100],
      },
      'daily': {
        'time': ['2026-12-03', '2026-12-04'],
        'weather_code': [71, 0],
        'temperature_2m_max': [-1.0, 2.5],
        'temperature_2m_min': [-6.0, -4.0],
        'precipitation_probability_max': [80, null],
        'sunrise': ['2026-12-03T07:35', '2026-12-04T07:36'],
        'sunset': ['2026-12-03T16:15', '2026-12-04T16:15'],
      },
    };

/// Підробне API: без мережі, рахує запити.
class FakeWeatherApi extends WeatherApi {
  int forecastCalls = 0;
  bool? lastFahrenheit;

  @override
  Future<List<City>> searchCities(String query) async => [CitiesProvider.defaultCity];

  @override
  Future<Forecast> getForecast(City city, {required bool fahrenheit}) async {
    forecastCalls++;
    lastFahrenheit = fahrenheit;
    return Forecast.fromJson(sampleForecastJson(temp: fahrenheit ? 25.9 : -3.4),
        fahrenheit: fahrenheit);
  }
}

const kyiv = City(
  id: 703448,
  name: 'Київ',
  region: 'Київ',
  country: 'Україна',
  countryCode: 'UA',
  latitude: 50.45,
  longitude: 30.52,
);

void main() {
  group('Моделі', () {
    test('Forecast.fromJson розбирає поточну погоду, години й дні', () {
      final f = Forecast.fromJson(sampleForecastJson(), fahrenheit: false);
      expect(f.current.temperature, -3.4);
      expect(f.current.humidity, 85);
      expect(f.current.isDay, isTrue);
      expect(f.hourly, hasLength(48));
      expect(f.daily, hasLength(2));
      expect(f.daily[1].precipitationProbability, isNull);
      expect(f.today!.sunset, DateTime(2026, 12, 3, 16, 15));
    });

    test('next24Hours починається з поточної години', () {
      final f = Forecast.fromJson(sampleForecastJson(), fahrenheit: false);
      final hours = f.next24Hours;
      expect(hours, hasLength(24));
      expect(hours.first.time, DateTime(2026, 12, 3, 10));
    });

    test('City: JSON туди-назад, прапор і підпис', () {
      final copy = City.fromJson(kyiv.toJson());
      expect(copy, kyiv);
      expect(copy.flag, '🇺🇦');
      expect(copy.subtitle, 'Київ, Україна');
    });
  });

  group('Форматування і коди погоди', () {
    test('температура і час', () {
      expect(formatTemp(21.6), '22°');
      expect(formatTemp(-0.4), '0°');
      expect(formatTime(DateTime(2026, 1, 1, 7, 5)), '07:05');
    });

    test('назви днів', () {
      final today = DateTime(2026, 12, 3); // четвер
      expect(formatDay(today, today), 'Сьогодні');
      expect(formatDay(DateTime(2026, 12, 4), today), 'Завтра');
      expect(formatDay(DateTime(2026, 12, 5), today), 'Сб');
    });

    test('коди WMO', () {
      expect(weatherInfo(0).description, 'Ясно');
      expect(weatherInfo(0, isDay: false).icon, Icons.nightlight_round);
      expect(weatherInfo(95).description, 'Гроза');
      expect(weatherInfo(12345).description, 'Невідомо');
    });
  });

  group('CitiesProvider', () {
    setUp(() => SharedPreferences.setMockInitialValues({}));

    test('перший запуск додає Чернівці й завантажує прогноз', () async {
      final api = FakeWeatherApi();
      final provider = CitiesProvider(api);
      await provider.load();
      expect(provider.cities, [CitiesProvider.defaultCity]);
      expect(provider.forecastFor(CitiesProvider.defaultCity), isNotNull);
      expect(api.forecastCalls, 1);
    });

    test('свіжий прогноз береться з кешу, force — перезавантажує', () async {
      final api = FakeWeatherApi();
      final provider = CitiesProvider(api);
      await provider.load();
      await provider.loadForecast(CitiesProvider.defaultCity);
      expect(api.forecastCalls, 1);
      await provider.loadForecast(CitiesProvider.defaultCity, force: true);
      expect(api.forecastCalls, 2);
    });

    test('додавання, видалення зі скасуванням, порядок і збереження', () async {
      final provider = CitiesProvider(FakeWeatherApi());
      await provider.load();
      await provider.addCity(kyiv);
      await provider.addCity(kyiv); // дубль ігнорується
      expect(provider.cities.map((c) => c.name), ['Чернівці', 'Київ']);

      await provider.reorder(1, 0);
      expect(provider.cities.first, kyiv);

      final index = await provider.removeCity(kyiv);
      expect(provider.cities, [CitiesProvider.defaultCity]);
      await provider.insertCity(index, kyiv);
      expect(provider.cities.first, kyiv);

      // новий провайдер читає той самий список із пам'яті
      final reloaded = CitiesProvider(FakeWeatherApi());
      await reloaded.load();
      expect(reloaded.cities.map((c) => c.name), ['Київ', 'Чернівці']);
    });

    test('зміна °C/°F перезавантажує прогнози в нових одиницях', () async {
      final api = FakeWeatherApi();
      final provider = CitiesProvider(api);
      await provider.load();
      provider.updateUnit(true);
      await provider.refreshAll();
      expect(api.lastFahrenheit, isTrue);
      expect(provider.forecastFor(CitiesProvider.defaultCity)!.fahrenheit, isTrue);
    });
  });

  testWidgets('Головний екран показує картку міста і відкриває прогноз', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final settings = SettingsProvider();
    await settings.load();
    await tester.pumpWidget(WeatherApp(settings: settings, api: FakeWeatherApi()));
    await tester.pumpAndSettle();

    expect(find.text('Погода'), findsOneWidget);
    expect(find.textContaining('Чернівці'), findsOneWidget);
    expect(find.text('-3°'), findsOneWidget);
    expect(find.textContaining('Невеликий сніг'), findsOneWidget);

    await tester.tap(find.textContaining('Чернівці'));
    await tester.pumpAndSettle();
    expect(find.text('Погодинний прогноз'), findsOneWidget);
    expect(find.text('Прогноз на 7 днів'), findsOneWidget);

    // перехід на вкладку налаштувань
    await tester.pageBack();
    await tester.pumpAndSettle();
    await tester.tap(find.text('Налаштування'));
    await tester.pumpAndSettle();
    expect(find.text('Цельсій, °C'), findsOneWidget);
  });
}
