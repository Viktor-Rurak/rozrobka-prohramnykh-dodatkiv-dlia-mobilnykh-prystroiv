/// Місто, знайдене через геокодер Open-Meteo.
class City {
  final int id;
  final String name;
  final String? region;
  final String country;
  final String? countryCode;
  final double latitude;
  final double longitude;

  const City({
    required this.id,
    required this.name,
    required this.country,
    required this.latitude,
    required this.longitude,
    this.region,
    this.countryCode,
  });

  /// З відповіді геокодера (поле results[i]).
  factory City.fromApi(Map<String, dynamic> json) => City(
        id: json['id'] as int,
        name: json['name'] as String,
        region: json['admin1'] as String?,
        country: (json['country'] as String?) ?? '',
        countryCode: json['country_code'] as String?,
        latitude: (json['latitude'] as num).toDouble(),
        longitude: (json['longitude'] as num).toDouble(),
      );

  /// Для збереження у пам'яті телефону.
  factory City.fromJson(Map<String, dynamic> json) => City(
        id: json['id'] as int,
        name: json['name'] as String,
        region: json['region'] as String?,
        country: json['country'] as String,
        countryCode: json['countryCode'] as String?,
        latitude: (json['latitude'] as num).toDouble(),
        longitude: (json['longitude'] as num).toDouble(),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'region': region,
        'country': country,
        'countryCode': countryCode,
        'latitude': latitude,
        'longitude': longitude,
      };

  /// "Чернівецька область, Україна"
  String get subtitle =>
      [region, country].whereType<String>().where((s) => s.isNotEmpty).join(', ');

  /// Прапор із коду країни: "UA" -> 🇺🇦 (кожна літера стає "регіональним символом").
  String get flag {
    final code = countryCode?.toUpperCase();
    if (code == null || code.length != 2) return '🌍';
    return String.fromCharCodes(code.codeUnits.map((c) => 0x1F1E6 + c - 65));
  }

  @override
  bool operator ==(Object other) => other is City && other.id == id;

  @override
  int get hashCode => id.hashCode;
}
