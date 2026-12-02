import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Налаштування: одиниці температури й тема. Зберігаються між запусками.
class SettingsProvider extends ChangeNotifier {
  static const _unitKey = 'useFahrenheit';
  static const _themeKey = 'themeMode';

  bool _useFahrenheit = false;
  ThemeMode _themeMode = ThemeMode.system;

  bool get useFahrenheit => _useFahrenheit;
  ThemeMode get themeMode => _themeMode;

  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    _useFahrenheit = prefs.getBool(_unitKey) ?? false;
    _themeMode = ThemeMode.values[prefs.getInt(_themeKey) ?? ThemeMode.system.index];
    notifyListeners();
  }

  Future<void> setUseFahrenheit(bool value) async {
    if (value == _useFahrenheit) return;
    _useFahrenheit = value;
    notifyListeners(); // інтерфейс оновлюється одразу, а збереження — у фоні
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_unitKey, value);
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    if (mode == _themeMode) return;
    _themeMode = mode;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_themeKey, mode.index);
  }
}
