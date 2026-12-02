/// Поточна погода.
class CurrentWeather {
  final DateTime time;
  final double temperature;
  final double apparentTemperature;
  final int humidity;
  final double windSpeed;
  final int weatherCode;
  final bool isDay;

  const CurrentWeather({
    required this.time,
    required this.temperature,
    required this.apparentTemperature,
    required this.humidity,
    required this.windSpeed,
    required this.weatherCode,
    required this.isDay,
  });
}

/// Прогноз на одну годину.
class HourlyForecast {
  final DateTime time;
  final double temperature;
  final int weatherCode;
  final int? precipitationProbability;

  const HourlyForecast({
    required this.time,
    required this.temperature,
    required this.weatherCode,
    this.precipitationProbability,
  });
}

/// Прогноз на один день.
class DailyForecast {
  final DateTime date;
  final double maxTemperature;
  final double minTemperature;
  final int weatherCode;
  final int? precipitationProbability;
  final DateTime sunrise;
  final DateTime sunset;

  const DailyForecast({
    required this.date,
    required this.maxTemperature,
    required this.minTemperature,
    required this.weatherCode,
    required this.sunrise,
    required this.sunset,
    this.precipitationProbability,
  });
}

/// Повний прогноз для міста: зараз + погодинно + на 7 днів.
class Forecast {
  final CurrentWeather current;
  final List<HourlyForecast> hourly;
  final List<DailyForecast> daily;
  final bool fahrenheit;
  final DateTime fetchedAt;

  const Forecast({
    required this.current,
    required this.hourly,
    required this.daily,
    required this.fahrenheit,
    required this.fetchedAt,
  });

  /// Розбирає відповідь /v1/forecast. Open-Meteo віддає масиви "стовпцями":
  /// hourly.time[i], hourly.temperature_2m[i] … — збираємо їх в об'єкти по рядках.
  factory Forecast.fromJson(Map<String, dynamic> json, {required bool fahrenheit}) {
    final c = json['current'] as Map<String, dynamic>;
    final h = json['hourly'] as Map<String, dynamic>;
    final d = json['daily'] as Map<String, dynamic>;

    final hourTimes = List<String>.from(h['time'] as List);
    final dayTimes = List<String>.from(d['time'] as List);

    return Forecast(
      fahrenheit: fahrenheit,
      fetchedAt: DateTime.now(),
      current: CurrentWeather(
        time: DateTime.parse(c['time'] as String),
        temperature: _toDouble(c['temperature_2m']),
        apparentTemperature: _toDouble(c['apparent_temperature']),
        humidity: (c['relative_humidity_2m'] as num).round(),
        windSpeed: _toDouble(c['wind_speed_10m']),
        weatherCode: (c['weather_code'] as num).toInt(),
        isDay: c['is_day'] == 1,
      ),
      hourly: [
        for (var i = 0; i < hourTimes.length; i++)
          HourlyForecast(
            time: DateTime.parse(hourTimes[i]),
            temperature: _toDouble(h['temperature_2m'][i]),
            weatherCode: (h['weather_code'][i] as num).toInt(),
            precipitationProbability: (h['precipitation_probability'][i] as num?)?.round(),
          ),
      ],
      daily: [
        for (var i = 0; i < dayTimes.length; i++)
          DailyForecast(
            date: DateTime.parse(dayTimes[i]),
            maxTemperature: _toDouble(d['temperature_2m_max'][i]),
            minTemperature: _toDouble(d['temperature_2m_min'][i]),
            weatherCode: (d['weather_code'][i] as num).toInt(),
            precipitationProbability: (d['precipitation_probability_max'][i] as num?)?.round(),
            sunrise: DateTime.parse(d['sunrise'][i] as String),
            sunset: DateTime.parse(d['sunset'][i] as String),
          ),
      ],
    );
  }

  /// Наступні 24 години, починаючи з поточної (час — місцевий для міста).
  List<HourlyForecast> get next24Hours {
    final hourStart = DateTime(
      current.time.year,
      current.time.month,
      current.time.day,
      current.time.hour,
    );
    return hourly.where((h) => !h.time.isBefore(hourStart)).take(24).toList();
  }

  DailyForecast? get today => daily.isEmpty ? null : daily.first;

  static double _toDouble(dynamic value) => (value as num).toDouble();
}
