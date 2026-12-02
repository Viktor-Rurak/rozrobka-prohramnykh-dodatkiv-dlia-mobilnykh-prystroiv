import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../models/city.dart';
import '../providers/cities_provider.dart';
import '../services/weather_api.dart';
import '../widgets/state_view.dart';

/// Пошук міста. Обране місто повертається попередньому екрану через Navigator.pop.
class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final _controller = TextEditingController();
  Timer? _debounce;
  List<City> _results = [];
  bool _loading = false;
  String? _error;
  int _requestId = 0; // відповіді на застарілі запити ігноруються

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  /// Пошук запускається через 0.4 с після того, як користувач перестав друкувати.
  void _onChanged(String text) {
    _debounce?.cancel();
    final query = text.trim();
    if (query.length < 2) {
      setState(() {
        _results = [];
        _loading = false;
        _error = null;
      });
      return;
    }
    setState(() => _loading = true);
    _debounce = Timer(const Duration(milliseconds: 400), () => _search(query));
  }

  Future<void> _search(String query) async {
    final id = ++_requestId;
    try {
      final results = await context.read<WeatherApi>().searchCities(query);
      if (!mounted || id != _requestId) return;
      setState(() {
        _results = results;
        _error = null;
      });
    } on WeatherApiException catch (e) {
      if (!mounted || id != _requestId) return;
      setState(() => _error = e.message);
    } finally {
      if (mounted && id == _requestId) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final saved = context.watch<CitiesProvider>();
    final query = _controller.text.trim();

    Widget body;
    if (_loading) {
      body = const Center(child: CircularProgressIndicator());
    } else if (_error != null) {
      body = StateView(
        icon: Icons.wifi_off,
        message: _error!,
        actionLabel: 'Повторити',
        onAction: () => _onChanged(_controller.text),
      );
    } else if (query.length < 2) {
      body = const StateView(
        icon: Icons.travel_explore,
        message: 'Введіть назву міста,\nнаприклад «Київ» або «London»',
      );
    } else if (_results.isEmpty) {
      body = const StateView(icon: Icons.location_off, message: 'Місто не знайдено');
    } else {
      body = ListView.separated(
        itemCount: _results.length,
        separatorBuilder: (_, _) => const Divider(height: 1, indent: 72),
        itemBuilder: (context, i) {
          final city = _results[i];
          final alreadySaved = saved.contains(city);
          return ListTile(
            leading: CircleAvatar(
              backgroundColor: Theme.of(context).colorScheme.surfaceContainerHighest,
              child: Text(city.flag, style: const TextStyle(fontSize: 22)),
            ),
            title: Text(city.name),
            subtitle: Text(city.subtitle),
            trailing: alreadySaved
                ? Icon(Icons.check_circle, color: Theme.of(context).colorScheme.primary)
                : const Icon(Icons.add),
            onTap: () => Navigator.of(context).pop(city),
          );
        },
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: TextField(
          controller: _controller,
          autofocus: true,
          textInputAction: TextInputAction.search,
          decoration: const InputDecoration(
            hintText: 'Пошук міста…',
            border: InputBorder.none,
          ),
          onChanged: _onChanged,
        ),
        actions: [
          if (_controller.text.isNotEmpty)
            IconButton(
              tooltip: 'Очистити',
              icon: const Icon(Icons.clear),
              onPressed: () {
                _controller.clear();
                _onChanged('');
              },
            ),
        ],
      ),
      body: body,
    );
  }
}
