import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../data/catalog.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'play_screen.dart';

class GalleryScreen extends StatefulWidget {
  const GalleryScreen({super.key});

  @override
  State<GalleryScreen> createState() => _GalleryScreenState();
}

class _GalleryScreenState extends State<GalleryScreen> {
  Catalog? _catalog;
  Object? _error;
  String _category = 'Tutti';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _error = null);
    try {
      final c = await fetchCatalog();
      if (mounted) setState(() => _catalog = c);
    } catch (e) {
      if (mounted) setState(() => _error = e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = _catalog;
    return SafeArea(
      child: RefreshIndicator(
        onRefresh: _load,
        child: ListenableBuilder(
          listenable: appState,
          builder: (context, _) {
            final items = c?.items ?? const <Artwork>[];
            final categories = ['Tutti', ...{for (final a in items) a.category}];
            final visible = _category == 'Tutti' ? items : items.where((a) => a.category == _category).toList();
            final daily = c == null ? null : items.where((a) => a.id == c.dailyId).firstOrNull ?? (items.isEmpty ? null : items.first);
            return CustomScrollView(
              slivers: [
                const SliverToBoxAdapter(child: ScreenTitle('Galleria')),
                if (c == null && _error == null)
                  const SliverFillRemaining(child: Center(child: CircularProgressIndicator()))
                else if (_error != null)
                  SliverFillRemaining(
                    child: Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(mainAxisSize: MainAxisSize.min, children: [
                          Text('Non riesco a caricare le opere. Controlla la connessione.', style: AppText.bodyM, textAlign: TextAlign.center),
                          const SizedBox(height: 12),
                          TextButton(onPressed: _load, child: Text('Riprova', style: AppText.bodyS)),
                        ]),
                      ),
                    ),
                  )
                else if (items.isEmpty)
                  SliverFillRemaining(
                    child: Center(child: Text('Nessuna opera ancora pubblicata.', style: AppText.bodyXS)),
                  )
                else ...[
                  if (daily != null)
                    SliverToBoxAdapter(child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 24),
                      child: DailyCard(art: daily, onTap: () => _open(daily)),
                    )),
                  SliverToBoxAdapter(
                    child: SizedBox(
                      height: 56,
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                        children: [
                          for (final cat in categories)
                            Padding(
                              padding: const EdgeInsets.only(right: 8),
                              child: FilterChipButton(
                                label: cat,
                                selected: cat == _category,
                                onTap: () => setState(() => _category = cat),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
                    sliver: SliverGrid.count(
                      crossAxisCount: 2,
                      mainAxisSpacing: 16,
                      crossAxisSpacing: 16,
                      childAspectRatio: 171 / 253,
                      children: [for (final a in visible) PictureTile(art: a, onTap: () => _open(a))],
                    ),
                  ),
                ],
              ],
            );
          },
        ),
      ),
    );
  }

  void _open(Artwork art) {
    Navigator.of(context).push(MaterialPageRoute(builder: (_) => PlayScreen(art: art)));
  }
}
