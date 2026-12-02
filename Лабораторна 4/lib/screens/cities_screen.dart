import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../models/city.dart';
import '../providers/cities_provider.dart';
import '../widgets/city_card.dart';
import '../widgets/state_view.dart';
import 'city_detail_screen.dart';
import 'search_screen.dart';

/// Головний екран: список збережених міст.
/// Потягнути вниз — оновити, свайп — видалити, утримати й перетягнути — змінити порядок.
class CitiesScreen extends StatelessWidget {
  const CitiesScreen({super.key});

  Future<void> _openSearch(BuildContext context) async {
    final provider = context.read<CitiesProvider>();
    // Екран пошуку повертає вибране місто через Navigator.pop(city)
    final city = await Navigator.of(context).push<City>(
      MaterialPageRoute(builder: (_) => const SearchScreen()),
    );
    if (city != null) await provider.addCity(city);
  }

  void _openDetails(BuildContext context, City city) {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => CityDetailScreen(city: city)),
    );
  }

  Future<void> _remove(BuildContext context, City city) async {
    final provider = context.read<CitiesProvider>();
    final messenger = ScaffoldMessenger.of(context);
    final index = await provider.removeCity(city);
    messenger
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(
        content: Text('${city.name} видалено'),
        action: SnackBarAction(
          label: 'Скасувати',
          onPressed: () => provider.insertCity(index, city),
        ),
      ));
  }

  @override
  Widget build(BuildContext context) {
    // context.watch: віджет перебудовується при кожному notifyListeners()
    final provider = context.watch<CitiesProvider>();
    final cities = provider.cities;

    Widget body;
    if (!provider.isLoaded) {
      body = const Center(child: CircularProgressIndicator());
    } else if (cities.isEmpty) {
      body = StateView(
        icon: Icons.location_city,
        message: 'Немає збережених міст.\nДодайте перше місто, щоб бачити погоду.',
        actionLabel: 'Додати місто',
        onAction: () => _openSearch(context),
      );
    } else {
      body = RefreshIndicator(
        onRefresh: () => provider.refreshAll(force: true),
        child: ReorderableListView.builder(
          padding: const EdgeInsets.only(top: 8, bottom: 96),
          itemCount: cities.length,
          onReorderItem: provider.reorder,
          itemBuilder: (context, i) {
            final city = cities[i];
            return Dismissible(
              key: ValueKey(city.id),
              direction: DismissDirection.endToStart,
              background: Container(
                alignment: Alignment.centerRight,
                padding: const EdgeInsets.only(right: 32),
                child: Icon(Icons.delete_outline, color: Theme.of(context).colorScheme.error),
              ),
              onDismissed: (_) => _remove(context, city),
              child: CityCard(
                city: city,
                forecast: provider.forecastFor(city),
                loading: provider.isLoading(city),
                error: provider.errorFor(city),
                onTap: () => _openDetails(context, city),
              ),
            );
          },
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Погода'),
        actions: [
          IconButton(
            tooltip: 'Пошук міста',
            icon: const Icon(Icons.search),
            onPressed: () => _openSearch(context),
          ),
        ],
      ),
      body: body,
      floatingActionButton: cities.isEmpty
          ? null
          : FloatingActionButton.extended(
              onPressed: () => _openSearch(context),
              icon: const Icon(Icons.add_location_alt_outlined),
              label: const Text('Додати місто'),
            ),
    );
  }
}
